# HF ELETRÓNICO — Plataforma E-Commerce & Gestão Comercial

Plataforma full-stack de comércio electrónico e gestão empresarial desenvolvida especificamente para a **HF ELETRÓNICO** em Angola (`Kz / AOA`, Português), construída com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS** e **Supabase (PostgreSQL, Auth, Storage, RLS)**.

---

## Identidade Visual e Institucional

- **Nome oficial:** HF ELETRÓNICO
- **Paleta:** Preto (`#000000`), Branco (`#FFFFFF`), Cinza Técnico e Azul Eléctrico (`#0066FF`) como cor de destaque.
- **Moeda:** Kwanza Angolano (`Kz / AOA`)
- **Localização:** Bairro 1.º de Maio, Angola
- **Telefones:** `+244 940 085 829` | `+244 941 936 586`
- **E-mail:** `hf.eletronico7@gmail.com`

---

## Estrutura Funcional Completa

### Loja Pública (Storefront)
| Rota | Descrição |
| --- | --- |
| `/` | Homepage editorial com hero dinâmico, destaques, mais vendidos, promoções, marcas oficiais e blog |
| `/loja` | Catálogo pesquisável com filtros por categoria, marca, preço, disponibilidade e ordenação |
| `/produto/[slug]` | Ficha técnica completa, galeria, garantia, stock em tempo real, avaliações e consulta via WhatsApp |
| `/carrinho` | Carrinho persistente com quantidades, cupões e resumo transparente em Kz |
| `/checkout` | Checkout optimizado para Angola (províncias, entrega/levantamento, transferência/Multicaixa/contra-entrega) |
| `/acompanhar` | Consulta de estado de encomenda em tempo real por número + telefone/e-mail e comprovativo imprimível |
| `/favoritos` | Lista de desejos persistente |
| `/comparar` | Comparador técnico lado a lado (até 4 produtos) |
| `/conta`, `/entrar`, `/registar` | Portal do cliente (histórico de encomendas, dados, favoritos) |
| `/blog`, `/blog/[slug]` | Blog tecnológico, guias de compra em Angola e comentários moderáveis |
| `/sobre`, `/contactos`, `/faq`, `/privacidade`, `/termos`, `/devolucoes` | Páginas institucionais geridas via CMS + formulário de contacto |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | SEO estruturado, Schema.org Product/Article e manifesto PWA |

### Painel Administrativo (`/admin`) com RBAC Real no Backend
| Módulo | Rota | Permissões |
| --- | --- | --- |
| Dashboard | `/admin` | `dashboard.view` |
| Produtos (CRUD, Duplicar, CSV, Em Massa) | `/admin/produtos` | `products.view` (+ `products.costs` para preços de custo) |
| Categorias & Marcas | `/admin/categorias-marcas` | `categories.manage`, `brands.manage` |
| Inventário & Movimentos | `/admin/inventario` | `inventory.view`, `inventory.manage` |
| Encomendas (9 estados + reposição atómica) | `/admin/encomendas` | `orders.view`, `orders.update`, `orders.cancel` |
| Pagamentos & Comprovativos | `/admin/pagamentos` | `payments.view`, `payments.manage` |
| Clientes CRM | `/admin/clientes` | `customers.view`, `customers.manage` |
| Promoções & Cupões | `/admin/promocoes` | `promotions.manage` |
| Blog & Comentários | `/admin/blog` | `blog.view`, `blog.manage` |
| CMS, Banners, Avaliações, Mensagens & Newsletter | `/admin/cms` | `cms.manage`, `banners.manage`, `reviews.manage`, `messages.manage` |
| Relatórios & Despesas (PDF / Excel / CSV) | `/admin/relatorios` | `reports.view` (+ `reports.financial` / `expenses.manage`) |
| Utilizadores, Funções & Auditoria | `/admin/utilizadores` | `users.view`, `users.manage`, `roles.manage`, `audit.view` |
| Configurações & Manutenção | `/admin/configuracoes` | `settings.manage` |

---

## Scripts Disponíveis

```bash
npm run dev      # Servidor de desenvolvimento local
npm run build    # Compilação de produção + validação de tipos e ESLint
npm run start    # Servidor de produção na porta 3000
npm run seed     # Seed idempotente de utilizadores, catálogo, CMS e imagens
npm test         # Suite automatizada de testes funcionais (PRD Secção 27)
```

---

## Documentação Complementar

- [Instalação e Variáveis de Ambiente](./docs/INSTALACAO_E_VARIAVEIS.md)
- [Documentação Técnica e Segurança](./docs/DOCUMENTACAO_TECNICA.md)
- [Guia de Utilização Administrativa](./docs/GUIA_ADMINISTRATIVO.md)
- [Instruções de Publicação na Vercel](./docs/PUBLICACAO_VERCEL.md)
