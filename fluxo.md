> Continuação de 11/12/2026: Recompensas contém sete medalhas, detalhes e
> resumo no Perfil sobre a base integrada de notificações/leituras.
> [Resultados atuais](docs/validation/PRD-014-recompensas-completo-validacao.md). Publicação bloqueada por GitHub HTTP 403.

> Integração de 11/12/2026: esta branch combina central interna e leituras reais.
> [Escopo, teste integrado e validação](docs/validation/INTEGRACAO-NOTIFICACOES-LEITURAS-2026-12-11.md).
> As referências abaixo a branches independentes e contagens antigas são históricas.

# Fluxo e contexto de continuidade — InfoVida

> Novo incremento local: `feature/leitura-noticias`, a partir da main com Emergência
> integrada. Notícias reais podem ser marcadas como lidas, com total local no Perfil
> e sem XP. Criar sempre branch separada para implementação, conforme Ana.
> Veja [validação](docs/validation/PRD-013-016-leituras.md).


> Revisão do PR #21: Emergência parcialmente implementada nesta branch, com main
> incorporada e conteúdo clínico pendente protegido. Veja [validação](docs/validation/PR-021-revisao.md).
> Os retratos anteriores abaixo preservam o contexto histórico.


> Atualização posterior: as correções solicitadas estão nesta branch do PR #17.
> Consulte [ajustes dos PRs](docs/validation/PRS-2026-12-06-ajustes.md).
> As tabelas de revisão abaixo preservam o retrato anterior às correções.

Retrato de 06/12/2026. Repositório: https://github.com/infovida/info-vida.
Base inspecionada: `main` / `origin/main` em
`fcbad74966a32999dd377a9a4553dbf27f90d3dd`. Estados remotos abaixo são datados;
consultar novamente antes de decidir uma integração.

## Pedido e objetivo da equipe

Ana informou que a equipe tem até o final de **2026** para desenvolver o InfoVida
e quer o aplicativo real o mais parecido possível com o protótipo exportado do
Figma Make. O prazo geral atual é 31/12/2026; a referência anterior a 15/12 em
documentos de notícias é um marco daquele escopo, não o novo prazo geral.

Nesta tarefa foram solicitados revisão dos PRs abertos, atualização da main
local, levantamento do estado da implementação e este arquivo de passagem de
contexto. Não foi solicitada implementação de todas as funcionalidades restantes.
Não houve commit, push, review publicado, fechamento ou merge remoto nesta revisão.

`git fetch origin` e `git merge --ff-only origin/main` confirmaram que a main
local já estava atualizada: `Already up to date.` O estado inicial estava limpo.
Atualizar o clone não integra automaticamente as funcionalidades de PRs abertos.

## Leitura obrigatória para continuar

1. [README](README.md), [continuidade](docs/CONTINUIDADE.md) e
   [índice dos PRDs](docs/prd/README.md), nessa ordem.
2. [CONTRIBUTING](CONTRIBUTING.md) e
   [PRD-003](docs/prd/implementados/PRD-003-sistema-visual.md).
3. PRD da área, registros em `docs/validation/`, código atual e testes.
4. Este retrato e o [registro da revisão](docs/validation/REVISAO-2026-12-06.md).
5. Componente correspondente da exportação local, quando disponível.

As seções antigas de continuidade e os registros de validação preservam história.
Declarações sobre UI demo, número de testes ou cron pendente precisam ser lidas
com sua data. Código da main, código de branch e planejamento são estados distintos.

## As duas pastas e a arquitetura

- `InfoVida/`: raiz Git do app da equipe, Expo SDK 58, React Native, TypeScript e
  Expo Router. É a base a preservar.
- `../InfoVida_FigmaMake/`: protótipo local React/Vite, com HTML, CSS/Tailwind,
  React Router e componentes web. Confirmado presente nesta máquina. É referência
  de aparência e interação, não um segundo app a implantar no lugar do nativo.
- `docs/reference/figma-make/`: rascunhos extraídos e atribuições compartilhados.
  Os JSONs de artigos/perguntas não são conteúdo editorial aprovado.

Não mover a exportação inteira para este Git nem depender dela em runtime.
Não importar Radix/shadcn, DOM ou localStorage para o aplicativo nativo.

| Pasta do app | Responsabilidade |
| --- | --- |
| `app/` | Rotas e layouts pequenos |
| `src/features/` | Apresentação e fluxos de cada área |
| `src/components/` | Componentes compartilhados e calendário |
| `src/theme/tokens.ts` | Cores, tipografia, espaçamentos, raios e largura |
| `src/navigation/` | Barra única de cinco abas |
| `src/domain/` | Regras puras de datas, quiz, lembretes e atividade |
| `src/services/` | Contratos e adapters concretos de notícias |
| `tests/`, `.maestro/` | Testes automatizados e jornadas Android |
| `content/news/`, `scripts/news/` | Catálogo editorial e descoberta para revisão |

## Fluxo atual da main

Entrada (`app/index.tsx`) → Começar → Início. As cinco abas são Início, Quiz,
Lembretes, Emergência e Perfil. Artigos e editor de lembretes usam Stack;
sessão/resultado do quiz usam o shell compartilhado de navegação.

| Área | O que funciona na main | Distância até o produto/protótipo |
| --- | --- | --- |
| Entrada | Marca, logos e acesso como visitante | Revisão visual em aparelho; perfil opcional só no PR #17 |
| Início/notícias | 12 referências reais, filtros, detalhe, abertura na fonte, atualização e cache local | Revisão editorial humana e validação nativa; não reproduz corpo/fotos das fontes como os cards fictícios do protótipo |
| Quiz | 6 categorias, 18 perguntas demo, aleatório até 5, explicação, resultado e proteção de saída | Sem XP/histórico persistente na main; conteúdo clínico não revisado não pode ser ativado |
| Lembretes | CRUD, formulário, recorrência, marcação/desfazer do dia, contadores, AsyncStorage e agendamento local | Comprovar alertas com app fechado em build/aparelho, revisar teclado, TalkBack e visual |
| Emergência | Aba provisória | Contatos/discador, alertas e accordions ainda fora da main |
| Perfil | Aba provisória de visitante | Identidade, métricas e Sobre propostos no PR #17 |
| Recompensas | PRD e regras propostas | Sem tela, catálogo de conquistas ou integração |
| Central de notificações | Painel modal, sino e resultados reais de Quiz | Leitura local individual/em lote; aceite Android pendente |

Notificações locais de lembretes **já existem**; a central de notificações interna
do PRD-015 é outro recurso. Interfaces TypeScript de progresso não significam
persistência implementada na main. Não mostrar números fixos como atividade real.

Notícias usam snapshot embarcado, JSON remoto na branch `news-catalogue` e cache
próprio. A coleta RSS gera candidatas para revisão, não publica automaticamente.
O workflow `news-daily.yml` está ativo e houve execução `schedule` bem-sucedida
em 05/12/2026: [run 47551584811](https://github.com/infovida/info-vida/actions/runs/47551584811).
Isso comprova aquela execução, não frequência perfeita, horário exato ou revisão
humana do conteúdo. A revisão das 12 referências permanece pendente.

## Comparação estrutural com o Figma Make

A comparação desta tarefa foi de código, estrutura, tokens e fluxos. **Não houve
comparação por screenshots nem aceite visual em aparelho.** Não há percentual
de fidelidade comprovado.

Originais em `../InfoVida_FigmaMake/src/app/components/`; estilos em
`../InfoVida_FigmaMake/src/styles/theme.css`.

| Referência | Preservar ao portar/evoluir | Situação e adaptações necessárias |
| --- | --- | --- |
| `Splash.tsx` | Marca central, fundo gradiente, slogan e logos institucionais | `WelcomeScreen` já segue a identidade; PR #17 acrescenta identificação local |
| `Home.tsx`, `ArticleDetail.tsx` | Cabeçalho, chamada do Quiz, filtros, cards, hierarquia e retorno | Feed real adapta dados/créditos e leitura externa; não copiar artigos fictícios |
| `Quiz.tsx`, `StreakCalendar.tsx` | Categorias coloridas, CTA aleatório, pergunta, explicação e resultado | Main entrega demo; sequência 7 e XP do protótipo não são dados do usuário |
| `Reminders.tsx` | Cabeçalho azul, contadores, cards, ações e formulário | Fluxo nativo já implementado; medir diferenças de espaçamento/teclado e alertas no Android |
| `Emergency.tsx` | Cabeçalho vermelho, contatos, alertas e accordions | Falta integrar implementação revisada; não copiar instruções clínicas sem revisão |
| `Profile.tsx` | Avatar, header, cards de atividade, conquistas, temas e Sobre | Main provisória; PR #17 cobre parte e troca favoritos/conquistas por métricas do Quiz |
| `Rewards.tsx` | Nível, barra, sequência e medalhas | Falta tela; nível 11 e 2150 XP do protótipo são inconsistentes com regra de 500 XP/nível |
| `Notifications.tsx` | Painel, contagem, lista e marcar lidas | Componente web contém avisos fixos; falta ligação com eventos reais e persistência |
| `BottomNav.tsx` | Cinco abas, seleção azul e Emergência vermelha | `AppTabBar` centraliza adaptação nativa; não criar sexta aba para recompensas |

Paleta conferida: fundo `#F4F9FF`, primária `#1565C0`, secundária `#42A5F5`,
acento `#26C6DA`, cards brancos e perigo vermelho. Os tokens nativos preservam
essas referências, com ajustes de contraste. Cards raio 24, largura máxima 672
e hierarquia de títulos já estão representados. Não há fonte personalizada
comprovada no protótipo: manter fonte do sistema até decisão específica.

Para validar fidelidade, capturar a mesma tela/estado no protótipo e no Android,
comparar ordem das seções, cores, dimensões, margens, ícones e ações. Testar largura
estreita, fonte 100%/200%, safe area, teclado e TalkBack. Aproximação visual não
justifica reduzir legibilidade ou importar dados fictícios.

## Revisão dos quatro PRs abertos

Consulta ao GitHub em 06/12/2026. Nenhum parecer foi publicado no GitHub.

| PR / head | Parecer consultivo | Evidência |
| --- | --- | --- |
| [#17 — Perfil](https://github.com/infovida/info-vida/pull/17), `091566a4` | Corrigir antes de integrar | Conflitos (`mergeable=false`, `dirty`), sem check-runs no head consultado e achados abaixo; validate isolado passou com 103 testes |
| [#18 — setup-python v7](https://github.com/infovida/info-vida/pull/18), `19e44421` | Candidato à integração após decisão da equipe | Só muda setup-python nos workflows CI/coleta; qualidade e Maestro aprovados |
| [#19 — React runtime](https://github.com/infovida/info-vida/pull/19), `8365f192` | Não integrar enquanto incompatível com SDK | Doctor exige React/react-dom 19.3.0 e encontra 19.3.1; Maestro verde não resolve Doctor vermelho |
| [#20 — RNTL 14.1.1](https://github.com/infovida/info-vida/pull/20), `2bcdcb0b` | Qualidade aprovada; falta comprovar E2E deste head | Falha em `avdmanager`: `hardware-properties.ini could not be read`, antes do Maestro |

### Achados no PR #17

1. **P1 — confirmação de salvamento antes da gravação terminar.**
   `src/features/quiz/QuizResultScreen.tsx:144–160` trata apenas `error`; o estado
   `saving` também cai no aviso verde “Pontuação salva neste aparelho”. O provider
   explicita `saving` antes de aguardar o storage
   (`QuizSessionProvider.tsx:54–60`). Se o usuário fechar o app nesse intervalo,
   pode perder a tentativa após receber confirmação. Exibir estado de gravação
   pendente e sucesso apenas após `saved`; testar storage lento e rejeição tardia.
   Reproduzido em teste temporário: `setItem` pendente e aviso de sucesso visível.
2. **P2 — sequência do card pode ficar desatualizada na virada do dia.**
   `src/features/profile/ProfileScreen.tsx:123–145` atualiza `clockToday` somente
   no retorno ao foreground. Com app aberto durante a meia-noite, `Dias seguidos`
   pode usar a data anterior enquanto `StreakCalendar` já atualizou por seu timer.
   Compartilhar um relógio de dia civil e testar a virada sem evento de AppState.
3. **Integração/escopo:** resolver conflitos preservando o patch Expo da main,
   suas atualizações de Actions e documentação recente. O PR tem 34 arquivos e
   altera onboarding, feed, catálogo do quiz e persistência, além do Perfil.
   A descrição ainda é o template vazio; explicar o escopo final e evidências.
   Atualizar Maestro para o fluxo Perfil/quiz e confirmar novamente após conflitos.
4. **Decisões de produto:** o PR cria catálogo `literacy-v1` não clínico e pontuado,
   separado de `demo-v1`; não transforma retroativamente sessões demo em XP.
   Confirmar o aceite desse catálogo/regra de pontuação e metadados institucionais.
   A mudança dos scripts `android`/`ios` para `expo run:*` exige SDK nativo e merece
   explicação, pois altera a experiência de desenvolvimento.

O PR #17 mantém conquistas, recompensas e leituras/favoritos fora do incremento.
Não considerar PRD-013 completo após um eventual merge. Os testes aprovados são
do head isolado, não da combinação já resolvida com a main.

Há também branch remota `feat/prd-emergencia`, head `31ed223`, com implementação
de Emergência e testes. Ela não aparece entre os quatro PRs abertos consultados.
Não reimplementar sem inspecioná-la primeiro; sua existência não comprova revisão,
integração ou aceite. Não foi feita revisão aprofundada dessa branch nesta tarefa.

## Sequência sugerida até o fim do ano

Proposta para a equipe priorizar, sem autorização implícita de executar tudo:

1. **06–12/12:** resolver PR #17 e seus achados, alinhar decisões do quiz/perfil,
   integrar manutenção aceita e obter baseline Android. Inspecionar a branch de
   Emergência antes de iniciar trabalho duplicado.
2. **13–19/12:** concluir Emergência com fontes/revisão editorial, fechar diferenças
   visuais das telas centrais e comprovar notificações de lembretes em background.
3. **20–26/12:** concluir o escopo de Recompensas/central interna que a equipe
   decidir manter, reutilizando histórico verdadeiro e um catálogo comum.
4. **27–31/12:** estabilização, comparação visual, TalkBack, fonte ampliada,
   regressão Android, aceite editorial e preparação da entrega acordada.

Não há estimativa de capacidade da equipe que garanta esse calendário. Se faltar
tempo, registrar corte de escopo em vez de preencher telas com atividade fictícia.
Autenticação remota/backend não são pré-requisitos já aprovados para o MVP local.

## Validação e como retomar

Nesta revisão, `npm run validate` da main passou: catálogo, 8 testes Python, lint,
TypeScript e 92 testes Jest/16 suítes; cobertura acima de 70%. `npm run doctor`
passou 20/20 com rede após falha de DNS no sandbox.

No PR #17, `npm run validate` passou em cópia temporária do head: 103 testes
Jest/18 suítes e 8 Python. A cópia reutilizou `node_modules` da main; não equivale
a `npm ci` limpo, Doctor da branch ou validação da resolução de conflitos.
Detalhes, checks remotos e limites estão no registro de revisão.

Não foram executados nesta tarefa screenshots, app/protótipo em navegador,
build APK/EAS, exportação Metro, Maestro local, TalkBack nem teste físico Android.
Checks remotos citados valem somente para seus heads e jornadas.

Para qualquer próxima alteração: conferir Git e instruções; ler PRD e validação;
implementar na camada adequada; testar comportamento; executar `npm run validate`
e `npm run doctor` separadamente; atualizar estado/pendências/validação. Não reduzir
checks para dar verde. Exportação Metro não prova APK ou E2E. Commit, push,
alteração de PR, merge e publicação precisam de autorização no contexto da tarefa.


## Central interna — 06/12/2026

Branch local `feature/central-notificacoes`, independente da branch de leituras.
PRD-015 preparado antes do código; sino e central com resultados reais de Quiz,
leitura individual/em lote e recibos AsyncStorage implementados.
Validate aprovado: 131 Jest + oito Python; Doctor 20/20. Maestro e aceite
visual/nativo não executados neste incremento.
[Resultados e limites](docs/validation/PRD-015-central-validacao.md).
