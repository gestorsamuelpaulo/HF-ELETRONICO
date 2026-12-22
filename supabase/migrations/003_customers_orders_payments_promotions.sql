CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  nif text DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'vip', 'blocked')),
  total_orders integer NOT NULL DEFAULT 0,
  total_spent numeric(14,2) NOT NULL DEFAULT 0,
  last_order_at timestamptz,
  notes text DEFAULT '',
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  label text DEFAULT 'Principal',
  province text NOT NULL DEFAULT 'Cabinda',
  municipality text NOT NULL DEFAULT '',
  neighborhood text NOT NULL DEFAULT '',
  street_address text NOT NULL DEFAULT '',
  landmark text DEFAULT '',
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(14,2) NOT NULL CHECK (discount_value > 0),
  scope text NOT NULL DEFAULT 'all' CHECK (scope IN ('all', 'category', 'product')),
  target_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  banner_text text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(14,2) NOT NULL CHECK (discount_value > 0),
  min_order_amount numeric(14,2) NOT NULL DEFAULT 0,
  max_discount_amount numeric(14,2),
  usage_limit integer,
  usage_count integer NOT NULL DEFAULT 0,
  applicable_category_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  applicable_product_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START 1001;

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'awaiting_payment', 'paid', 'preparing', 'shipped', 'completed', 'cancelled', 'returned')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'submitted', 'paid', 'failed', 'refunded')),
  payment_method text NOT NULL CHECK (payment_method IN ('bank_transfer', 'cash_on_delivery', 'multicaixa_express', 'store_payment')),
  delivery_method text NOT NULL CHECK (delivery_method IN ('home_delivery', 'store_pickup')),
  shipping_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  subtotal numeric(14,2) NOT NULL CHECK (subtotal >= 0),
  discount_amount numeric(14,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  shipping_cost numeric(14,2) NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
  total numeric(14,2) NOT NULL CHECK (total >= 0),
  coupon_id uuid REFERENCES public.coupons(id) ON DELETE SET NULL,
  coupon_code text,
  customer_notes text DEFAULT '',
  internal_notes text DEFAULT '',
  stock_deducted boolean NOT NULL DEFAULT false,
  stock_restored boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_sku text NOT NULL,
  product_description text DEFAULT '',
  product_image_url text,
  unit_price numeric(14,2) NOT NULL CHECK (unit_price >= 0),
  unit_cost numeric(14,2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total numeric(14,2) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  previous_status text,
  new_status text NOT NULL,
  notes text DEFAULT '',
  changed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  amount numeric(14,2) NOT NULL CHECK (amount >= 0),
  method text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'confirmed', 'rejected', 'refunded')),
  reference_number text DEFAULT '',
  proof_url text,
  notes text DEFAULT '',
  verified_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Operacional',
  amount numeric(14,2) NOT NULL CHECK (amount >= 0),
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  notes text DEFAULT '',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_profile ON public.orders(profile_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_customers_email ON public.customers(email);

DROP TRIGGER IF EXISTS trg_customers_updated_at ON public.customers;
CREATE TRIGGER trg_customers_updated_at BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_promotions_updated_at ON public.promotions;
CREATE TRIGGER trg_promotions_updated_at BEFORE UPDATE ON public.promotions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_coupons_updated_at ON public.coupons;
CREATE TRIGGER trg_coupons_updated_at BEFORE UPDATE ON public.coupons FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.validate_coupon_server(
  p_code text,
  p_subtotal numeric,
  p_items jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon record;
  v_eligible_subtotal numeric := 0;
  v_discount numeric := 0;
  v_item jsonb;
  v_prod record;
BEGIN
  IF p_code IS NULL OR trim(p_code) = '' THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Código de cupão vazio.');
  END IF;

  SELECT * INTO v_coupon FROM public.coupons WHERE upper(code) = upper(trim(p_code)) LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupão não encontrado.');
  END IF;

  IF v_coupon.is_active IS NOT TRUE THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Este cupão está inactivo.');
  END IF;

  IF v_coupon.starts_at IS NOT NULL AND now() < v_coupon.starts_at THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Este cupão ainda não está disponível.');
  END IF;

  IF v_coupon.ends_at IS NOT NULL AND now() > v_coupon.ends_at THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Este cupão já expirou.');
  END IF;

  IF v_coupon.usage_limit IS NOT NULL AND v_coupon.usage_count >= v_coupon.usage_limit THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Este cupão atingiu o limite máximo de utilizações.');
  END IF;

  IF p_subtotal < v_coupon.min_order_amount THEN
    RETURN jsonb_build_object('valid', false, 'error', format('Compra mínima de %s Kz necessária para este cupão.', v_coupon.min_order_amount));
  END IF;

  IF cardinality(v_coupon.applicable_category_ids) > 0 OR cardinality(v_coupon.applicable_product_ids) > 0 THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
      SELECT id, category_id, COALESCE(promo_price, sale_price) AS unit_price
      INTO v_prod
      FROM public.products WHERE id = (v_item->>'product_id')::uuid;

      IF FOUND AND (
        (cardinality(v_coupon.applicable_product_ids) > 0 AND v_prod.id = ANY(v_coupon.applicable_product_ids)) OR
        (cardinality(v_coupon.applicable_category_ids) > 0 AND v_prod.category_id = ANY(v_coupon.applicable_category_ids))
      ) THEN
        v_eligible_subtotal := v_eligible_subtotal + (v_prod.unit_price * COALESCE((v_item->>'quantity')::integer, 1));
      END IF;
    END LOOP;

    IF v_eligible_subtotal <= 0 THEN
      RETURN jsonb_build_object('valid', false, 'error', 'Nenhum produto no carrinho é elegível para este cupão.');
    END IF;
  ELSE
    v_eligible_subtotal := p_subtotal;
  END IF;

  IF v_coupon.discount_type = 'percentage' THEN
    v_discount := ROUND(v_eligible_subtotal * (v_coupon.discount_value / 100.0), 2);
    IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
      v_discount := v_coupon.max_discount_amount;
    END IF;
  ELSE
    v_discount := LEAST(v_coupon.discount_value, v_eligible_subtotal);
  END IF;

  RETURN jsonb_build_object(
    'valid', true,
    'coupon_id', v_coupon.id,
    'code', v_coupon.code,
    'name', v_coupon.name,
    'discount_type', v_coupon.discount_type,
    'discount_value', v_coupon.discount_value,
    'discount_amount', GREATEST(0, v_discount)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_profile_id uuid,
  p_customer_data jsonb,
  p_shipping_address jsonb,
  p_delivery_method text,
  p_payment_method text,
  p_coupon_code text DEFAULT NULL,
  p_customer_notes text DEFAULT '',
  p_items jsonb DEFAULT '[]'::jsonb,
  p_shipping_cost numeric DEFAULT 0,
  p_is_demo boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_total numeric := 0;
  v_coupon_id uuid;
  v_coupon_res jsonb;
  v_item jsonb;
  v_prod record;
  v_qty integer;
  v_unit_price numeric;
  v_unit_cost numeric;
  v_primary_img text;
  v_initial_status text;
  v_new_stock integer;
  v_email text;
  v_phone text;
  v_full_name text;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'O carrinho está vazio.';
  END IF;

  v_full_name := trim(COALESCE(p_customer_data->>'full_name', ''));
  v_email := lower(trim(COALESCE(p_customer_data->>'email', '')));
  v_phone := trim(COALESCE(p_customer_data->>'phone', ''));

  IF v_full_name = '' OR v_phone = '' THEN
    RAISE EXCEPTION 'Nome completo e telefone são obrigatórios.';
  END IF;

  IF p_profile_id IS NOT NULL THEN
    SELECT id INTO v_customer_id FROM public.customers WHERE profile_id = p_profile_id LIMIT 1;
  END IF;
  IF v_customer_id IS NULL AND v_email <> '' THEN
    SELECT id INTO v_customer_id FROM public.customers WHERE lower(email) = v_email LIMIT 1;
  END IF;

  IF v_customer_id IS NULL THEN
    INSERT INTO public.customers (profile_id, full_name, email, phone, whatsapp, nif, is_demo)
    VALUES (
      p_profile_id,
      v_full_name,
      v_email,
      v_phone,
      COALESCE(NULLIF(trim(p_customer_data->>'whatsapp'), ''), v_phone),
      COALESCE(p_customer_data->>'nif', ''),
      p_is_demo
    )
    RETURNING id INTO v_customer_id;
  ELSE
    UPDATE public.customers
    SET
      profile_id = COALESCE(profile_id, p_profile_id),
      full_name = v_full_name,
      phone = v_phone,
      whatsapp = COALESCE(NULLIF(trim(p_customer_data->>'whatsapp'), ''), whatsapp, v_phone)
    WHERE id = v_customer_id;
  END IF;

  IF p_delivery_method = 'home_delivery' AND COALESCE(p_shipping_address->>'street_address', '') <> '' THEN
    INSERT INTO public.addresses (customer_id, label, province, municipality, neighborhood, street_address, landmark)
    VALUES (
      v_customer_id,
      'Entrega',
      COALESCE(p_shipping_address->>'province', 'Cabinda'),
      COALESCE(p_shipping_address->>'municipality', ''),
      COALESCE(p_shipping_address->>'neighborhood', ''),
      COALESCE(p_shipping_address->>'street_address', ''),
      COALESCE(p_shipping_address->>'landmark', '')
    );
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) ORDER BY (value->>'product_id') LOOP
    v_qty := COALESCE((v_item->>'quantity')::integer, 0);
    IF v_qty <= 0 THEN
      RAISE EXCEPTION 'Quantidade inválida para um dos artigos.';
    END IF;

    SELECT p.*, COALESCE(pc.cost_price, 0) AS private_cost
    INTO v_prod
    FROM public.products p
    LEFT JOIN public.product_costs pc ON pc.product_id = p.id
    WHERE p.id = (v_item->>'product_id')::uuid AND p.deleted_at IS NULL AND p.status = 'published'
    FOR UPDATE OF p;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Um dos produtos seleccionados já não está disponível.';
    END IF;

    IF v_prod.stock_quantity < v_qty AND v_prod.allow_backorder IS NOT TRUE THEN
      RAISE EXCEPTION 'Stock insuficiente para "%". Disponível: % unidade(s).', v_prod.name, v_prod.stock_quantity;
    END IF;

    v_unit_price := COALESCE(v_prod.promo_price, v_prod.sale_price);
    v_subtotal := v_subtotal + (v_unit_price * v_qty);
  END LOOP;

  IF p_coupon_code IS NOT NULL AND trim(p_coupon_code) <> '' THEN
    v_coupon_res := public.validate_coupon_server(p_coupon_code, v_subtotal, p_items);
    IF COALESCE((v_coupon_res->>'valid')::boolean, false) IS NOT TRUE THEN
      RAISE EXCEPTION '%', COALESCE(v_coupon_res->>'error', 'Cupão inválido.');
    END IF;
    v_coupon_id := (v_coupon_res->>'coupon_id')::uuid;
    v_discount := COALESCE((v_coupon_res->>'discount_amount')::numeric, 0);
    UPDATE public.coupons SET usage_count = usage_count + 1 WHERE id = v_coupon_id;
  END IF;

  v_total := GREATEST(0, v_subtotal - v_discount + COALESCE(p_shipping_cost, 0));
  v_order_number := 'HF-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_number_seq')::text, 5, '0');
  v_initial_status := CASE WHEN p_payment_method IN ('bank_transfer', 'multicaixa_express') THEN 'awaiting_payment' ELSE 'pending' END;

  INSERT INTO public.orders (
    order_number, customer_id, profile_id, status, payment_status, payment_method, delivery_method,
    shipping_address, subtotal, discount_amount, shipping_cost, total, coupon_id, coupon_code,
    customer_notes, stock_deducted, stock_restored, is_demo
  ) VALUES (
    v_order_number, v_customer_id, p_profile_id, v_initial_status, 'pending', p_payment_method, p_delivery_method,
    COALESCE(p_shipping_address, '{}'::jsonb), v_subtotal, v_discount, COALESCE(p_shipping_cost, 0), v_total,
    v_coupon_id, CASE WHEN v_coupon_id IS NOT NULL THEN upper(trim(p_coupon_code)) ELSE NULL END,
    COALESCE(p_customer_notes, ''), true, false, p_is_demo
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) ORDER BY (value->>'product_id') LOOP
    v_qty := (v_item->>'quantity')::integer;
    SELECT p.*, COALESCE(pc.cost_price, 0) AS private_cost
    INTO v_prod
    FROM public.products p
    LEFT JOIN public.product_costs pc ON pc.product_id = p.id
    WHERE p.id = (v_item->>'product_id')::uuid;

    SELECT url INTO v_primary_img FROM public.product_images
    WHERE product_id = v_prod.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1;

    v_unit_price := COALESCE(v_prod.promo_price, v_prod.sale_price);
    v_unit_cost := COALESCE(v_prod.private_cost, 0);

    INSERT INTO public.order_items (
      order_id, product_id, product_name, product_sku, product_description, product_image_url,
      unit_price, unit_cost, quantity, line_total
    ) VALUES (
      v_order_id, v_prod.id, v_prod.name, v_prod.sku, v_prod.short_description, v_primary_img,
      v_unit_price, v_unit_cost, v_qty, v_unit_price * v_qty
    );

    v_new_stock := GREATEST(0, v_prod.stock_quantity - v_qty);
    UPDATE public.products
    SET
      stock_quantity = v_new_stock,
      sales_count = sales_count + v_qty,
      availability_status = CASE
        WHEN v_new_stock > 0 THEN 'in_stock'
        WHEN v_prod.allow_backorder THEN 'on_order'
        ELSE 'out_of_stock'
      END
    WHERE id = v_prod.id;

    INSERT INTO public.stock_movements (
      product_id, movement_type, quantity, previous_stock, new_stock, unit_cost, reference_type, reference_id, notes, created_by
    ) VALUES (
      v_prod.id, 'sale_deduction', -v_qty, v_prod.stock_quantity, v_new_stock, v_unit_cost, 'order', v_order_id,
      'Reserva/baixa automática da encomenda ' || v_order_number, p_profile_id
    );
  END LOOP;

  UPDATE public.customers
  SET total_orders = total_orders + 1, total_spent = total_spent + v_total, last_order_at = now()
  WHERE id = v_customer_id;

  INSERT INTO public.payments (order_id, amount, method, status, notes)
  VALUES (v_order_id, v_total, p_payment_method, 'pending', 'Aguardando confirmação/pagamento.');

  INSERT INTO public.order_status_history (order_id, previous_status, new_status, notes, changed_by)
  VALUES (v_order_id, NULL, v_initial_status, 'Encomenda criada pelo cliente.', p_profile_id);

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'status', v_initial_status,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'shipping_cost', COALESCE(p_shipping_cost, 0),
    'total', v_total
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.update_order_status_atomic(
  p_order_id uuid,
  p_new_status text,
  p_notes text DEFAULT '',
  p_actor_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order record;
  v_item record;
  v_prod record;
  v_new_stock integer;
  v_movement_type text;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Encomenda não encontrada.';
  END IF;

  IF p_new_status NOT IN ('pending', 'confirmed', 'awaiting_payment', 'paid', 'preparing', 'shipped', 'completed', 'cancelled', 'returned') THEN
    RAISE EXCEPTION 'Estado inválido: %', p_new_status;
  END IF;

  IF p_new_status IN ('cancelled', 'returned') AND v_order.stock_deducted = true AND v_order.stock_restored = false THEN
    v_movement_type := CASE WHEN p_new_status = 'cancelled' THEN 'cancellation_restore' ELSE 'return_restore' END;

    FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id LOOP
      IF v_item.product_id IS NOT NULL THEN
        SELECT * INTO v_prod FROM public.products WHERE id = v_item.product_id FOR UPDATE;
        IF FOUND THEN
          v_new_stock := v_prod.stock_quantity + v_item.quantity;
          UPDATE public.products
          SET
            stock_quantity = v_new_stock,
            sales_count = GREATEST(0, sales_count - v_item.quantity),
            availability_status = CASE WHEN v_new_stock > 0 THEN 'in_stock' WHEN allow_backorder THEN 'on_order' ELSE 'out_of_stock' END
          WHERE id = v_prod.id;

          INSERT INTO public.stock_movements (
            product_id, movement_type, quantity, previous_stock, new_stock, unit_cost, reference_type, reference_id, notes, created_by
          ) VALUES (
            v_prod.id, v_movement_type, v_item.quantity, v_prod.stock_quantity, v_new_stock, v_item.unit_cost, 'order', p_order_id,
            format('Reposição automática (%s) da encomenda %s', p_new_status, v_order.order_number), p_actor_id
          );
        END IF;
      END IF;
    END LOOP;

    UPDATE public.orders
    SET status = p_new_status, stock_restored = true,
        payment_status = CASE WHEN p_new_status = 'returned' AND payment_status = 'paid' THEN 'refunded' ELSE payment_status END
    WHERE id = p_order_id;

    UPDATE public.customers
    SET total_spent = GREATEST(0, total_spent - v_order.total)
    WHERE id = v_order.customer_id;
  ELSE
    UPDATE public.orders
    SET status = p_new_status,
        payment_status = CASE WHEN p_new_status = 'paid' THEN 'paid' ELSE payment_status END
    WHERE id = p_order_id;
  END IF;

  INSERT INTO public.order_status_history (order_id, previous_status, new_status, notes, changed_by)
  VALUES (p_order_id, v_order.status, p_new_status, COALESCE(p_notes, ''), p_actor_id);

  RETURN jsonb_build_object(
    'order_id', p_order_id,
    'previous_status', v_order.status,
    'new_status', p_new_status,
    'stock_restored', (p_new_status IN ('cancelled', 'returned') AND v_order.stock_deducted) OR v_order.stock_restored
  );
END;
$$;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers view own record" ON public.customers FOR SELECT USING (profile_id = auth.uid() OR public.has_permission('customers.view'));
CREATE POLICY "Staff manage customers" ON public.customers FOR ALL USING (public.has_permission('customers.manage'));

CREATE POLICY "Customers manage own addresses" ON public.addresses FOR ALL USING (
  EXISTS (SELECT 1 FROM public.customers c WHERE c.id = customer_id AND c.profile_id = auth.uid())
  OR public.has_permission('customers.manage')
);

CREATE POLICY "Public read active promotions" ON public.promotions FOR SELECT USING (is_active = true OR public.has_permission('promotions.manage'));
CREATE POLICY "Staff manage promotions" ON public.promotions FOR ALL USING (public.has_permission('promotions.manage'));

CREATE POLICY "Staff manage coupons" ON public.coupons FOR ALL USING (public.has_permission('promotions.manage'));

CREATE POLICY "Users read own orders" ON public.orders FOR SELECT USING (profile_id = auth.uid() OR public.has_permission('orders.view'));
CREATE POLICY "Staff update orders" ON public.orders FOR UPDATE USING (public.has_permission('orders.update'));
CREATE POLICY "Staff delete orders" ON public.orders FOR DELETE USING (public.has_permission('orders.cancel'));

CREATE POLICY "Users read own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.has_permission('orders.view')))
);

CREATE POLICY "Users read own order history" ON public.order_status_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.has_permission('orders.view')))
);

CREATE POLICY "Users read own payments" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.profile_id = auth.uid() OR public.has_permission('payments.view')))
);
CREATE POLICY "Staff manage payments" ON public.payments FOR ALL USING (public.has_permission('payments.manage'));

CREATE POLICY "Financial staff manage expenses" ON public.expenses FOR ALL USING (public.has_permission('expenses.manage') OR public.has_permission('reports.financial'));
