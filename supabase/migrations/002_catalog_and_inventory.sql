CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  image_url text,
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  logo_url text,
  description text DEFAULT '',
  website text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  sku text UNIQUE NOT NULL,
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  sale_price numeric(14,2) NOT NULL CHECK (sale_price >= 0),
  promo_price numeric(14,2) CHECK (promo_price IS NULL OR promo_price >= 0),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  min_stock integer NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
  allow_backorder boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  availability_status text NOT NULL DEFAULT 'in_stock' CHECK (availability_status IN ('in_stock', 'out_of_stock', 'on_order')),
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_new boolean NOT NULL DEFAULT false,
  is_promo boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  warranty_months integer DEFAULT 12,
  warranty_text text DEFAULT '12 meses de garantia limitada',
  weight_kg numeric(8,3),
  dimensions text DEFAULT '',
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  meta_title text DEFAULT '',
  meta_description text DEFAULT '',
  sales_count integer NOT NULL DEFAULT 0,
  views_count integer NOT NULL DEFAULT 0,
  deleted_at timestamptz,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_costs (
  product_id uuid PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  cost_price numeric(14,2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_text text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  movement_type text NOT NULL CHECK (movement_type IN ('entry', 'exit', 'adjustment', 'sale_deduction', 'cancellation_restore', 'return_restore', 'initial')),
  quantity integer NOT NULL,
  previous_stock integer NOT NULL,
  new_stock integer NOT NULL,
  unit_cost numeric(14,2),
  reference_type text DEFAULT 'manual',
  reference_id uuid,
  notes text DEFAULT '',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON public.products USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON public.stock_movements(product_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_brands_updated_at ON public.brands;
CREATE TRIGGER trg_brands_updated_at BEFORE UPDATE ON public.brands FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.record_stock_movement_atomic(
  p_product_id uuid,
  p_movement_type text,
  p_quantity integer,
  p_notes text DEFAULT '',
  p_actor_id uuid DEFAULT NULL,
  p_unit_cost numeric DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prev integer;
  v_new integer;
  v_allow_backorder boolean;
  v_avail text;
BEGIN
  SELECT stock_quantity, allow_backorder, availability_status
  INTO v_prev, v_allow_backorder, v_avail
  FROM public.products
  WHERE id = p_product_id AND deleted_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Produto não encontrado.';
  END IF;

  IF p_movement_type IN ('entry', 'cancellation_restore', 'return_restore', 'initial') THEN
    IF p_quantity <= 0 THEN RAISE EXCEPTION 'A quantidade de entrada deve ser positiva.'; END IF;
    v_new := v_prev + p_quantity;
  ELSIF p_movement_type IN ('exit', 'sale_deduction') THEN
    IF p_quantity <= 0 THEN RAISE EXCEPTION 'A quantidade de saída deve ser positiva.'; END IF;
    v_new := v_prev - p_quantity;
    IF v_new < 0 THEN RAISE EXCEPTION 'Stock insuficiente. Disponível: %', v_prev; END IF;
  ELSIF p_movement_type = 'adjustment' THEN
    IF p_quantity < 0 THEN RAISE EXCEPTION 'O stock ajustado não pode ser negativo.'; END IF;
    v_new := p_quantity;
  ELSE
    RAISE EXCEPTION 'Tipo de movimento inválido: %', p_movement_type;
  END IF;

  UPDATE public.products
  SET
    stock_quantity = v_new,
    availability_status = CASE
      WHEN v_new > 0 THEN 'in_stock'
      WHEN v_allow_backorder THEN 'on_order'
      ELSE 'out_of_stock'
    END
  WHERE id = p_product_id;

  INSERT INTO public.stock_movements (
    product_id, movement_type, quantity, previous_stock, new_stock, unit_cost, reference_type, notes, created_by
  ) VALUES (
    p_product_id,
    p_movement_type,
    CASE WHEN p_movement_type = 'adjustment' THEN (v_new - v_prev)
         WHEN p_movement_type IN ('exit', 'sale_deduction') THEN -p_quantity
         ELSE p_quantity END,
    v_prev,
    v_new,
    p_unit_cost,
    'manual',
    COALESCE(p_notes, ''),
    p_actor_id
  );

  RETURN jsonb_build_object('product_id', p_product_id, 'previous_stock', v_prev, 'new_stock', v_new);
END;
$$;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING (is_active = true OR public.has_permission('categories.manage') OR public.has_permission('products.view'));
CREATE POLICY "Staff manage categories" ON public.categories FOR ALL USING (public.has_permission('categories.manage'));

CREATE POLICY "Public read active brands" ON public.brands FOR SELECT USING (is_active = true OR public.has_permission('brands.manage') OR public.has_permission('products.view'));
CREATE POLICY "Staff manage brands" ON public.brands FOR ALL USING (public.has_permission('brands.manage'));

CREATE POLICY "Public read published products" ON public.products FOR SELECT USING ((status = 'published' AND deleted_at IS NULL) OR public.has_permission('products.view'));
CREATE POLICY "Staff insert products" ON public.products FOR INSERT WITH CHECK (public.has_permission('products.create'));
CREATE POLICY "Staff update products" ON public.products FOR UPDATE USING (public.has_permission('products.update'));
CREATE POLICY "Staff delete products" ON public.products FOR DELETE USING (public.has_permission('products.delete'));

CREATE POLICY "Only authorized staff read costs" ON public.product_costs FOR SELECT USING (public.has_permission('products.costs'));
CREATE POLICY "Only authorized staff manage costs" ON public.product_costs FOR ALL USING (public.has_permission('products.create') OR public.has_permission('products.update'));

CREATE POLICY "Public read product images" ON public.product_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND ((p.status = 'published' AND p.deleted_at IS NULL) OR public.has_permission('products.view')))
);
CREATE POLICY "Staff manage product images" ON public.product_images FOR ALL USING (public.has_permission('products.create') OR public.has_permission('products.update'));

CREATE POLICY "Staff read stock movements" ON public.stock_movements FOR SELECT USING (public.has_permission('inventory.view'));
CREATE POLICY "Staff create stock movements" ON public.stock_movements FOR INSERT WITH CHECK (public.has_permission('inventory.manage'));
