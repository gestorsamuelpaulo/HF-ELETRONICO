# Avaliação do site HF ELETRÓNICO — em Kwanzas

**Data:** 29 de Novembro de 2026
**Câmbio de referência:** 1 USD ≈ 917 Kz
**Site avaliado:** https://hfeletronico.vercel.app

---

## 1. Resposta curta

| Cenário | Valor de implementação (uma vez) | Mensalidade |
|---|---|---|
| **A — Preço de entrada** (primeiro cliente, portfólio, relação directa) | **450.000 – 600.000 Kz** | 30.000 – 40.000 Kz |
| **B — Preço de mercado justo** (valor real do âmbito entregue) | **750.000 – 1.200.000 Kz** | 40.000 – 60.000 Kz |
| **C — Preço de agência / estúdio** (com contrato, garantia e suporte formal) | **1.500.000 – 2.500.000 Kz** | 75.000 – 120.000 Kz |

**Recomendação prática:** apresentar **850.000 Kz de implementação + 45.000 Kz/mês**, com margem para descer até 600.000 Kz se ele hesitar. Nunca começar pelo valor mais baixo — o dono negocia sempre, e é preciso espaço para ceder sem desvalorizar o trabalho.

---

## 2. Por que este site vale isso (o que está efectivamente entregue)

Não é uma "página bonita". É um sistema. O que existe hoje:

| Componente | O que é |
|---|---|
| Aplicação | Next.js 15, **42 rotas** construídas e testadas |
| Base de dados | Supabase/PostgreSQL com esquema próprio, políticas de acesso por perfil (RLS) e funções de servidor |
| Autenticação | Registo, login, recuperação de password, perfis de cliente e de administrador |
| Catálogo | 12 produtos publicados, categorias, variantes, stock, promoções, pesquisa |
| Loja | Carrinho persistente, checkout, cálculo de entrega por província, retirada na loja, cupões |
| Encomendas | Número de referência (ex.: HF-2026-01023), histórico de estados, acompanhamento público pelo cliente |
| Painel de administração | Produtos, encomendas, clientes, cupões, banners, páginas de conteúdo, blog e definições da loja |
| Multimédia | Armazenamento de imagens com upload e controlo de acessos |
| SEO | `sitemap.xml` e `robots.txt` dinâmicos, metadados por página, dados estruturados |
| Qualidade | **15 testes automáticos** funcionais aprovados, verificação de sobreposição visual em 3 tamanhos de ecrã |
| Publicação | Domínio próprio, HTTPS, deploy contínuo, ligação de domínio alternativo com redireccionamento |

Isto corresponde, no mercado, ao topo da categoria "loja online" — e não à base.

---

## 3. O que o mercado angolano cobra (referências reais)

| Fonte | Produto | Preço |
|---|---|---|
| angoweb.ao | Site básico (1 página) | 150.000 Kz |
| angoweb.ao | Site essencial (5–6 páginas) | 350.000 Kz |
| angoweb.ao | **Loja online (e-commerce)** | **650.000 Kz** |
| dcsc.ao | Loja online | desde 350.000 Kz |
| dcsc.ao | **Acréscimo: base de dados + painel de administração** | **+182.000 Kz** |
| joelsoncapitao (blog, estimativas de mercado) | **Loja virtual** | **600.000 – 1.500.000+ Kz** |
| joelsoncapitao (blog) | Site institucional | 250.000 – 600.000 Kz |
| angolainsights.com | Loja virtual (média) | ≈ 420.000 Kz |
| justhosthere.com | "Loja vitrine" mensal (só catálogo, encomenda por WhatsApp) | 5.500 Kz/mês |
| webstart.am | Loja online internacional | desde 1.800 USD ≈ **1.650.000 Kz** |

**Leitura:** uma loja online *com base de dados e painel de administração* situa-se entre **650.000 e 1.500.000 Kz**. Abaixo disso, o que se está a comprar é quase sempre uma "vitrine" estática — catálogo que o cliente vê mas não consegue comprar, e onde o dono não consegue alterar preços sozinho.

O nosso caso está acima de uma vitrine: tem base de dados, painel, encomendas e testes. Está, portanto, no intervalo **750.000 – 1.200.000 Kz**.

---

## 4. Comparação com as alternativas do dono

Um dono de loja não compara com outras agências — compara com o que já conhece.

| Alternativa | Custo real |
|---|---|
| **Funcionário só para atender telefone e responder preços** | 150.000 – 250.000 Kz/mês, e fecha às 18h30 |
| **Loja em Shopify** | 39 USD/mês (≈ 36.000 Kz) só de plataforma, mais 2% por venda, mais domínio, mais configuração — e em inglês, sem suporte local |
| **Página de Facebook apenas** | Gratuita, mas não aparece no Google, não tem stock, não tem carrinho, e some no feed |
| **Site feito por "sobrinho" a 80.000 Kz** | Barato no dia, caro depois: sem painel, sem stock, sem suporte — refaz-se dentro de um ano |

**Argumento comercial que funciona melhor:** com uma margem média de 40.000 Kz por venda, o site paga-se em **cerca de 15 vendas**. É um número que o dono consegue visualizar, e que transforma 850.000 Kz de "despesa" em "ponto de equilíbrio".

---

## 5. O que hoje baixa o valor (e o que o sobe)

**Ainda não incluído — usar como desconto justificado ou como upsell:**

| Lacuna | Efeito no preço | Valor de acrescento |
|---|---|---|
| Sem pagamento online (Multicaixa Express, transferência, referência) | −10 a 15% | 150.000 – 250.000 Kz |
| Fotografias e textos reais dos produtos (hoje são demonstração) | −5% | 60.000 – 120.000 Kz |
| Domínio `.ao` próprio ainda não registado | neutro | 25.000 – 40.000 Kz/ano |
| Sem facturação certificada AGT | neutro | orçamento separado |
| Sem versão em inglês | neutro | 80.000 – 150.000 Kz |
| Sem ligação a inventário físico / leitor de código de barras | neutro | 200.000 – 400.000 Kz |

**Já incluído e que sobe o valor:** painel de administração completo (muitos concorrentes cobram à parte), testes automáticos, SEO dinâmico, performance, responsividade verificada em três ecrãs, e a possibilidade de o dono gerir tudo sem depender do programador.

---

## 6. Como defender o número numa conversa

1. **Nunca dizer "é só um site".** Dizer: "é a loja, o stock, as encomendas e o painel de gestão — quatro coisas que normalmente se compram separadas".
2. **Comparar com o funcionário, não com outro programador.** O concorrente dele não é quem cobra menos; é o custo de continuar sem site.
3. **Mostrar o painel ao vivo.** É o momento em que o dono percebe que o valor está na autonomia, não no design.
4. **Separar implementação de mensalidade.** O primeiro valor é o trabalho feito; o segundo é o que o mantém vivo. Misturar os dois faz parecer que se está a cobrar para sempre pelo mesmo.
5. **Não descer abaixo de 600.000 Kz sem retirar âmbito.** Se ele não pode pagar, corte funcionalidades — não o preço. Baixar o preço sem cortar nada ensina ao cliente que o valor inicial era inventado.

---

## 7. Valores finais sugeridos (prontos a usar)

**Proposta a apresentar:**

- **Implementação:** 850.000 Kz — pagamento único, 40% na aprovação e 60% na entrega.
- **Mensalidade:** 45.000 Kz/mês — alojamento, domínio, cópias de segurança, actualizações de segurança, e até 2 horas de alterações por mês.
- **Domínio `.ao`:** 30.000 Kz/ano, à parte.
- **Extras opcionais:** pagamento online 200.000 Kz · sessão fotográfica de produtos 120.000 Kz · versão inglesa 100.000 Kz.

**Piso aceitável:** 600.000 Kz + 35.000 Kz/mês.
**Abaixo disto:** só com redução de âmbito (por exemplo, sem painel de administração — o que, na prática, retira metade do valor ao dono).

---

## 8. Nota honesta

O valor de mercado é uma coisa; o valor que **este** cliente paga é outra. Uma loja de informática em Cabinda tem capacidade de investimento limitada, e um site de 1.200.000 Kz pode simplesmente não caber no orçamento dele — mesmo valendo isso.

Nesse caso, a decisão correcta não é baixar o preço: é **vender por fases**. Primeira fase com catálogo, painel e contactos; segunda fase com encomenda online e pagamento. O cliente paga o que pode agora, e o valor total mantém-se.

---

### Fontes

- angoweb.ao — tabela de preços de criação de sites (https://angoweb.ao/criacao-de-sites-webdesign.php)
- dcsc.ao — simulador de orçamento, módulo base de dados + painel (https://dcsc.ao/servicos/websites)
- joelsoncapitao — estimativas de mercado para 2026 (https://joelsoncapitao.menu90.com/blog/)
- angolainsights.com — quanto custa um site em Angola (https://angolainsights.com/quanto-custa-um-site-em-angola/)
- justhosthere.com — planos mensais de loja vitrine (https://justhosthere.com/)
- webstart.am — desenvolvimento web em Angola, valores em USD (https://webstart.am/en/website-development-angola/)
- myfin.pt — câmbio USD/AOA, Novembro de 2026
