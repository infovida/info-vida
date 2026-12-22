# Recompensas — catálogo completo — 11/12/2026

Branch `feature/recompensas-reais`, sobre a integração local validada de
notificações e leituras. Escopo registrado no PRD-014 antes dos ajustes.
Ana autorizou implementação e PR; merge continua reservado à revisão da equipe.

## Comportamento entregue

Sete medalhas do PRD-003, com IDs/nome/critério comuns ao Perfil e Recompensas:
Primeiros Passos, Bem Hidratado, Pró-Vacinação, Em Chamas, Mestre do Quiz,
Explorador e Perfeccionista. Datas correspondem à primeira obtenção no histórico.
Sem bônus de XP, conquistas secretas, prêmio material ou afirmação de estado
clínico. A medalha de vacinação mede conhecimento, não vacinação efetiva.

Rodadas completas de categoria usam os IDs do catálogo educativo `literacy-v1`;
rodadas aleatórias/parciais não contam para Pró-Vacinação/Explorador. Sete dias
civis distintos consecutivos desbloqueiam Em Chamas; a medalha é preservada após
quebra da sequência atual. Perfil e Recompensas usam o mesmo selector e card
expansível, com requisito/progresso/data; sete cards na rota e três no resumo.
XP, nível e sequência continuam derivados do histórico real, sem novas gravações
ao abrir telas. Cinco abas, Perfil selecionado e retorno sem sexta aba.

## Leituras e compatibilidade

Documento de progresso v1 ganha campo **opcional** `articleReads`, com articleId,
categoryId, readAt ISO e readLocalDate civil. Leitura legada permanece em
readArticleIds sem inferir categoria/data; não conta para Bem Hidratado. Novas
marcações explícitas conferem notícia atual e preservam categoria/data histórica,
mesmo se o catálogo retirar a notícia depois. Apenas cinco notícias únicas de
nutrição com metadados válidos desbloqueiam a medalha; o catálogo inicial pode
ter menos de cinco e não é preenchido artificialmente.

Decode/encode validam metadados, IDs associados, datas, duplicatas e categoria.
Idempotência conserva a primeira categoria/data. Quiz concluído/limpeza preservam
metadados de leitura. Limpar quizzes remove medalhas de quiz e conserva leituras
e sua medalha; a confirmação e os textos da tela explicam essa distinção.
O campo adicional é preservado por todas as gravações desta versão; versões
antigas do app não conhecem o novo campo, sem promessa de suporte a downgrade.

## Validação

`npm run validate` aprovado: catálogo, **8 testes Python, 156 testes Jest/27
suítes**, lint sem avisos e TypeScript. Cobertura: 87,45% statements, 83,40%
branches, 87,32% functions, 91,14% lines. Dependências/lockfile preservados;
links locais reutilizam instalação da main, sem npm ci limpo nesta cópia.

Testes incluem todos os critérios, 0/499/500/501/2150 XP, primeiras datas,
ordenação, repetição, demo/futuro, categorias parciais/aleatórias, sequência
interrompida, leituras duplicadas, migração aditiva do v1, corrupção preservada,
limpeza seletiva, mesmos números no Perfil, navegação e remontagem com data real.
Uma execução inicial parou no lint por import duplicado; corrigido sem desativar
checks e validate completo reexecutado. Ajuste posterior de tipagem de fixture e
indentação não altera comportamento; TypeScript/teste direcionado reconferidos.

Maestro preparado para integração e Recompensas (30 XP e duas medalhas após
rodada completa de vacinação). **Não executado** localmente. Sem APK, teste
físico, comparação por screenshots, TalkBack ou fonte 200% nativa. Estrutura
visual segue tokens/componentes existentes; aceite final permanece pendente.
Central continua avisando resultados de Quiz; notificações de novas conquistas
não fazem parte deste catálogo de Recompensas e permanecem origem futura do PRD-015.

GitHub recusou a criação da árvore de integração com **HTTP 403** em duas
tentativas. Conta anafreiria possui push no repositório, mas as instalações
visíveis do conector não incluem a conta proprietária infovida. Nenhum PR ou
branch publicado; entrega local pronta para envio após regularizar a conexão.

`npm run doctor` foi reexecutado nesta continuação e falhou novamente antes dos
checks por `EAI_AGAIN registry.npmjs.org`. Não há aprovação local do Doctor;
o CI mantém a verificação Expo ativa, sem desativar checks.
