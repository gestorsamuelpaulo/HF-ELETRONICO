# Instruções de Publicação em Produção (Vercel + Supabase)

## 1. Preparação no Supabase

1. Confirme que as 4 migrações SQL em `supabase/migrations/` foram aplicadas no projecto de produção.
2. Em **Authentication → URL Configuration**:
   - **Site URL:** `https://<seu-dominio-vercel-ou-proprio>`
   - **Redirect URLs:** adicione `https://<seu-dominio>/**` e `https://*.vercel.app/**`.
3. Confirme que os buckets públicos (`products`, `banners`, `blog`, `media`) estão activos no Supabase Storage.

---

## 2. Publicação na Vercel

### Via Dashboard Vercel / GitHub
1. Importe o repositório na sua equipa/conta Vercel (`Framework Preset: Next.js`, `Root Directory: ./`).
2. Adicione as variáveis de ambiente em **Settings → Environment Variables** (para `Production`, `Preview` e `Development`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (`https://<dominio-de-producao>`)
3. Execute o deploy (`vercel --prod`).

### Via Vercel CLI / API
```bash
npm i -g vercel
vercel login
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add NEXT_PUBLIC_SITE_URL production
vercel --prod
```

---

## 3. Verificação Pós-Deploy (Checklist de Lançamento)

1. Abrir a homepage, `/loja`, `/produto/[slug]`, `/blog`, `/contactos` e `/sobre` num smartphone real e confirmar layout sem corte horizontal.
2. Testar pesquisa, adição ao carrinho, aplicação de cupão e submissão de uma encomenda de teste até ao ecrã de confirmação.
3. Aceder a `/admin` com a conta Super Admin, confirmar recepção da notificação e cancelar a encomenda de teste para validar reposição de stock.
4. Rever os itens da **Secção 29 do PRD** (fotografias reais dos produtos, preços de compra/venda finais, stock real, métodos de pagamento activos, morada completa e redes sociais oficiais).
