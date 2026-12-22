# Guia de Instalação e Configuração de Variáveis de Ambiente

## 1. Pré-requisitos
- **Node.js:** v20.x ou superior (`node -v`)
- **npm:** v10.x ou superior (`npm -v`)
- **Conta e Projecto Supabase** (PostgreSQL 15+, Auth e Storage)

---

## 2. Instalação das Dependências

```bash
git clone <repositorio-da-aplicacao>
cd hf-eletrico
npm install
```

---

## 3. Configuração das Variáveis de Ambiente

Crie o ficheiro `.env.local` na raiz do projecto com base no `.env.example`:

```bash
cp .env.example .env.local
```

Preencha as variáveis:

| Variável | Visibilidade | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública / Servidor | URL do projecto Supabase (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Pública / Servidor | Chave `anon` (ou publishable) do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | **Apenas Servidor** | Chave secreta `service_role` do Supabase (nunca expor ao browser) |
| `NEXT_PUBLIC_SITE_URL` | Pública / Servidor | URL pública da loja (ex: `https://hfeletrico.ao` ou `http://localhost:3000`) |

> **Atenção de Segurança:** A variável `SUPABASE_SERVICE_ROLE_KEY` concede acesso total à base de dados ignorando RLS; nunca adicione o prefixo `NEXT_PUBLIC_` a essa variável nem a faça commit no Git.

---

## 4. Migrações da Base de Dados Supabase

Execute os ficheiros SQL pela ordem exacta no **SQL Editor** do Supabase (ou via Supabase CLI `supabase db push`):

1. `supabase/migrations/001_auth_roles_permissions.sql` — Funções, permissões granulares, perfis, `has_permission()`, triggers e RLS de autenticação.
2. `supabase/migrations/002_catalog_and_inventory.sql` — Categorias, marcas, produtos, preços de custo privados (`product_costs`), imagens, movimentos de stock e `record_stock_movement_atomic`.
3. `supabase/migrations/003_customers_orders_payments_promotions.sql` — Clientes CRM, moradas, promoções, cupões, encomendas, itens com snapshot, histórico de estados, pagamentos, despesas e RPCs atómicas (`create_order_atomic`, `update_order_status_atomic`, `validate_coupon_server`).
4. `supabase/migrations/004_cms_marketing_audit_settings.sql` — Avaliações, blog, banners, media, páginas CMS, newsletter, mensagens de contacto, notificações, configurações globais, auditoria, favoritos, backup de carrinho e buckets do Supabase Storage (`products`, `banners`, `blog`, `media`, `payment-proofs`).

---

## 5. Povoamento Inicial (Seed) e Execução

1. Execute o script de seed idempotente para criar os perfis iniciais, categorias, as 9 marcas oficiais (`HP, Dell, ASUS, Acer, Lenovo, Intel, Microsoft, Canon, Epson`), páginas CMS, configurações e produtos iniciais de demonstração:

```bash
npm run seed
```

2. Inicie em desenvolvimento ou compile para produção:

```bash
npm run dev
# ou para produção:
npm run build
npm run start
```

3. Execute os testes funcionais completos (requer o servidor em execução na porta 3000):

```bash
npm test
```
