# Base de Dados Supabase — HF ELETRÓNICO

As migrações SQL oficiais foram executadas directamente no projecto Supabase (`xvnnftppsyuuymihgutv`) através da plataforma:
1. `001_auth_roles_permissions` — Perfis, Funções (RBAC), Permissões granulares e overrides por utilizador, RLS e triggers de criação de conta.
2. `002_catalog_and_inventory` — Categorias, Marcas, Produtos, Custos privados isolados (`product_costs`), Imagens, Movimentos de Stock e função atómica `record_stock_movement_atomic`.
3. `003_customers_orders_payments_promotions` — Clientes, Moradas, Promoções, Cupões (`validate_coupon_server`), Encomendas (`create_order_atomic`, `update_order_status_atomic` com reposição idempotente), Pagamentos e Despesas.
4. `004_cms_marketing_audit_settings` — Avaliações, Blog/CMS, Banners, Biblioteca de Media, Páginas Institucionais, Newsletter, Contactos, Notificações, Configurações, Auditoria, Favoritos, Recuperação de Carrinhos e Buckets Storage.
