export type RoleSlug =
  | "super_admin"
  | "admin"
  | "sales_manager"
  | "editor"
  | "stock_manager"
  | "customer";

export interface UserContext {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  whatsapp: string;
  avatar_url: string | null;
  role_slug: RoleSlug;
  role_name: string;
  is_active: boolean;
  permissions: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string;
  website: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  short_description: string;
  description: string;
  category_id: string | null;
  brand_id: string | null;
  category?: Category | null;
  brand?: Brand | null;
  sale_price: number;
  promo_price: number | null;
  cost_price?: number | null; // ONLY populated for authorized staff
  stock_quantity: number;
  min_stock: number;
  allow_backorder: boolean;
  status: "draft" | "published" | "archived";
  availability_status: "in_stock" | "out_of_stock" | "on_order";
  is_featured: boolean;
  is_bestseller: boolean;
  is_new: boolean;
  is_promo: boolean;
  is_demo: boolean;
  warranty_months: number | null;
  warranty_text: string | null;
  weight_kg: number | null;
  dimensions: string | null;
  specs: Record<string, string>;
  meta_title: string | null;
  meta_description: string | null;
  sales_count: number;
  views_count: number;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  badge_text: string;
  cta_label: string;
  cta_url: string;
  secondary_cta_label: string;
  secondary_cta_url: string;
  image_url: string;
  mobile_image_url: string | null;
  position: "hero" | "promo_strip" | "category_top";
  sort_order: number;
  is_active: boolean;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface BlogAuthor {
  id: string;
  name: string;
  role_title: string;
  bio: string;
  avatar_url: string | null;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  category_id: string | null;
  author_id: string | null;
  category?: BlogCategory | null;
  author?: BlogAuthor | null;
  status: "draft" | "scheduled" | "published" | "archived";
  published_at: string | null;
  reading_time_minutes: number;
  is_featured: boolean;
  views_count: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface StoreSettings {
  store_identity: {
    store_name: string;
    brand_display_name: string;
    tagline: string;
    logo_url: string;
    promo_bar_text: string;
  };
  store_contacts: {
    phone_primary: string;
    phone_secondary: string;
    whatsapp_primary: string;
    whatsapp_secondary: string;
    email: string;
    location: string;
    business_hours: string;
    social: {
      facebook: string;
      instagram: string;
      linkedin: string;
    };
  };
  commerce_config: {
    currency_symbol: string;
    currency_code: string;
    delivery_methods: {
      store_pickup: { enabled: boolean; label: string; cost: number };
      home_delivery: {
        enabled: boolean;
        label: string;
        default_cost_cabinda?: number;
        default_cost_luanda?: number;
        default_cost_provinces: number;
        free_over: number;
      };
    };
    payment_methods: Record<
      string,
      {
        enabled: boolean;
        label: string;
        instructions: string;
        bank_name?: string;
        iban?: string;
      }
    >;
    stock_policy: string;
  };
  store_advantages: Array<{ title: string; description: string }>;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "awaiting_payment"
  | "paid"
  | "preparing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "returned";

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  sku: string;
  price: number;
  original_price: number;
  image_url: string;
  quantity: number;
  max_stock: number;
  allow_backorder: boolean;
}
