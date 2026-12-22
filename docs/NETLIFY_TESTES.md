# Deploy de testes no Netlify — HF ELETRÓNICO

Site completo (Next.js 15 + Supabase). O ZIP `HF_ELETRONICO_netlify.zip` contém
o código-fonte completo (sem `node_modules`, sem `.next`, sem credenciais).

> Site de produção actual (Vercel): https://hfeletronico.vercel.app

## Método recomendado: importar do GitHub

O Netlify faz build do Next.js a partir do código-fonte usando o
`netlify.toml` incluído neste projecto (plugin `@netlify/plugin-nextjs`).
O arrastar-e-soltar de ZIP só funciona para sites estáticos — por isso use o
import a partir do GitHub:

1. Aceda a https://app.netlify.com e faça login.
2. **Add new site → Import an existing project → GitHub**.
3. Escolha o repositório `gestorsamuelpaulo/HF-ELETRONICO` e a branch
   `arena/39b1ded7-hf-eletronico` (ou `main`, após merge).
4. O Netlify detecta o `netlify.toml` automaticamente
   (command: `npm run build`, publish: `.next`, Node 22).
5. **Antes de fazer o primeiro deploy**, em **Site configuration →
   Environment variables**, adicione as mesmas variáveis já usadas na Vercel:

   | Variável | Onde obter |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon public |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role (secreta — nunca partilhar) |
   | `NEXT_PUBLIC_SITE_URL` | URL do site Netlify de testes, ex.: `https://hf-eletronico-testes.netlify.app` |

   As duas primeiras já estão públicas no código cliente; a
   `SUPABASE_SERVICE_ROLE_KEY` é apenas de servidor — insira-a manualmente no
   painel Netlify, nunca dentro do ZIP nem do GitHub.

6. Clique em **Deploy site**. A Netlify gera uma URL de teste
   (`https://<nome-aleatorio>.netlify.app`), que pode personalizar depois em
   **Site configuration → Site details → Change site name**.

## Método alternativo: a partir do ZIP

1. Descompacte o ZIP numa pasta local.
2. Faça um fork/clone local e suba o conteúdo para um repositório GitHub
   (ou use o repositório original), depois siga o método acima — o
   `netlify.toml` já está incluído no ZIP.

## Notas

- As migrações SQL em `supabase/migrations/` devem estar aplicadas no
  projecto Supabase (ver `docs/PUBLICACAO_VERCEL.md`).
- As imagens públicas (`/images/...`) são servidas via rewrite para o
  Supabase Storage (ver `next.config.ts`) — confirmam-se no Netlify se os
  buckets públicos estiverem activos.
- Os produtos actuais são exemplos de demonstração, sem compra activa
  (ver `LEIA_ANTES_DE_PUBLICAR.txt`).
