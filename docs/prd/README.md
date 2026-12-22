> CI simplificado: qualidade e compatibilidade Expo independentes; Android manual.
> [Validação e pendências](../validation/CI-SIMPLIFICADO-2026-12-21.md).

> Revisão de 21/12/2026: Recompensas reaplicadas sobre a main atual, com correções e 157 testes aprovados.
> [Validação atual e limites](../validation/PRD-014-revisao-2026-12-21.md).

> Continuação de 11/12/2026: PRD-014 agora contém sete medalhas funcionais e
> metadados de novas leituras. [Evidências e limites](../validation/PRD-014-recompensas-completo-validacao.md).

> Integração de 11/12/2026: esta branch combina central interna e leituras reais.
> [Escopo, teste integrado e validação](../validation/INTEGRACAO-NOTIFICACOES-LEITURAS-2026-12-11.md).
> As referências abaixo a branches independentes e contagens antigas são históricas.

# PRDs do InfoVida — estado de implementação

Versão 1.3 — 04/12/2026. PRDs 003–006 (fundação, entrada, feed e leitura) implementados
localmente; PRDs 007–009 (quiz educativo de literacia com persistência local de tentativas e XP), PRDs 010–011 (lembretes e formulário CRUD com persistência local e agendamento de alertas), PRD-013 (perfil local sem senha, estatísticas de quiz, sequência e informações institucionais) e PRD-016 (notícias reais) parcialmente implementados. Conferência visual no aparelho pendente.
Base executável: `InfoVida/`, Expo SDK 58, React Native, TypeScript e Expo Router.
Referência visual: `InfoVida_FigmaMake/`, exportação recebida pela equipe.

Antes de implementar, leia o [guia de continuidade](../CONTINUIDADE.md): ordem de leitura,
mapa do código, decisões e evidências de validação.

## Decisões confirmadas e propostas

**Confirmado por Ana:** app informativo; preservar identidade visual do Figma Make;
manter a base do time; notícias reais por catálogo JSON gratuito e leitura na fonte (PRD-016);
sem commit, PR ou publicação sem autorização.

**Proposta de implementação destes PRDs:** visitante local sem login obrigatório;
cinco abas; persistência local de lembretes e progresso; regras de XP/nível e
conquistas detalhadas no contrato compartilhado. São decisões sugeridas para
preencher lacunas do protótipo, não aprovações de produto já obtidas.

Cada documento distingue o observado no protótipo do comportamento nativo
proposto. Dependências adicionais e caminhos descritos são planejados, salvo os
módulos de domínio já existentes. Não confundir estes PRDs com telas implementadas.

## Organização e estado atual

“Implementado” significa entregue no escopo indicado, sem declarar o produto inteiro concluído.
A revisão visual/acessibilidade em aparelho continua pendente. Os registros de validação
descrevem os limites; a existência de uma aba provisória não significa que seu PRD está implementado.

| Pasta / PRD | Entrega disponível | Trabalho restante |
| --- | --- | --- |
| [PRD-001 — Consolidação do InfoVida e avaliação de dependências](implementados/PRD-001-consolidacao-infovida.md) — implementados | Levantamento inicial das duas bases e dos PRs de dependências registrado. | As recomendações são históricas; aprovações, merges e atualizações dependem de nova revisão dos heads/checks. |
| [PRD-002 — Estabilização da base e extração do Figma Make](parcialmente-implementados/PRD-002-estabilizacao-base.md) — parcialmente-implementados | Configuração, dependências diretas, domínio e ajustes de CI preparados. | Main sincronizada em f0c9b51; catálogo, oito testes Python, lint, TypeScript e 92 testes Jest passaram em 01/12/2026. Instalação limpa, auditoria, checks remotos do head e smoke Android não foram reexecutados nesta revisão; consultar o novo registro de alinhamento. |
| [PRD-003 — Sistema visual, navegação e contratos compartilhados](implementados/PRD-003-sistema-visual.md) — implementados | Tema, componentes e navegação entregues. | Contratos de persistência são interfaces, sem adapters prontos. Permanecem revisão visual, TalkBack, fonte ampliada e integração de histórico nas próximas funcionalidades. |
| [PRD-004 — Entrada e apresentação](implementados/PRD-004-entrada.md) — implementados | Entrada, acesso como visitante e identificação opcional de perfil local no aparelho entregues. | Revisão visual/acessibilidade em aparelho pendente; contas remotas/servidor não integram esta entrega. |
| [PRD-005 — Início e notícias de demonstração](implementados/PRD-005-inicio.md) — implementados | Feed, filtros, estados e navegação para leitura entregues. | API, fontes editoriais reais e revisão visual/acessibilidade permanecem pendentes; notícias reais não integram esta entrega. |
| [PRD-006 — Leitura de artigo](implementados/PRD-006-artigo.md) — implementados | Leitura, retorno ao feed e recuperação de identificadores inválidos entregues. | Integração com API/conteúdo editorial e revisão em aparelho permanecem pendentes. |
| [PRD-007 — Quiz: categorias e início](parcialmente-implementados/PRD-007-quiz-categorias.md) — parcialmente-implementados | Seis categorias, contagens derivadas, sorteio, sequência real compartilhada com Perfil e catálogo educativo de literacia (`literacy-v1`) entregues. | Falta catálogo clínico de saúde revisado editorialmente; catálogo demo permanece isolado para regressão. |
| [PRD-008 — Quiz: sessão de perguntas](parcialmente-implementados/PRD-008-quiz-perguntas.md) — parcialmente-implementados | Respostas únicas, explicação, avanço, confirmação de saída e gravação idempotente de tentativa concluída entregues. | Falta conteúdo clínico de saúde revisado; sessões demo permanecem apenas em memória. |
| [PRD-009 — Quiz: resultado](parcialmente-implementados/PRD-009-quiz-resultado.md) — parcialmente-implementados | Pontuação derivada, XP persistido (`10 XP`/acerto), leitura idempotente, repetição e retorno ao Perfil entregues. | Faltam catálogo clínico revisado e aceite nativo; conquistas estão integradas ao PRD-014 e o modo demo permanece sem progresso. |
| [PRD-010 — Lembretes: lista, ações e exclusão](parcialmente-implementados/PRD-010-lembretes.md) — parcialmente-implementados | Lista funcional, contadores (`Total`, `Ativos`, `Tomados hoje`), mensagens iniciais, ações (`Tomei`/desfazer, ativar/pausar, editar, remover com confirmação), persistência local versionada e agendamento de notificações (30 min antes e na hora) entregues. | Faltam comprovação de alarmes em background em build nativa/aparelho Android, Maestro e revisão visual/TalkBack. |
| [PRD-011 — Formulário de criação e edição de lembrete](parcialmente-implementados/PRD-011-lembrete-formulario.md) — parcialmente-implementados | Formulário modal (`app/reminders/editor.tsx`), validação, atalhos de dias e horário, observações, proteção de descarte, persistência e integração de agendamento entregues. | Faltam conferência de teclado, TalkBack, `fontScale` 200% e execução Maestro em aparelho Android. |
| [PRD-012 — Emergência e acesso a contatos](parcialmente-implementados/PRD-012-emergencia.md) — parcialmente-implementados | Contatos/discador, recuperação de erro, estrutura visual e tópicos expansíveis entregues no PR #21. | Alertas/procedimentos clínicos aguardam revisão e não são exibidos; aceite visual/nativo pendente. |
| [PRD-013 — Perfil, atividade e informações do projeto](parcialmente-implementados/PRD-013-perfil.md) — parcialmente-implementados | Perfil local sem senha/servidor (`AsyncStorage`), alternância visitante/perfil, métricas de Quiz (XP, nível, total, taxa de acertos, melhor nota, sequência, desempenho por categoria, histórico recente), limpeza confirmada, total de notícias marcadas como lidas e `Sobre o InfoVida` entregues. | Faltam temas favoritos por leituras e validação nativa Android/TalkBack/Maestro; conquistas integradas ao PRD-014. |
| [PRD-014 — Recompensas, nível e conquistas](parcialmente-implementados/PRD-014-recompensas.md) — parcialmente-implementados | Rota, sete medalhas educativas, XP/nível/sequência e detalhes reais; resumo compartilhado com Perfil. | Aceite visual/Android pendente. |
| [PRD-015 — Central de notificações dentro do app](parcialmente-implementados/PRD-015-notificacoes.md) — parcialmente-implementados | Central modal, sino, avisos de Quiz e recibos locais implementados; alertas de lembretes são um recurso separado. | Consulte os limites do documento. |
| [PRD-016 — Notícias reais gratuitas](parcialmente-implementados/PRD-016-noticias-reais-curadoria.md) — parcialmente-implementados | Feed, detalhe, leitura externa, 12 referências, catálogo remoto, cache e processo de atualização implementados. | Revisão editorial humana e validação Android/TalkBack/fontScale/Maestro pendentes. |

A pasta `implementados/` contém a análise e as entregas 003–006 no escopo atual.
`parcialmente-implementados/` contém estabilização, quiz, lembretes, Emergência, perfil local e notícias reais (002, 007–013, 016).
PRD-014 está em `parcialmente-implementados/`: código entregue, aceite visual/nativo pendente.

## Índice e rastreabilidade

| Documento | Referência Figma Make | Destino nativo proposto |
| --- | --- | --- |
| [PRD-003 — Sistema visual e contratos](implementados/PRD-003-sistema-visual.md) | theme.css, BottomNav, StreakCalendar, App | src/theme, componentes e layouts |
| [PRD-004 — Entrada](implementados/PRD-004-entrada.md) | Splash.tsx | app/index.tsx |
| [PRD-005 — Início/notícias](implementados/PRD-005-inicio.md) | Home.tsx | app/(tabs)/home.tsx |
| [PRD-006 — Artigo](implementados/PRD-006-artigo.md) | ArticleDetail.tsx | app/articles/[id].tsx |
| [PRD-007 — Categorias do quiz](parcialmente-implementados/PRD-007-quiz-categorias.md) | Quiz.tsx: seleção | app/(tabs)/quiz.tsx |
| [PRD-008 — Perguntas do quiz](parcialmente-implementados/PRD-008-quiz-perguntas.md) | Quiz.tsx: pergunta | app/quiz/session.tsx |
| [PRD-009 — Resultado do quiz](parcialmente-implementados/PRD-009-quiz-resultado.md) | Quiz.tsx: resultado | app/quiz/result/[attemptId].tsx |
| [PRD-010 — Lembretes](parcialmente-implementados/PRD-010-lembretes.md) | Reminders.tsx: lista e exclusão | app/(tabs)/reminders.tsx |
| [PRD-011 — Formulário de lembrete](parcialmente-implementados/PRD-011-lembrete-formulario.md) | ReminderForm | app/reminders/editor.tsx |
| [PRD-012 — Emergência](parcialmente-implementados/PRD-012-emergencia.md) | Emergency.tsx | app/(tabs)/emergency.tsx |
| [PRD-013 — Perfil](parcialmente-implementados/PRD-013-perfil.md) | Profile.tsx | app/(tabs)/profile.tsx |
| [PRD-014 — Recompensas](parcialmente-implementados/PRD-014-recompensas.md) | Rewards.tsx | app/rewards.tsx |
| [PRD-015 — Notificações](parcialmente-implementados/PRD-015-notificacoes.md) | Notifications.tsx | app/notifications.tsx (modal) |

Calendário de sequência, barra inferior, mensagens, confirmações e cards são
componentes compartilhados, não novas abas. Entrar/Criar Conta, edição de perfil
e engrenagem aparecem no protótipo sem fluxo funcional completo: as decisões
para eles estão nos PRDs de Entrada e Perfil. Nenhum formulário de autenticação
foi inventado como requisito já confirmado.

## Prioridade e entrega

1. Concluir validação Expo da estabilização (PRD-002), criar tokens, componentes e navegação.
2. Entrada, aba Início com notícias fictícias e detalhe: primeira entrega visual no Android/Expo Go.
3. Categorias, sessão e resultado do quiz, com armazenamento de tentativas.
4. Lista/editor de lembretes, armazenamento e notificações locais em incremento próprio.
5. Perfil/recompensas alimentados por eventos; emergência com conteúdo revisado.
6. Central de notificações como complemento; API de notícias fica para fase posterior.

Meta observável: navegar e ler exemplos fictícios; concluir um quiz sem pontuação
incorreta; manter dados locais após reiniciar; reconhecer e operar as mesmas
áreas visuais do protótipo. Não há metas numéricas de retenção inventadas. Nenhuma
telemetria externa ou conta é necessária para avaliar esses fluxos no MVP.

## Aceite transversal e revisão

Cada PRD contém estados, regras, adaptação técnica, critérios e pendências.
O aceite exige critérios da tela **e** critérios comuns do PRD-003. Testes Jest
para regras, RNTL para interação/acessibilidade e Maestro para jornadas; preservar
70% de cobertura global e incluir src/. Evitar snapshots gigantes como única prova.

Revisão visual: capturar a exportação web e o app nativo no mesmo tamanho lógico
(390 × 844 como referência), comparar hierarquia, cores, espaços, proporções e
estados. Complementar com 360 × 800, 412 × 915, texto ampliado e aparelho real.
390 × 844 é viewport web de referência, não promessa de pixels físicos idênticos
entre plataformas. A análise atual foi do código: não houve comparação de screenshots.

Pendências globais: público/faixa etária, revisão editorial e uso de logos,
prioridade iOS, autenticação, sincronização, regras propostas de gamificação e
provedor de API. Não impedem desenhar o feed fictício e a estrutura de navegação.

## Progresso de implementação

PRD-003: tema, componentes, cinco abas, estados provisórios e contratos
implementados. Consulte o [registro de validação](../validation/PRD-003-validacao.md).
PRD-004: entrada e acesso às abas implementados. Consulte a
[validação da entrada](../validation/PRD-004-validacao.md).
PRDs 005/006: feed fictício e leitura implementados, com
[registro de validação](../validation/PRD-005-006-validacao.md).
PRD-007/008/009 e PRD-013: catálogo educativo de literacia em saúde (`literacy-v1`, não-clínico) conectado à persistência local idempotente de tentativas (`infovida.progress.v1`) e ao Perfil local sem senha/servidor (`infovida.profile.v1`), com XP, nível, sequência, desempenho por categoria e histórico recente. Catálogo demo (`demo-v1`) permanece isolado sem gerar progresso, e perguntas clínicas aguardam revisão humana. Consulte a [validação do quiz demo](../validation/PRD-007-009-demo-validacao.md) e a [validação de Perfil e Quiz pontuado](../validation/PRD-013-perfil-validacao.md).
PRDs 010/011: CRUD de lembretes, formulário modal, persistência local (`AsyncStorage` não criptografado) e agendamento de notificações locais (30 min antes e na hora) implementados; comprovação em build nativa/aparelho Android e Maestro permanecem pendentes. Consulte a
[validação de lembretes](../validation/PRD-010-011-validacao.md).
PRD-012: parcialmente implementado no PR #21, com contatos e conteúdo pendente protegido. PRD-014: sete medalhas funcionais nesta branch; aceite visual/nativo pendente. PRD-015: central interna implementada para atividades reais de Quiz; demais origens e aceite nativo pendentes.

## Notícias reais — implementação em andamento

[PRD-016 — Notícias reais gratuitas, curadoria e leitura na fonte](parcialmente-implementados/PRD-016-noticias-reais-curadoria.md), atualizado em 26/11/2026: fluxo real implementado em `feature/noticias-reais`, catálogo público publicado separadamente em `news-catalogue`. As entregas demo dos PRDs 005/006 permanecem registradas como históricas. Revisão editorial humana e nativa ainda pendentes. Ver [pesquisa](../validation/PRD-016-pesquisa-planejamento.md), [incremento 1](../validation/PRD-016-incremento-1.md) e [incremento 2](../validation/PRD-016-incremento-2.md).

Em 30/11/2026, o PRD-016 recebeu coletor diário de candidatas RSS, workflow sem publicação automática, testes do coletor e roteiro Android. O workflow já está na main; execução efetiva do cron ainda precisa ser comprovada. Revisão editorial e aceite nativo continuam pendentes; veja [validação do incremento](../validation/PRD-016-coleta-diaria.md).

Entrega de código autorizada em 01/12/2026 na branch `feature/noticias-reais`, com [descrição detalhada](../validation/PRD-016-entrega-github.md). Avaliação inicial positiva pelo QR code, mantendo pendências editoriais/nativas do PRD-016 e comprovação de execução do cron já integrado à branch padrão.


## Central interna — 06/12/2026

Branch local `feature/central-notificacoes`, independente da branch de leituras.
PRD-015 preparado antes do código; sino e central com resultados reais de Quiz,
leitura individual/em lote e recibos AsyncStorage implementados.
Validate aprovado: 131 Jest + oito Python; Doctor 20/20. Maestro e aceite
visual/nativo não executados neste incremento.
[Resultados e limites](../validation/PRD-015-central-validacao.md).

## Incremento local de leituras — 06/12/2026

Branch `feature/leitura-noticias`: marcação explícita de notícias reais, persistência
idempotente e total no Perfil, sem XP. PRDs 013/016 continuam parciais; revisão
editorial, temas favoritos e conquistas permanecem pendentes. Ver [validação](../validation/PRD-013-016-leituras.md).
