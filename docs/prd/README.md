# PRDs do InfoVida — estado de implementação

Estado revisado em 04/12/2026. PRDs 003–006 e PRD-012 (fundação, entrada, feed, leitura e emergência) implementados localmente; PRDs 007–009 parcialmente implementados em demonstração; PRDs 010–011 (lembretes) parcialmente implementados.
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
| [PRD-002 — Estabilização da base e extração do Figma Make](parcialmente-implementados/PRD-002-estabilizacao-base.md) — parcialmente-implementados | Configuração, dependências diretas, domínio e ajustes de CI preparados. | Main sincronizada em f0c9b51; catálogo, testes, lint, TypeScript e testes Jest passaram. |
| [PRD-003 — Sistema visual, navegação e contratos compartilhados](implementados/PRD-003-sistema-visual.md) — implementados | Tema, componentes e navegação entregues. | Contratos de persistência são interfaces, sem adapters prontos. Permanecem revisão visual, TalkBack, fonte ampliada e integração de histórico nas próximas funcionalidades. |
| [PRD-004 — Entrada e apresentação](implementados/PRD-004-entrada.md) — implementados | Entrada e acesso às abas entregues. | Revisão visual/acessibilidade em aparelho pendente; autenticação real não integra esta entrega. |
| [PRD-005 — Início e notícias de demonstração](implementados/PRD-005-inicio.md) — implementados | Feed, filtros, estados e navegação para leitura entregues. | API, fontes editoriais reais e revisão visual/acessibilidade permanecem pendentes; notícias reais não integram esta entrega. |
| [PRD-006 — Leitura de artigo](implementados/PRD-006-artigo.md) — implementados | Leitura, retorno ao feed e recuperação de identificadores inválidos entregues. | Integração com API/conteúdo editorial e revisão em aparelho permanecem pendentes. |
| [PRD-007 — Quiz: categorias e início](parcialmente-implementados/PRD-007-quiz-categorias.md) — parcialmente-implementados | Seis categorias, contagens derivadas, sorteio e criação de sessão entregues. | Faltam catálogo de saúde revisado e histórico persistente compartilhado com Perfil. |
| [PRD-008 — Quiz: sessão de perguntas](parcialmente-implementados/PRD-008-quiz-perguntas.md) — parcialmente-implementados | Respostas únicas, explicação, avanço e confirmação de saída entregues. | Faltam conteúdo de saúde revisado, persistência e contrato de tentativa real. |
| [PRD-009 — Quiz: resultado](parcialmente-implementados/PRD-009-quiz-resultado.md) — parcialmente-implementados | Pontuação derivada, repetição e retorno entregues. | Faltam gravação idempotente de tentativa real, histórico e regras aprovadas de XP/conquistas. |
| [PRD-010 — Lembretes: lista, ações e exclusão](parcialmente-implementados/PRD-010-lembretes.md) — parcialmente-implementados | Lista funcional, contadores, mensagens e agendamento de notificações. | Faltam comprovação de alarmes em background em build nativa e Maestro. |
| [PRD-011 — Formulário de criação e edição de lembrete](parcialmente-implementados/PRD-011-lembrete-formulario.md) — parcialmente-implementados | Formulário modal, validação, atalhos de dias/horários e persistência. | Faltam conferência de teclado e TalkBack. |
| [PRD-012 — Emergência e acesso a contatos](implementados/PRD-012-emergencia.md) — implementados | Contatos oficiais (SAMU 192, Bombeiros 193, Polícia 190, CVV 188), integração segura com discador, grid de sintomas de alerta, accordions de primeiros socorros em revisão e card Mantenha a Calma. | Revisão visual em aparelho e homologação editorial final do conteúdo de primeiros socorros. |
| [PRD-013 — Perfil, atividade e informações do projeto](nao-implementados/PRD-013-perfil.md) — nao-implementados | Existe apresentação de visitante, sem histórico real conectado. | Estatísticas, edição e informações previstas no PRD continuam pendentes. |
| [PRD-014 — Recompensas, nível e conquistas](nao-implementados/PRD-014-recompensas.md) — nao-implementados | Tela, catálogo e integração com histórico ainda pendentes. | Regras de XP, nível e conquistas são propostas a confirmar. |
| [PRD-015 — Central de notificações dentro do app](nao-implementados/PRD-015-notificacoes.md) — nao-implementados | Central interna, armazenamento e integração próprios ainda pendentes. | Consulte os limites do documento. |
| [PRD-016 — Notícias reais gratuitas](parcialmente-implementados/PRD-016-noticias-reais-curadoria.md) — parcialmente-implementados | Feed, detalhe, leitura externa e catálogo remoto. | Revisão editorial humana e validação Android/TalkBack pendentes. |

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
| [PRD-012 — Emergência](implementados/PRD-012-emergencia.md) | Emergency.tsx | app/(tabs)/emergency.tsx |
| [PRD-013 — Perfil](nao-implementados/PRD-013-perfil.md) | Profile.tsx | app/(tabs)/profile.tsx |
| [PRD-014 — Recompensas](nao-implementados/PRD-014-recompensas.md) | Rewards.tsx | app/rewards.tsx |
| [PRD-015 — Notificações](nao-implementados/PRD-015-notificacoes.md) | Notifications.tsx | app/notifications.tsx (modal) |
