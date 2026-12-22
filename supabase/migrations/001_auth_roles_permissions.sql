CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE IF NOT EXISTS public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  module text NOT NULL,
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  whatsapp text DEFAULT '',
  avatar_url text,
  role_id uuid NOT NULL REFERENCES public.roles(id),
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_permissions (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  granted boolean NOT NULL DEFAULT true,
  PRIMARY KEY (user_id, permission_id)
);

-- Seed roles
INSERT INTO public.roles (slug, name, description, is_system) VALUES
  ('super_admin', 'Super Administrador', 'Acesso total, utilizadores, permissões, configurações e relatórios financeiros.', true),
  ('admin', 'Administrador', 'Gestão operacional de produtos, stock, encomendas, clientes e blog.', true),
  ('sales_manager', 'Gestor de vendas', 'Encomendas, clientes, atendimento e registo de pagamentos.', true),
  ('editor', 'Editor', 'Artigos, categorias do blog, banners e media.', true),
  ('stock_manager', 'Gestor de stock', 'Entradas, saídas, ajustes e consulta de inventário.', true),
  ('customer', 'Cliente', 'Acesso à conta pessoal, encomendas, favoritos e avaliações.', true)
ON CONFLICT (slug) DO NOTHING;

-- Seed granular permissions
INSERT INTO public.permissions (code, module, name, description) VALUES
  ('dashboard.view', 'Dashboard', 'Ver Dashboard', 'Aceder ao painel principal administrativo'),
  ('reports.view', 'Relatórios', 'Ver Relatórios', 'Consultar relatórios operacionais e de vendas'),
  ('reports.financial', 'Relatórios', 'Relatórios Financeiros', 'Aceder a margens, lucros e despesas'),
  ('products.view', 'Produtos', 'Ver Produtos', 'Consultar catálogo administrativo'),
  ('products.create', 'Produtos', 'Criar Produtos', 'Adicionar novos produtos'),
  ('products.update', 'Produtos', 'Editar Produtos', 'Actualizar preços, dados e publicação'),
  ('products.delete', 'Produtos', 'Eliminar Produtos', 'Arquivar ou eliminar produtos'),
  ('products.costs', 'Produtos', 'Ver Preços de Custo', 'Aceder aos preços de compra privados'),
  ('categories.manage', 'Catálogo', 'Gerir Categorias', 'Criar, editar e eliminar categorias'),
  ('brands.manage', 'Catálogo', 'Gerir Marcas', 'Criar, editar e eliminar marcas'),
  ('inventory.view', 'Inventário', 'Ver Inventário', 'Consultar stock e movimentos'),
  ('inventory.manage', 'Inventário', 'Gerir Inventário', 'Registar entradas, saídas e ajustes'),
  ('orders.view', 'Encomendas', 'Ver Encomendas', 'Consultar encomendas e histórico'),
  ('orders.create', 'Encomendas', 'Criar Encomendas', 'Registar encomendas manualmente'),
  ('orders.update', 'Encomendas', 'Gerir Encomendas', 'Alterar estados e notas internas'),
  ('orders.cancel', 'Encomendas', 'Cancelar Encomendas', 'Cancelar ou registar devoluções'),
  ('payments.view', 'Pagamentos', 'Ver Pagamentos', 'Consultar registos de pagamentos'),
  ('payments.manage', 'Pagamentos', 'Validar Pagamentos', 'Confirmar ou rejeitar pagamentos'),
  ('customers.view', 'Clientes', 'Ver Clientes', 'Consultar perfis e histórico CRM'),
  ('customers.manage', 'Clientes', 'Gerir Clientes', 'Criar, editar e exportar clientes'),
  ('promotions.manage', 'Promoções', 'Gerir Promoções e Cupões', 'Criar campanhas e cupões de desconto'),
  ('blog.view', 'Blog', 'Ver Artigos', 'Consultar artigos do blog no admin'),
  ('blog.manage', 'Blog', 'Gerir Blog', 'Criar, editar, publicar e eliminar artigos'),
  ('cms.manage', 'CMS', 'Gerir Páginas Institucionais', 'Editar Sobre Nós, FAQ e políticas'),
  ('banners.manage', 'Banners', 'Gerir Banners', 'Criar, ordenar e publicar banners'),
  ('media.manage', 'Media', 'Gerir Biblioteca de Media', 'Carregar e organizar imagens'),
  ('reviews.manage', 'Avaliações', 'Moderar Avaliações', 'Aprovar, rejeitar ou remover avaliações'),
  ('newsletter.manage', 'Newsletter', 'Gerir Subscritores', 'Consultar e exportar subscritores'),
  ('messages.manage', 'Contactos', 'Gerir Mensagens', 'Responder e arquivar mensagens de contacto'),
  ('users.view', 'Utilizadores', 'Ver Utilizadores', 'Consultar equipa e contas'),
  ('users.manage', 'Utilizadores', 'Gerir Utilizadores', 'Criar, editar, activar e desactivar contas'),
  ('roles.manage', 'Permissões', 'Gerir Funções e Permissões', 'Alterar permissões por função ou utilizador'),
  ('settings.manage', 'Configurações', 'Gerir Configurações', 'Alterar definições globais da loja'),
  ('audit.view', 'Auditoria', 'Ver Auditoria', 'Consultar registos de actividade administrativa'),
  ('expenses.manage', 'Despesas', 'Gerir Despesas', 'Registar despesas operacionais')
ON CONFLICT (code) DO NOTHING;

-- Map default role permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permissions p WHERE r.slug = 'super_admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code NOT IN ('roles.manage') WHERE r.slug = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'products.view', 'inventory.view', 'orders.view', 'orders.create', 'orders.update', 'orders.cancel',
  'payments.view', 'payments.manage', 'customers.view', 'customers.manage', 'promotions.manage', 'messages.manage', 'reports.view'
) WHERE r.slug = 'sales_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'blog.view', 'blog.manage', 'cms.manage', 'banners.manage', 'media.manage', 'reviews.manage', 'newsletter.manage'
) WHERE r.slug = 'editor'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'dashboard.view', 'products.view', 'products.create', 'products.update', 'products.costs', 'categories.manage', 'brands.manage', 'inventory.view', 'inventory.manage', 'orders.view'
) WHERE r.slug = 'stock_manager'
ON CONFLICT DO NOTHING;

-- Security helper functions
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.slug
  FROM public.profiles pr
  JOIN public.roles r ON r.id = pr.role_id
  WHERE pr.id = auth.uid() AND pr.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() IN ('super_admin', 'admin', 'sales_manager', 'editor', 'stock_manager'), false);
$$;

CREATE OR REPLACE FUNCTION public.has_permission(p_code text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role_id uuid;
  v_role_slug text;
  v_is_active boolean;
  v_override boolean;
  v_role_has boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  SELECT pr.role_id, r.slug, pr.is_active
  INTO v_role_id, v_role_slug, v_is_active
  FROM public.profiles pr
  JOIN public.roles r ON r.id = pr.role_id
  WHERE pr.id = auth.uid();

  IF NOT FOUND OR v_is_active IS DISTINCT FROM true THEN
    RETURN false;
  END IF;

  IF v_role_slug = 'super_admin' THEN
    RETURN true;
  END IF;

  SELECT up.granted INTO v_override
  FROM public.user_permissions up
  JOIN public.permissions p ON p.id = up.permission_id
  WHERE up.user_id = auth.uid() AND p.code = p_code;

  IF FOUND THEN
    RETURN v_override;
  END IF;

  SELECT EXISTS(
    SELECT 1
    FROM public.role_permissions rp
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE rp.role_id = v_role_id AND p.code = p_code
  ) INTO v_role_has;

  RETURN COALESCE(v_role_has, false);
END;
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_role_id uuid;
BEGIN
  SELECT id INTO v_customer_role_id FROM public.roles WHERE slug = 'customer' LIMIT 1;
  INSERT INTO public.profiles (id, email, full_name, phone, whatsapp, role_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'whatsapp', ''),
    v_customer_role_id
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read roles" ON public.roles FOR SELECT USING (public.is_staff());
CREATE POLICY "Super admins manage roles" ON public.roles FOR ALL USING (public.has_permission('roles.manage'));

CREATE POLICY "Staff can read permissions" ON public.permissions FOR SELECT USING (public.is_staff());
CREATE POLICY "Super admins manage permissions" ON public.permissions FOR ALL USING (public.has_permission('roles.manage'));

CREATE POLICY "Staff can read role_permissions" ON public.role_permissions FOR SELECT USING (public.is_staff());
CREATE POLICY "Super admins manage role_permissions" ON public.role_permissions FOR ALL USING (public.has_permission('roles.manage'));

CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.has_permission('users.view') OR public.has_permission('customers.view'));
CREATE POLICY "Users update own profile basic fields" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id AND role_id = (SELECT role_id FROM public.profiles WHERE id = auth.uid()) AND is_active = (SELECT is_active FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins manage profiles" ON public.profiles FOR ALL USING (public.has_permission('users.manage'));

CREATE POLICY "Users read own user_permissions" ON public.user_permissions FOR SELECT USING (auth.uid() = user_id OR public.has_permission('roles.manage'));
CREATE POLICY "Super admins manage user_permissions" ON public.user_permissions FOR ALL USING (public.has_permission('roles.manage'));
