# Auditoria e implementação: HF ELETRÓNICO

## Âmbito

Trabalho realizado no projecto existente, sem substituir a aplicação. A loja em preparação não foi publicada na Vercel. A migração de permissões RPC descrita abaixo foi aplicada na base Supabase existente.

## Arquitectura encontrada

- Next.js 15, React 19, TypeScript e Tailwind CSS.
- Supabase PostgreSQL, Auth e Storage. Existem 35 tabelas públicas com RLS activada.
- Catálogo, produtos, stock, promoções, carrinho, checkout, encomendas, avaliações, CMS e administração já possuem código e tabelas próprios. Devem ser melhorados em vez de duplicados.
- As rotas administrativas usam autenticação e verificações de permissões no servidor, mas essas verificações não eram suficientes para proteger funções PostgreSQL executáveis directamente pelo cliente.
- A operação de criação de encomenda existente usa uma função transaccional e guarda preços dos itens; isto não prova, por si só, idempotência, segurança completa ou correcção em todos os cenários concorrentes.

## Constatações relevantes

1. Quatro funções privilegiadas de stock, estados de encomenda, encomendas e cupões estavam executáveis pelos papéis anónimo e autenticado. Corrigido na base existente: apenas o service role executa essas quatro funções. A aplicação usa o service role nas respectivas rotas. Verificado por consulta às permissões e tentativa anónima à função de stock, que foi recusada.
2. O projecto contém 12 produtos marcados como demonstração, 2 encomendas de demonstração em 3 e 2 clientes de demonstração em 3. A versão em preparação exclui produtos marcados como demonstração do catálogo público e das pesquisas de produtos; não os apaga. Por isso a loja fica sem produtos públicos até o administrador cadastrar produtos reais. Os relatórios passam a excluir encomendas demo por defeito. Estes filtros de interface e API ainda não estão publicados.
3. O endpoint CMS combinava autorizações de recursos distintos. As respostas e operações por tipo passam a exigir a permissão específica na versão em preparação.
4. A consulta de encomendas aceitava parte do telefone. A versão em preparação exige o número completo normalizado ou o e-mail exacto. Continua necessário um mecanismo robusto de verificação e limitação de tentativas para utilização comercial.
5. A API aceitava SVG e confiava no MIME enviado. A versão em preparação só aceita PNG, JPEG e WebP com verificação inicial das assinaturas. Isto não substitui descodificação segura, reprocessamento nem análise de ficheiros.
6. A eliminação de categoria passa a verificar produtos e subcategorias antes de eliminar. A verificação na aplicação ainda necessita de protecção transaccional no banco para impedir corridas concorrentes.
7. A actualização de imagens dos banners no CMS esperava uma propriedade diferente da devolvida pelo serviço de upload. A versão em preparação corrige essa incompatibilidade.
8. O menu móvel inferior tem Início, Categorias, Loja, Promoções e Conta; o carrinho e os favoritos mantêm acesso no cabeçalho.
9. A contagem de alertas no dashboard lia listas de resultados apesar de pedir apenas contagens. Corrigido na versão em preparação.

## Testes efectuados

- TypeScript: `npx tsc --noEmit`, concluído após as alterações.
- Testes de navegador locais: abertura da página inicial em 390, 800 e 1440 píxeis sem transbordo horizontal; barra inferior visível e fixa em smartphone e tablet, oculta no desktop; ligação de promoções verificada.
- Testes HTTP locais: endpoints de produtos, CMS e dashboard administrativos recusam pedidos sem sessão com HTTP 401.
- Catálogo local devolveu 0 produtos públicos e 0 produtos demo, coerente com os dados actualmente marcados.
- Supabase: a tentativa anónima de chamar a operação de inventário foi recusada; consulta de privilégios confirmou que os quatro procedimentos sensíveis não são executáveis por anon nem authenticated e permanecem executáveis pelo service role.

## Não concluído e bloqueios antes de operação comercial

- Não foram executados testes de ponta a ponta que criam, alteram ou eliminam produtos, categorias e encomendas. A base ligada é a base existente e contém dados que não devem ser alterados ou eliminados por uma suite de testes destrutivos. É necessário um ambiente de homologação isolado com dados e credenciais de teste.
- O checkout ainda não tem protecção comprovada contra repetição após timeout ou falha de rede. Deve ser adicionada idempotência transaccional e testada sob concorrência antes de receber encomendas reais.
- A validação e transformação de imagens, limites de requisições, mitigação de abuso, regras e testes completos de controlo de acesso, pagamentos reais e confirmação por prestador, promoções agendadas, concorrência e recuperação de operações ainda precisam de auditoria e testes. Métodos como Multicaixa devem ser tratados como registo manual, salvo integração real com prestador.
- Gestão de banners, subcategorias, imagens, pesquisa, paginação e gestão comercial precisam de verificação funcional completa contra os critérios do pedido. Existência de código não significa que cada requisito esteja concluído.
- A aplicação em preparação continua dependente de publicação por um processo que inclua os ficheiros completos e variáveis de ambiente existentes. Não foi criado novo projecto nem substituída a produção.
- A imagem TechNest mencionada no pedido não foi fornecida nesta mensagem; a referência visual disponível na conversa anterior foi a loja Neptec.

Não considerar a plataforma pronta para operações comerciais reais até concluir estes pontos e os testes de aceitação num ambiente isolado.
