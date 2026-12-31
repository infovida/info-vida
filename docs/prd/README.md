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

Versão 1.4 — 25/12/2026. PRDs 003–006, PRD-010 e PRD-011 (fundação, entrada, feed, leitura, lembretes e formulário CRUD) implementados localmente; PRDs 007–009 (quiz educativo de literacia com persistência local de tentativas e XP), PRD-012 (emergência), PRD-013 (perfil local sem senha, estatísticas de quiz, sequência e informações institucionais) e PRD-016 (notícias reais) parcialmente implementados.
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
| [PRD-002 — Estabilização da base e extração do Figma Make](parcialmente-implementados/PRD-002-estabilizacao-base.md) — parcialmente-implementados | Configuração, dependências diretas, domínio e ajustes de CI preparados. | Main sincronizada; catálogo, testes Python, lint, TypeScript e testes Jest passaram. |
| [PRD-003 — Sistema visual, navegação e contratos compartilhados](implementados/PRD-003-sistema-visual.md) — implementados | Tema, componentes e navegação entregues. | Contratos de persistência são interfaces, sem adapters prontos. |
| [PRD-004 — Entrada e apresentação](implementados/PRD-004-entrada.md) — implementados | Entrada, acesso como visitante e identificação opcional de perfil local no aparelho entregues. | Revisão visual/acessibilidade em aparelho pendente. |
| [PRD-005 — Início e notícias de demonstração](implementados/PRD-005-inicio.md) — implementados | Feed, filtros, estados e navegação para leitura entregues. | API e fontes editoriais reais permanecem pendentes. |
| [PRD-006 — Leitura de artigo](implementados/PRD-006-artigo.md) — implementados | Leitura, retorno ao feed e recuperação de identificadores inválidos entregues. | Integração com API/conteúdo editorial e revisão em aparelho permanecem pendentes. |
| [PRD-007 — Quiz: categorias e início](parcialmente-implementados/PRD-007-quiz-categorias.md) — parcialmente-implementados | Seis categorias, contagens derivadas, sorteio, sequência real compartilhada com Perfil e catálogo educativo de literacia (`literacy-v1`) entregues. | Falta catálogo clínico de saúde revisado editorialmente. |
| [PRD-008 — Quiz: sessão de perguntas](parcialmente-implementados/PRD-008-quiz-perguntas.md) — parcialmente-implementados | Respostas únicas, explicação, avanço, confirmação de saída e gravação idempotente de tentativa concluída entregues. | Falta conteúdo clínico de saúde revisado. |
| [PRD-009 — Quiz: resultado](parcialmente-implementados/PRD-009-quiz-resultado.md) — parcialmente-implementados | Pontuação derivada, XP persistido (`10 XP`/acerto), leitura idempotente, repetição e retorno ao Perfil entregues. | Faltam catálogo clínico revisado e aceite nativo. |
| [PRD-010 — Lembretes: lista, ações e exclusão](implementados/PRD-010-lembretes.md) — implementados | Lista funcional, contadores (`Total`, `Ativos`, `Tomados hoje`), mensagens iniciais, ações (`Tomei`/desfazer, ativar/pausar, editar, remover com confirmação), persistência local versionada, resiliência e agendamento de notificações nativas (30 min antes e na hora com política LE07) entregues. | Comprovação em build nativa física Android e revisão com TalkBack. |
| [PRD-011 — Formulário de criação e edição de lembrete](implementados/PRD-011-lembrete-formulario.md) — implementados | Formulário modal (`app/reminders/editor.tsx`), validação, atalhos de dias e horário, observações, proteção de descarte, persistência e integração de agendamento entregues. | Conferência de teclado e TalkBack em aparelho físico. |
| [PRD-012 — Emergência e acesso a contatos](parcialmente-implementados/PRD-012-emergencia.md) — parcialmente-implementados | Contatos/discador, recuperação de erro, estrutura visual e tópicos expansíveis entregues no PR #21. | Alertas/procedimentos clínicos aguardam revisão e não são exibidos; aceite visual/nativo pendente. |
| [PRD-013 — Perfil, atividade e informações do projeto](parcialmente-implementados/PRD-013-perfil.md) — parcialmente-implementados | Perfil local sem senha/servidor (`AsyncStorage`), alternância visitante/perfil, métricas de Quiz (XP, nível, total, taxa de acertos, melhor nota, sequência, desempenho por categoria, histórico recente), limpeza confirmada, total de notícias marcadas como lidas e `Sobre o InfoVida` entregues. | Faltam temas favoritos por leituras e validação nativa Android/TalkBack. |
| [PRD-014 — Recompensas, nível e conquistas](parcialmente-implementados/PRD-014-recompensas.md) — parcialmente-implementados | Rota, sete medalhas educativas, XP/nível/sequência e detalhes reais; resumo compartilhado com Perfil. | Aceite visual/Android pendente. |
| [PRD-015 — Central de notificações dentro do app](parcialmente-implementados/PRD-015-notificacoes.md) — parcialmente-implementados | Central modal, sino, avisos de Quiz e recibos locais implementados; alertas de lembretes são um recurso separado. | Consulte os limites do documento. |
| [PRD-016 — Notícias reais gratuitas](parcialmente-implementados/PRD-016-noticias-reais-curadoria.md) — parcialmente-implementados | Feed, detalhe, leitura externa, 12 referências, catálogo remoto, cache e processo de atualização implementados. | Revisão editorial humana e validação Android/TalkBack pendentes. |
| [PRD-017 — Preparação para publicação](parcialmente-implementados/PRD-017-preparacao-publicacao.md) — parcialmente-implementados | Gatilhos de notificação corrigidos, política offline e HTML exportável, configuração de produção e bloqueio de campos ausentes. | Definição dos dados institucionais/identificador, hospedagem, Play Console e validação nativa física. |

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
| [PRD-010 — Lembretes](implementados/PRD-010-lembretes.md) | Reminders.tsx: lista e exclusão | app/(tabs)/reminders.tsx |
| [PRD-011 — Formulário de lembrete](implementados/PRD-011-lembrete-formulario.md) | ReminderForm | app/reminders/editor.tsx |
| [PRD-012 — Emergência](parcialmente-implementados/PRD-012-emergencia.md) | Emergency.tsx | app/(tabs)/emergency.tsx |
| [PRD-013 — Perfil](parcialmente-implementados/PRD-013-perfil.md) | Profile.tsx | app/(tabs)/profile.tsx |
| [PRD-014 — Recompensas](parcialmente-implementados/PRD-014-recompensas.md) | Rewards.tsx | app/rewards.tsx |
| [PRD-015 — Notificações](parcialmente-implementados/PRD-015-notificacoes.md) | Notifications.tsx | app/notifications.tsx (modal) |
