# Documentação Técnica — Arquitectura, Base de Dados e Segurança

## 1. Arquitectura da Aplicação

A aplicação segue o padrão **App Router do Next.js 15** com separação estrita entre:
- **Camada de Apresentação Pública (`src/app/` + `src/components/store/`):** Renderização Server-Side (SSR) para SEO/OpenGraph/Schema.org com hidratação selectiva de carrinho, favoritos, comparador e checkout (`StoreProvider`).
- **Camada Administrativa (`src/app/admin/` + `src/components/admin/`):** Todos os Server Components de `/admin/*` validam sessão e permissão via `requireStaffPage()` antes de renderizar qualquer UI.
- **Camada de API (`src/app/api/`):** Endpoints REST em Route Handlers validados com **Zod** (`src/lib/validators.ts`) e protegidos por `requireApiPermission(...)` (`src/lib/auth/session.ts`).
- **Middleware (`src/middleware.ts`):** Renova cookies SSR do Supabase Auth em cada pedido e bloqueia acessos não autenticados a `/admin` e `/conta`.

---

## 2. Segurança e Controlo de Acesso Baseado em Perfis (RBAC)

### Perfis Definidos (`public.roles`)
1. `super_admin` (**Super Administrador**): Acesso total, gestão de utilizadores, permissões, despesas e relatórios financeiros completos.
2. `admin` (**Administrador**): Gestão operacional de catálogo, stock, encomendas, pagamentos, clientes, promoções, blog e CMS.
3. `sales_manager` (**Gestor de Vendas**): Encomendas, validação de pagamentos, clientes CRM, promoções e relatórios operacionais (sem acesso a preços de custo privados ou lucro líquido).
4. `editor` (**Editor**): Artigos do blog, categorias editoriais, comentários, banners, media e moderação de avaliações.
5. `stock_manager` (**Gestor de Stock**): Inventário, entradas/saídas/ajustes de stock, produtos e custos de compra (sem permissão para alterar encomendas, utilizadores ou relatórios financeiros).
6. `customer` (**Cliente**): Apenas loja pública e portal pessoal `/conta`. Bloqueado de `/admin` (redirect para `/conta`) e de todas as APIs `/api/admin/*` (HTTP `403 Forbidden`).

### Isolamento de Dados Sensíveis
- Os preços de compra (`cost_price`) residem na tabela separada `public.product_costs`, protegida por RLS `has_permission('products.costs')`.
- As APIs públicas (`/api/products`) e de vendas sem permissão `products.costs` devolvem `cost_price: null` ou omitem o campo.
- Registos de actividade administrativa críticos ficam registados em `public.audit_logs` via `logAudit()`.

---

## 3. Integridade Transaccional e Stock Atómico (PostgreSQL RPCs)

1. **`public.validate_coupon_server(p_code, p_subtotal, p_items)`**
   - Valida no servidor se o cupão está activo, dentro do intervalo de datas, abaixo do limite de utilizações, cumpre o valor mínimo e aplica a taxa/teto correctamente.
2. **`public.create_order_atomic(...)`**
   - Adquire bloqueio `FOR UPDATE` nas linhas dos produtos seleccionados para impedir *race conditions* e venda acima do stock disponível.
   - Calcula o subtotal e desconto directamente dos preços reais na base de dados (nunca confia em totais enviados pelo navegador).
   - Grava *snapshots* imutáveis dos artigos em `order_items` (`product_name`, `product_sku`, `unit_price`, `unit_cost`).
   - Deduz stock automaticamente e cria registos `sale_deduction` em `stock_movements`.
3. **`public.update_order_status_atomic(p_order_id, p_new_status, p_notes, p_actor_id)`**
   - Suporta os 9 estados do PRD (`pending`, `confirmed`, `awaiting_payment`, `paid`, `preparing`, `shipped`, `completed`, `cancelled`, `returned`).
   - Quando o estado muda para `cancelled` ou `returned`, repõe automaticamente as quantidades no stock de forma **idempotente** (`stock_restored` impede dupla reposição) e regista o movimento `cancellation_restore` / `return_restore`.
4. **`public.record_stock_movement_atomic(...)`**
   - Garante que nenhuma saída ou ajuste manual deixe o stock negativo e actualiza automaticamente `availability_status` (`in_stock`, `on_order`, `out_of_stock`).

---

## 4. Preservação do Histórico Comercial

Ao eliminar um produto ou cliente via painel administrativo:
- Se não existirem encomendas associadas, a eliminação é física.
- Se existir histórico de encomendas (`order_items` / `orders`), o sistema aplica **eliminação lógica** (`deleted_at` / `status = 'archived'` ou cliente `inactive`), preservando integralmente facturas, relatórios históricos e snapshots de compra.
