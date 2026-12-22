import { z } from "zod";

export const checkoutSchema = z.object({
  full_name: z.string().min(3, "Informe o seu nome completo."),
  phone: z.string().min(7, "Informe um telefone válido."),
  whatsapp: z.string().optional().default(""),
  email: z.string().email("Informe um e-mail válido.").or(z.literal("")),
  nif: z.string().optional().default(""),
  delivery_method: z.enum(["home_delivery", "store_pickup"]),
  // Pagamento apenas à entrega — sem pagamentos antecipados.
  payment_method: z.literal("cash_on_delivery"),
  // Entregas apenas em Cabinda.
  province: z.literal("Cabinda").default("Cabinda"),
  municipality: z.string().optional().default(""),
  neighborhood: z.string().optional().default(""),
  street_address: z.string().optional().default(""),
  landmark: z.string().optional().default(""),
  coupon_code: z.string().optional().nullable(),
  customer_notes: z.string().optional().default(""),
  items: z
    .array(
      z.object({
        product_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, "O carrinho não pode estar vazio."),
});

export const productBaseSchema = z.object({
  name: z.string().min(2, "Nome do produto é obrigatório."),
  slug: z.string().min(2).optional(),
  sku: z.string().min(2, "SKU é obrigatório."),
  short_description: z.string(),
  description: z.string(),
  category_id: z.string().uuid().nullable().optional(),
  brand_id: z.string().uuid().nullable().optional(),
  sale_price: z.number().min(0, "Preço de venda inválido."),
  promo_price: z.number().min(0).nullable().optional(),
  cost_price: z.number().min(0).optional(),
  stock_quantity: z.number().int().min(0),
  min_stock: z.number().int().min(0),
  allow_backorder: z.boolean(),
  status: z.enum(["draft", "published", "archived"]),
  availability_status: z.enum(["in_stock", "out_of_stock", "on_order"]).optional(),
  is_featured: z.boolean(),
  is_bestseller: z.boolean(),
  is_new: z.boolean(),
  is_promo: z.boolean(),
  warranty_months: z.number().int().min(0).nullable().optional(),
  warranty_text: z.string().nullable().optional(),
  weight_kg: z.number().min(0).nullable().optional(),
  dimensions: z.string().nullable().optional(),
  specs: z.record(z.string(), z.string()),
  meta_title: z.string().nullable().optional(),
  meta_description: z.string().nullable().optional(),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt_text: z.string().optional().default(""),
        is_primary: z.boolean().optional().default(false),
      })
    )
    .optional(),
});

export const productSchema = productBaseSchema.extend({
  short_description: z.string().default(""),
  description: z.string().default(""),
  stock_quantity: z.number().int().min(0).default(0),
  min_stock: z.number().int().min(0).default(5),
  allow_backorder: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  is_featured: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_new: z.boolean().default(false),
  is_promo: z.boolean().default(false),
  specs: z.record(z.string(), z.string()).default({}),
});

export const productUpdateSchema = productBaseSchema.partial();

export const contactSchema = z.object({
  name: z.string().min(2, "O seu nome é obrigatório."),
  email: z.string().email("E-mail inválido."),
  phone: z.string().optional().default(""),
  whatsapp: z.string().optional().default(""),
  subject: z.string().min(2, "Assunto obrigatório."),
  message: z.string().min(8, "Escreva uma mensagem mais detalhada."),
});

export const newsletterSchema = z.object({
  email: z.string().email("Indique um endereço de e-mail válido."),
  full_name: z.string().optional().default(""),
  consent_given: z.boolean().refine((v) => v === true, "É necessário aceitar receber comunicações."),
});

export const reviewSchema = z.object({
  product_id: z.string().uuid(),
  customer_name: z.string().min(2, "Indique o seu nome."),
  customer_email: z.string().email().or(z.literal("")).optional().default(""),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().default(""),
  comment: z.string().min(5, "Escreva a sua opinião sobre o produto."),
});
