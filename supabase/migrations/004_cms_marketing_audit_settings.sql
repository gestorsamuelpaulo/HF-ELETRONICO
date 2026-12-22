CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text DEFAULT '',
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text DEFAULT '',
  comment text NOT NULL,
  is_verified_purchase boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_authors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  name text NOT NULL,
  role_title text DEFAULT 'Especialista em Tecnologia',
  bio text DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  cover_image_url text,
  category_id uuid REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.blog_authors(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  reading_time_minutes integer NOT NULL DEFAULT 4,
  is_featured boolean NOT NULL DEFAULT false,
  views_count integer NOT NULL DEFAULT 0,
  meta_title text DEFAULT '',
  meta_description text DEFAULT '',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blog_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name text NOT NULL,
  author_email text DEFAULT '',
  content text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text DEFAULT '',
  badge_text text DEFAULT '',
  cta_label text DEFAULT 'Explorar produtos',
  cta_url text DEFAULT '/loja',
  secondary_cta_label text DEFAULT 'Falar connosco',
  secondary_cta_url text DEFAULT '/contactos',
  image_url text NOT NULL,
  mobile_image_url text,
  position text NOT NULL DEFAULT 'hero' CHECK (position IN ('hero', 'promo_strip', 'category_top')),
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  file_path text NOT NULL,
  public_url text NOT NULL,
  bucket text NOT NULL DEFAULT 'media',
  mime_type text DEFAULT 'image/png',
  size_bytes bigint DEFAULT 0,
  alt_text text DEFAULT '',
  uploaded_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cms_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text DEFAULT '',
  content text NOT NULL DEFAULT '',
  structured_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  meta_title text DEFAULT '',
  meta_description text DEFAULT '',
  is_published boolean NOT NULL DEFAULT true,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unsubscribed')),
  consent_given boolean NOT NULL DEFAULT true,
  source text DEFAULT 'footer',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  whatsapp text DEFAULT '',
  subject text NOT NULL DEFAULT 'Contacto Geral',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'archived')),
  admin_notes text DEFAULT '',
  responded_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  audience text NOT NULL DEFAULT 'staff' CHECK (audience IN ('staff', 'customer')),
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  link text DEFAULT '',
  is_read boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  group_name text NOT NULL DEFAULT 'general',
  description text DEFAULT '',
  is_public boolean NOT NULL DEFAULT false,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email text DEFAULT '',
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (profile_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.cart_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_key text UNIQUE NOT NULL,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  email text DEFAULT '',
  phone text DEFAULT '',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric(14,2) NOT NULL DEFAULT 0,
  recovered boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON public.blog_posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(audience, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_blog_posts_updated_at ON public.blog_posts;
CREATE TRIGGER trg_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_banners_updated_at ON public.banners;
CREATE TRIGGER trg_banners_updated_at BEFORE UPDATE ON public.banners FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_contact_messages_updated_at ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated_at BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_backups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (status = 'approved' OR profile_id = auth.uid() OR public.has_permission('reviews.manage'));
CREATE POLICY "Staff manage reviews" ON public.reviews FOR ALL USING (public.has_permission('reviews.manage'));

CREATE POLICY "Public read active blog categories" ON public.blog_categories FOR SELECT USING (is_active = true OR public.has_permission('blog.manage'));
CREATE POLICY "Staff manage blog categories" ON public.blog_categories FOR ALL USING (public.has_permission('blog.manage'));

CREATE POLICY "Public read blog authors" ON public.blog_authors FOR SELECT USING (true);
CREATE POLICY "Staff manage blog authors" ON public.blog_authors FOR ALL USING (public.has_permission('blog.manage'));

CREATE POLICY "Public read published blog posts" ON public.blog_posts FOR SELECT USING ((status = 'published' AND (published_at IS NULL OR published_at <= now())) OR public.has_permission('blog.view') OR public.has_permission('blog.manage'));
CREATE POLICY "Staff manage blog posts" ON public.blog_posts FOR ALL USING (public.has_permission('blog.manage'));

CREATE POLICY "Public read approved comments" ON public.blog_comments FOR SELECT USING (status = 'approved' OR public.has_permission('blog.manage'));
CREATE POLICY "Staff manage comments" ON public.blog_comments FOR ALL USING (public.has_permission('blog.manage'));

CREATE POLICY "Public read active banners" ON public.banners FOR SELECT USING (is_active = true OR public.has_permission('banners.manage'));
CREATE POLICY "Staff manage banners" ON public.banners FOR ALL USING (public.has_permission('banners.manage'));

CREATE POLICY "Staff manage media" ON public.media_assets FOR ALL USING (public.has_permission('media.manage') OR public.is_staff());

CREATE POLICY "Public read published cms pages" ON public.cms_pages FOR SELECT USING (is_published = true OR public.has_permission('cms.manage'));
CREATE POLICY "Staff manage cms pages" ON public.cms_pages FOR ALL USING (public.has_permission('cms.manage'));

CREATE POLICY "Staff manage newsletter" ON public.newsletter_subscribers FOR ALL USING (public.has_permission('newsletter.manage'));

CREATE POLICY "Staff manage contact messages" ON public.contact_messages FOR ALL USING (public.has_permission('messages.manage'));

CREATE POLICY "Staff read staff notifications" ON public.notifications FOR SELECT USING ((audience = 'staff' AND public.is_staff()) OR recipient_profile_id = auth.uid());
CREATE POLICY "Staff update staff notifications" ON public.notifications FOR UPDATE USING ((audience = 'staff' AND public.is_staff()) OR recipient_profile_id = auth.uid());

CREATE POLICY "Public read public settings" ON public.settings FOR SELECT USING (is_public = true OR public.has_permission('settings.manage') OR public.is_staff());
CREATE POLICY "Staff manage settings" ON public.settings FOR ALL USING (public.has_permission('settings.manage'));

CREATE POLICY "Audit staff read logs" ON public.audit_logs FOR SELECT USING (public.has_permission('audit.view'));

CREATE POLICY "Users manage own wishlists" ON public.wishlists FOR ALL USING (auth.uid() = profile_id);

CREATE POLICY "Staff read cart backups" ON public.cart_backups FOR SELECT USING (public.has_permission('orders.view') OR profile_id = auth.uid());

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('products', 'products', true),
  ('banners', 'banners', true),
  ('blog', 'blog', true),
  ('media', 'media', true),
  ('payment-proofs', 'payment-proofs', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read public storage buckets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('products', 'banners', 'blog', 'media'));

CREATE POLICY "Staff upload public storage buckets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id IN ('products', 'banners', 'blog', 'media') AND public.is_staff());

CREATE POLICY "Staff delete public storage buckets" ON storage.objects
  FOR DELETE USING (bucket_id IN ('products', 'banners', 'blog', 'media') AND public.is_staff());
