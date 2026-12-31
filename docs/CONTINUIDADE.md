> CI simplificado por autorização da equipe: qualidade e Doctor em jobs independentes;
> Android manual antes de mudanças nativas/navegação e distribuição. [Guia atual](CI.md).

> Revisão de 21/12/2026: Recompensas reaplicadas sobre a main atual, com correções e 157 testes aprovados.
> [Validação atual e limites](validation/PRD-014-revisao-2026-12-21.md).

> Continuação de 11/12/2026: Recompensas contém sete medalhas, detalhes e
> resumo no Perfil sobre a base integrada de notificações/leituras.
> [Resultados atuais](validation/PRD-014-recompensas-completo-validacao.md). O bloqueio de publicação de 11/12 está registrado como histórico.

> Integração de 11/12/2026: esta branch combina central interna e leituras reais.
> [Escopo, teste integrado e validação](validation/INTEGRACAO-NOTIFICACOES-LEITURAS-2026-12-11.md).
> As referências abaixo a branches independentes e contagens antigas são históricas.

# Guia de continuidade — InfoVida

Atualização de 31/12/2026: o [PRD-017](prd/parcialmente-implementados/PRD-017-preparacao-publicacao.md)
prepara a publicação Android. Gatilhos do SDK corrigidos, política acessível na
Entrada/Perfil, exportador HTML e bloqueio de produção com dados ausentes.
[Validação e limites](validation/PRD-017-publicacao-2026-12-31.md);
[passos para o responsável pela loja](PUBLICACAO-ANDROID.md).

Consulte o [fluxo e contexto da equipe](../fluxo.md) e o registro de ajustes de 06/12/2026.


Este é o ponto de partida para o próximo agente ou integrante da equipe antes de
implementar. Retrato da entrega dos PRDs 003–006 e do quiz demo 007–009, seguido
do alinhamento de patches do Expo. Consulte o código e o Git para mudanças posteriores;
os registros de validação descrevem execuções datadas, não o estado remoto em tempo real.

## 1. Leia antes de alterar

1. [README](../README.md): como rodar e o que já é utilizável.
2. [Índice de PRDs](prd/README.md): escolha o documento pelo pedido atual, leia o
   **Estado atual**, critérios de aceite e pendências. A pasta não significa que
   todos os fluxos do produto estão completos.
3. [CONTRIBUTING](../CONTRIBUTING.md): convenções de teste, rotas e contribuição.
4. [PRD-003 — sistema visual e contratos](prd/implementados/PRD-003-sistema-visual.md):
   cores, layout, acessibilidade e regras compartilhadas. Vários contratos são
   planejamento; conferir o código antes de assumir que o serviço existe.
5. PRD da tarefa e suas dependências; depois o registro correspondente em
   `docs/validation/`, a implementação atual e os testes dessa área.
6. Componente correspondente no Figma Make, se a exportação local estiver disponível.
   Use como referência visual e de fluxo; adapte ao nativo.

O [PRD-001](prd/implementados/PRD-001-consolidacao-infovida.md) registra o
levantamento histórico das bases/dependências; o
[PRD-002](prd/parcialmente-implementados/PRD-002-estabilizacao-base.md) explica a
estabilização. Leia-os ao trabalhar em arquitetura, CI ou dependências. Não tratar
conclusões antigas sobre PRs/checks como consulta atual ao GitHub.

## 2. Decisões e limites que precisam ser preservados

- Manter o projeto e o histórico Expo/React Native da equipe. O protótipo correto
  é **Figma Make**, não Prisma. Não substituir a base pelo projeto React/Vite web.
- App informativo. Notícias reais do PRD-016 usam catálogo público curado, snapshot/cache e leitura externa; sem API comercial ou promessa de tempo real. Fixtures antigas são somente regressão demo.
- Preservar cores, hierarquia, gradientes, cards e formatação do Figma Make,
  ajustando responsividade, safe area, navegação, teclado e acessibilidade nativos.
- Entrada como visitante já funciona. Não acrescentar autenticação obrigatória,
  backend, sincronização ou provedor de API como se estivessem aprovados.
- Quiz tem conteúdo demo sobre uso do app e leitura de informações. Não carregar
  as questões clínicas do rascunho como conteúdo revisado. Rodadas demo não geram
  XP, conquistas, sequência ou tentativas persistidas.
- Propostas de gamificação/persistência nos PRDs não são aprovações de produto nem
  serviços prontos. Histórico indisponível não pode virar estatística fictícia.
- Commit, push, PR, reviews/fechamento remoto, merge, build de distribuição e
  publicação exigem autorização no pedido/contexto atual. Trabalhar localmente
  e entregar uma alteração revisável não autoriza essas ações por si só.

## 3. Estado funcional e arquivos para continuar

| Área | O que existe | Onde começar | O que falta |
| --- | --- | --- | --- |
| Fundação | Tema, componentes e cinco abas | `src/theme/tokens.ts`, `src/components/`, `src/navigation/`, `app/_layout.tsx`, `app/(tabs)/_layout.tsx` | Revisão visual/TalkBack/fonte ampliada em aparelho; adapters de serviços |
| Entrada | Marca, acesso como visitante e identificação opcional de perfil local no celular | `src/features/onboarding/WelcomeScreen.tsx`, `src/features/profile/ProfileEditorModal.tsx`, `app/index.tsx` | Revisão visual/acessibilidade; contas remotas fora do escopo |
| Notícias | 12 referências reais, filtros, detalhe, navegador da fonte, JSON remoto e cache | `src/features/news/NewsProvider.tsx`, `RealNewsScreen.tsx`, `RealArticleScreen.tsx`, `src/services/news/`, `content/news/` | Revisão editorial humana, Android/TalkBack/fontScale e Maestro; XP de notícias fora do escopo |
| Quiz | Seis categorias, 18 perguntas educativas de literacia (`literacy-v1`), sorteio até cinco, resposta única, explicação, resultado com XP, gravação idempotente local e isolamento do catálogo demo (`demo-v1`) | `src/features/quiz/`, `src/domain/quiz.ts`, `src/domain/quizSession.ts`, `app/quiz/` | Catálogo clínico de saúde revisado por humanos e integração com conquistas |
| Lembretes | CRUD completo, formulário modal, contadores, marcação/desfazer do dia, persistência local (`AsyncStorage`) e agendamento local (30 min antes e na hora) | `src/features/reminders/`, `src/domain/reminders.ts`, `app/(tabs)/reminders.tsx`, `app/reminders/editor.tsx`, PRDs 010/011 | Comprovação de alarmes em background em build nativa/aparelho Android, Maestro e revisão visual/TalkBack |
| Emergência | Contatos/discador, erro junto ao contato e tópicos com conteúdo pendente protegido | `src/features/emergency/`, `src/services/emergencyDialer.ts`, PRD-012 | Aprovação de alertas/procedimentos, validação nativa e visual |
| Perfil/recompensas | Perfil local sem senha (`AsyncStorage`), alternância visitante/perfil, nível/XP, métricas e histórico de Quiz, sequência civil e `Sobre o InfoVida` | `src/features/profile/`, `src/domain/profile.ts`, `src/domain/activity.ts`, `app/(tabs)/profile.tsx`, PRDs 013/014 | Aceite nativo das sete conquistas/Recompensas (`PRD-014`), temas favoritos e validação Android |
| Notificações | Central interna de atividades reais do Quiz, sino e recibos persistidos | `src/features/notifications/`, PRD-015 | Aceite visual/nativo e futuras origens |

As rotas devem continuar pequenas. `FoundationScreen` atende somente as áreas
provisórias; substituir cada entrada pelo fluxo próprio ao implementá-lo, sem
reescrever as áreas que já funcionam. `useAsyncResource` compartilha carregamento,
erro e repetição; há adapters concretos para notícias e lembretes (AsyncStorage), além de
agendamento local por `expo-notifications`. Progresso do Quiz, IDs de notícias lidas e recibos da central interna têm adapters AsyncStorage concretos.

### Cuidados técnicos já encontrados

- Reutilizar `GradientSurface` e o recorte nos cantos arredondados. A camada
  interna de contraste já causou um quadrado em volta do chip selecionado;
  preservar `overflow: hidden` e a correção ao criar novos gradientes.
- `QuizSessionProvider` mantém até 20 sessões **em memória**; reinício perde dados.
  Tentativas concluídas reais são persistidas no repositório de progresso; sessões em andamento continuam em memória.
- Sessões congelam perguntas/versão; IDs e reducer impedem respostas/avanços
  duplicados. Preservar confirmação para X, Voltar e troca de abas.
- Conferir a API instalada do Expo Router antes de alterar a proteção de saída.
  A versão usada oferece `usePreventRemove` com `repeat` e função retornada de
  desativação. Não substituir por snippets de versões antigas sem verificar.
- A barra compartilhada fica em `src/navigation/AppTabBar.tsx`; evitar duplicá-la
  ao abrir telas do Stack e preservar retorno à aba sem deixar rodadas abandonadas.
- Ícones são PNGs locais com SVG fonte e licença em `assets/icons/`; scripts Python
  de rasterização são opcionais, não fazem parte do install/runtime.

## 4. Como escolher a próxima implementação

O pedido atual do usuário define a tarefa. Não implementar todos os PRDs em lote
nem presumir que o próximo número está automaticamente autorizado.

A área de **Lembretes** ([PRD-010](prd/parcialmente-implementados/PRD-010-lembretes.md) e
[PRD-011](prd/parcialmente-implementados/PRD-011-lembrete-formulario.md)) já possui lista,
formulário modal, repositório local versionado (`AsyncStorage`) e serviço de agendamento local
(`expo-notifications`, 30 min antes e na hora). Para evoluir ou validar em aparelho, consulte
`src/domain/reminders.ts`, `src/features/reminders/` e `docs/validation/PRD-010-011-validacao.md`.

Preservar cadastro/edição/ações locais com persistência versionada e erros
recuperáveis. O storage implementado é AsyncStorage, sem criptografia. Não apagar dados inválidos nem tratar falha de leitura como vazio.
Reutilizar o domínio para dias civis, recorrência, marcação/desfazer e serialização;
manter alterações concorrentes consistentes e bloquear salvamento duplicado.

Notificações podem ser incremento separado, explicitamente documentado. Se
ficarem pendentes, a tela não deve prometer avisos com app fechado. Permissão
negada não bloqueia cadastro. Agendamento real precisa de build/aparelho e
comprovação própria; abrir o app no Expo Go não comprova entrega em background.
Não sugerir medicamentos/doses nem copiar recomendações sobre dose esquecida.

Para retomar outra área:

- **Quiz real:** PRDs 007, 008 e 009, `quizSession.ts`, provider/repositório e testes
  `quiz-catalogue-session`/`quiz-flow`. Planejar persistência idempotente e conteúdo
  revisado; não gravar retroativamente as sessões demo como tentativas reais.
- **Notícias reais:** PRD-016, `NewsProvider`, `src/services/news/`, `content/news/`
  e `tests/news-*`. Preservar cache, leitura externa e revisão editorial; os
  PRDs 005/006 e repositórios demo documentam a entrega histórica.
- **Emergência:** PRD-012 e componente original; orientações exigem revisão editorial.
- **Perfil/recompensas:** PRDs 013/014, regras de atividade e histórico comum ao quiz;
  sem números fixos do protótipo nem XP inventado.
- **Notificações:** PRD-015 e contratos; separar central interna de entrega pelo SO.

## 5. Referência visual local e arquivos compartilhados

Quando presente, a exportação completa está em `../InfoVida_FigmaMake/`, pasta
irmã da raiz Git. Originais em `src/app/components/`: `Splash.tsx`, `Home.tsx`,
`ArticleDetail.tsx`, `Quiz.tsx`, `Reminders.tsx`, `Emergency.tsx`, `Profile.tsx`,
`Rewards.tsx` e `Notifications.tsx`. Estilos em `src/styles/`.

Essa pasta fica só no computador de origem; não é parte do clone nem dependência
de build. Se não existir, começar pelos PRDs, tokens e componentes já portados;
solicitar referência adicional somente quando for necessária à tarefa visual.
Não recriar o protótipo nem puxar dependências web para contornar sua ausência.

O repositório compartilha assets usados pelo app, licenças/atribuições e os
rascunhos extraídos em [docs/reference/figma-make](reference/figma-make/README.md).
Esses JSONs não são fonte editorial aprovada nem são carregados pelo runtime.
Manter a distinção entre referência de migração e conteúdo exibido ao público.

## 6. Dependências, validação e CI

Antes de mudar arquivos, conferir `git status --short`, branch e alterações
existentes. Este clone já foi publicado para o PR #8; não presumir que o PR ainda
está aberto, aprovado ou com checks verdes. Se isso importar à tarefa, consultar
GitHub no head atual e registrar o SHA e a execução analisados.

A falha inicial do PR #8 foi em Expo Doctor, não nos testes: três patches abaixo
dos esperados. O commit local `de9ab62` alinha `expo ~58.0.20`,
`expo-dev-client ~58.0.16` e `expo-router ~58.0.27`, com lockfile atualizado.
Ver [diagnóstico histórico](validation/PR-008-ci-diagnostico.md).
Isso prova a alteração no Git, não o resultado de um novo CI; verificar novamente.
A consulta posterior do head `9d449323` confirmou CI aprovado e APK compilado;
o E2E falhou na criação do AVD antes do Maestro. O ajuste de ferramentas/perfil
e seus limites estão no [registro do emulador](validation/PR-008-e2e-emulador.md).
Não rebaixar versões, excluir pacotes do Doctor nem pular checks para dar verde.
Majors de ESLint/TypeScript exigem migração própria; React/react-dom precisam
ser avaliados em conjunto com Expo/RN. Mudar `package.json` e lockfile juntos.

Com Node compatível com `package.json` (ver `.nvmrc` para referência da equipe),
instalar via `npm ci`. A demonstração não precisa de `.env`, API ou conta Expo.
Depois de mudanças funcionais, rodar os testes apropriados e a validação exigida:

```bash
npm run doctor
npm run validate
```

`validate` = validação do catálogo de notícias + lint + TypeScript + Jest/cobertura; **não inclui Doctor**. Doctor pode
precisar de rede para consultar compatibilidade. Cobertura global mínima de 70%.
Testes em `tests/`, nunca em `app/`; Router real em `tests/helpers/appRoutes.tsx`.
Regras puras usam Jest, telas/interações usam RNTL, jornadas nativas usam Maestro.

Para alterações que afetem empacotamento, exportar sem gerar arquivos no Git:

```bash
CI=1 EXPO_OFFLINE=1 npx expo export --platform android --platform web --output-dir /tmp/infovida-validacao-bundles --max-workers 2
```

Essa exportação comprova bundles, não APK, EAS ou comportamento Android.
`.maestro/smoke.yaml` precisa de app instalado com o ID configurado; não basta
rodar Expo Go. `.github/workflows/ci.yml` inclui Doctor; `e2e-android.yml` compila
e roda emulador/Maestro; `build.yml` solicita EAS manualmente. Não disparar builds
remotos/publicações sem autorização. Os identificadores ainda são `com.example.infovida`.

Última evidência documentada do escopo demo: 58 testes e bundles Android/web
aprovados. Isso é uma referência datada, não um número obrigatório de testes nem
comprovação das dependências de qualquer execução futura. Revisão visual,
TalkBack, fonte 200% e E2E em aparelho/build continuam sujeitos a validação.

## 7. Documentação ao concluir um incremento

- Atualizar **Estado atual** e pendências do PRD; movê-lo entre as três pastas
  somente quando o escopo entregue justificar a classificação.
- Atualizar [índice](prd/README.md), README e este guia quando mudar a arquitetura,
  execução ou situação funcional relevante. Corrigir links após mover arquivos.
- Registrar comandos/resultados e limites em `docs/validation/`, distinguindo
  testes locais, Doctor, bundles, build nativa, teste manual e CI remoto.
- Preservar registros antigos como históricos; adicionar o resultado novo com
  referência ao commit/execução. Não sobrescrever uma falha antiga como se não existisse.
- Informar claramente o que ficou fora do incremento. Uma tela com dados fictícios,
  um contrato TypeScript ou uma aba navegável não concluem persistência/integração.
- Entregar resumo revisável; só criar commit/push/PR quando autorizado.

## 8. Planejamento de notícias reais — 26/11/2026

A prioridade indicada por Ana é evoluir notícias para fluxo real, com entrega em 15/12/2026 e PRD antes da implementação. O [PRD-016](prd/parcialmente-implementados/PRD-016-noticias-reais-curadoria.md) propõe catálogo JSON remoto com curadoria, cache/snapshot reais e leitura integral no site da fonte. RSS foi pesquisado como auxílio/evolução, sem automação obrigatória para a entrega. O app permanece demo; hospedagem, catálogo real e integração não foram implementados ou publicados. Consulte [evidências e limites da pesquisa](validation/PRD-016-pesquisa-planejamento.md).

Implementação iniciada na branch `feature/noticias-reais`: `src/domain/news.ts` e `src/services/news/` definem contrato real, validação, transporte e store injetável; `tests/news-real.test.ts` cobre os comportamentos. A UI continua demo; o store não está ligado à produção e exige snapshot revisado, storage e endpoint. Não apontar as telas para esses serviços sem concluir catálogo, provider, leitura externa e testes de integração.

Validação do incremento 1: lint/TypeScript/86 testes passaram. Doctor executado com rede: 19/20, com nove pacotes da base abaixo da compatibilidade consultada em 26/11/2026; não foi alterado package.json/lockfile. Conferir [registro](validation/PRD-016-incremento-1.md) antes de afirmar que Doctor está verde.

## 9. Notícias reais — incremento 2, 26/11/2026

O fluxo real está ligado nas rotas existentes por `NewsProvider` no layout raiz. Feed e detalhe compartilham um store; dados demo continuam somente por injeção explícita nos testes históricos. O transporte padrão é GitHub Raw na branch remota `news-catalogue`, com JSON r1 publicado no commit `3afaa91`. O conector GitHub recusou criação por 403; o acesso Git/SSH existente publicou exclusivamente o catálogo em branch isolada, sem mudar main ou publicar o app.

Atualizar conteúdo: consultar `content/news/README.md`, editar JSON e registro editorial, elevar revisão, executar `npm run news:validate`/`npm run validate`, revisar e publicar apenas o JSON. A UI não chama RSS, não copia textos integrais/fotos nem cria eventos de leitura. Descrições iniciais são referências neutras; revisão humana está pendente e não deve ser marcada como concluída pelo agente.

O cache inválido é mantido na carga automática. Em atualização manual com rede válida, é reparado somente depois de salvar os bytes antigos em chave `.invalid.<timestamp>`. Falha no backup mantém aviso e uso em memória. Nunca limpar dados de lembretes para recuperar notícias.

Dependências foram alinhadas pelo `expo install --check` e `--fix` dentro do SDK 58, atualizando package.json/lockfile juntos. Doctor passou 20/20; validate passou com 92 testes/16 suítes e cobertura acima de 70%. Capturas/jornada web e bundles Android/web passaram; não são APK nem Android físico. ADB não listou dispositivos e Maestro não está instalado. Consulte o [registro completo](validation/PRD-016-incremento-2.md).

## 10. Coleta diária — 30/11/2026

Ana solicitou rotina uma vez por dia e implementação do que não depende de revisão humana. `scripts/news/collect.py` descobre metadados RSS/RDF/Atom e gera relatório de candidatas; `.github/workflows/news-daily.yml` prepara execução às 06h17 de Brasília, com artefato de revisão e permissão somente de leitura. Não confundir descoberta com publicação: catálogo/registro editorial e app continuam separados. Não houve ativação remota. RSS geral do Ministério retornou pastas; foram comprovados feeds mensais do mês atual/anterior, com janela limitada, sem garantia de todas as matérias/correções.

Python 3.12+ é ferramenta de desenvolvimento/CI, sem dependência Python no app. `npm run news:test-importer` está em validate e CI. Dependências Expo foram alinhadas novamente dentro do SDK 58 (package.json/lockfile juntos). Evidências deste incremento e limitações: [coleta diária](validation/PRD-016-coleta-diaria.md). Ana fará validação em Android pelo [roteiro](validation/PRD-016-android-checklist.md). Revisão humana e publicação continuam pendentes.

## 11. Entrega ao GitHub — 01/12/2026

Ana autorizou commit e envio da branch `feature/noticias-reais`, com descrição detalhada em [entrega de notícias](validation/PRD-016-entrega-github.md). Validate (92 testes Jest + oito testes do coletor) e Doctor 20/20 passaram novamente. Usuária relatou abertura pelo QR code e avaliação inicial positiva; aceite editorial e roteiro Android completo continuam pendentes. Enviar a branch não ativa o cron diário: o workflow ainda precisa chegar à branch padrão pelo processo de revisão/merge autorizado.

## Resolução do conflito de Actions — 01/12/2026

Main 470bff0 já integra notícias, checkout v7 e upload-artifact v7. A própria PR #1 recebe a resolução com setup-node v7, preservando essas atualizações, conforme orientação de Ana. Validate (92 testes Jest e oito Python), Doctor 20/20 e comparação dos quatro workflows passaram; E2E/APK não executados localmente. [Evidências e limites](validation/PR-001-conflito-2026-12-01.md).

## 12. Revisão do Dependabot — 01/12/2026

Ana solicitou avaliação segundo o estado atual. A [revisão das oito PRs](validation/DEPENDABOT-2026-12-01-revisao.md) distingue incompatibilidades de SDK (12/9), redundâncias depois da integração de notícias (13/14/15) e manutenção útil de Actions (1/2/3). A nova coleta diária também precisa acompanhar checkout/upload ao atualizar Actions. Relatório consultivo: sem fechamento, review remoto, merge ou mudança de configuração. Não reutilizar a lista antiga de sete PRs do PRD-001 como estado atual; os heads/checks estão nas evidências datadas do relatório.

## 13. Atualização das PRs de Actions — 01/12/2026

Com autorização posterior de Ana, PRs 1/2/3 receberam a base de notícias e os ajustes de Actions, incluindo checkout/upload no workflow diário. Pushes foram feitos em clone isolado sem force push ou merge na main. Operações de fechamento/comentário retornaram 403 no conector; Ana pediu lista para encaminhar ao responsável. Naquela consulta, foi recomendado fechar 12/9 e aguardar a integração de notícias para encerrar 13/14/15; a integração já ocorreu pela PR #16. O estado atual desses fechamentos não foi consultado. [Execução e novos checks](validation/DEPENDABOT-2026-12-01-execucao.md). O CI das PRs 2/3 passou na primeira consulta após envio; os E2Es e CI da 1 ainda estavam executando. Conferir resultados finais antes de qualquer merge.

## Alinhamento da main — 01/12/2026

Main local atualizada de `470bff0` para `f0c9b51` por fast-forward, com alterações locais anteriores preservadas. Notícias, lembretes, coleta diária e Actions checkout/setup-node/upload-artifact v7 já estão integrados. As seções anteriores são evidências históricas: envio do workflow à branch padrão deixou de ser pendência; execução efetiva do cron ainda não foi comprovada. Validate passou (92 Jest + oito Python), Doctor com rede passou 20/20. Resumos de persistência, notícias e notificações foram alinhados ao código. [Resultados e limites](validation/MAIN-2026-12-01-alinhamento.md).

## Revisão documental — 04/12/2026

Notícias e Actions já integradas; registros Dependabot identificados como históricos. Validate passou (92 Jest + oito Python). Doctor atual: 19/20, com três patches Expo pendentes na base; o resultado 20/20 de 01/12 é histórico. Nenhuma dependência ou check alterado. [Escopo, resultados e limites](validation/DOCS-2026-12-04-alinhamento.md).

## 14. Perfil local e pontuação de Quiz — 04/12/2026

Implementada a área de Perfil ([PRD-013](prd/parcialmente-implementados/PRD-013-perfil.md)) com foco em armazenamento exclusivamente local (`AsyncStorage`, não criptografado) e identificação simples sem senha, e-mail ou servidor (`infovida.profile.v1`), tanto na tela de Entrada (`WelcomeScreen`) quanto na aba Perfil (`ProfileScreen`). É possível criar/editar nome e avatar, alternar para o modo visitante sem apagar os dados do aparelho e voltar ao perfil salvo com um toque.

Para permitir pontuação real no celular sem publicar perguntas clínicas não revisadas nem converter sessões demo (`isDemo: true`) em XP, foi criado o catálogo educativo não-clínico de literacia em saúde `src/features/quiz/data/literacyQuiz.ts` (`literacy-v1`, `isDemo: false`), conectado de forma idempotente a `infovida.progress.v1`. O catálogo `demoQuizRepository` permanece preservado e isolado nos testes de regressão. Conquistas e a tela separada de Recompensas (`PRD-014`) ficaram fora deste incremento por definição de escopo. Veja [evidências e limites](validation/PRD-013-perfil-validacao.md).


## Revisão do PR #21 — Emergência, 06/12/2026

Main `8378a94` incorporada à branch; índice completo e estado do Perfil preservados.
Conteúdo clínico não revisado sai do runtime para rascunho editorial; contatos
conferidos por fonte continuam acessíveis. Metadados `sourceCheckedAt` comprovam
conferência técnica, sem fingir aprovação humana. Ver [revisão e limites](validation/PR-021-revisao.md).


## Central interna — 06/12/2026

Branch local `feature/central-notificacoes`, independente da branch de leituras.
PRD-015 preparado antes do código; sino e central com resultados reais de Quiz,
leitura individual/em lote e recibos AsyncStorage implementados.
Validate aprovado: 131 Jest + oito Python; Doctor 20/20. Maestro e aceite
visual/nativo não executados neste incremento.
[Resultados e limites](validation/PRD-015-central-validacao.md).

## Leituras de notícias — 06/12/2026

Regra de Ana: criar sempre branch separada para implementação, a partir da main
atualizada. Esta entrega está em `feature/leitura-noticias`, base `a2c2535`.
`ArticleReadAction` registra somente notícias reais após ação explícita; o Perfil
mostra o total salvo. Abrir notícia/fonte não registra leitura; não há XP.
`LocalProgressRepository.load()` lê tentativas e IDs de leitura juntos, preservando
o schema v1. Leituras sobrevivem à limpeza de quizzes e não são geradas por demos.
Ver [contrato, testes e limites](validation/PRD-013-016-leituras.md).
