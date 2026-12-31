# PRD-010 — Lembretes: lista, ações e exclusão

**Estado atual:** Implementado.

Revisão de 31/12/2026: canal Android no gatilho, remoção do fallback inválido,
criação do canal antes da solicitação de permissão e limpeza de agendamentos
parciais. Contrato conferido com o parser real do SDK instalado; entrega em
aparelho continua pendente. [Evidências](../../validation/PRD-017-publicacao-2026-12-31.md).

CRUD local, contadores, mensagens iniciais, persistência versionada e agendamento de alertas nativos (30 min antes e no horário) entregues e validados com resiliência a falhas de SO, cancelamentos por pausa/edição/exclusão, ressincronização automática pós-reinício/reabertura do app (`AppState: active`) e política de privacidade LE07 (mensagens genéricas na tela de bloqueio).

Lista funcional em `app/(tabs)/reminders.tsx`, cards com marcação/desfazer do dia, ativar/pausar, editar e excluir com confirmação, repositório local serializado (`AsyncStorage` não criptografado) e serviço de notificações locais (`expo-notifications` no nativo e fallback em primeiro plano na web) conectados. Consulte [a validação local](../../validation/PRD-010-011-validacao.md).

Versão 2 — 25/12/2026. Frente 2 concluída com validação de resiliência e agendamento em background.
Origem: `Reminders.tsx` e `RemindersContext.tsx`.
Rota: `app/(tabs)/reminders.tsx`; feature `reminders`.
Dependências: [PRD-003](PRD-003-sistema-visual.md), [PRD-011](PRD-011-lembrete-formulario.md).

## Objetivo e limites

Organizar lembretes pessoais com um horário por registro e dias da semana.
Não é prescrição, histórico completo de doses ou recomendação de uso. Lista inicia
vazia, sem medicamentos fictícios. Usuário abre → cria → vê card → marca/desfaz,
pausa/reativa, edita ou exclui. Cada ação só comunica sucesso após persistência.

## Layout de referência

Header gradiente #1565C0 → #1976D2 → #42A5F5, margens 24, ícone de sino e título
Lembretes. Três pequenos cards translúcidos: Total, Ativos, Tomados hoje, valores
24/700 calculados. Banner âmbar de permissão sobre a transição do header, sem
ocultar título. Corpo espaçado com blocos brancos, azul claro e aviso existente.

Explicação breve de armazenamento local; instruções de uso; atalho Água em ciano
claro com gota 32 e ação +; cards brancos raio 24, ícone em caixa 48/16 com
variante de cor estável por ID, nome 16/700, descrição 12, horário em pill azul, próximo horário e dias Dom–Sáb.

Ações Tomei/desfazer, pausar/ativar, editar e remover têm alvos >=48.
Card tomado tem borda verde e texto `Tomado hoje`; pausado indica `Pausado`. CTA `Adicionar lembrete` fixo acima das abas.

## Dados e operações

Reutilizar `src/domain/reminders.ts`: Reminder, datas locais, horários, recorrência,
serialização versionada. Total = registros salvos; Ativos = active; Tomados hoje = takenDate igual à data local.
Marcar só se ativo e agendado hoje. Desfazer não apaga histórico e não dispara novamente alerta já emitido.

Pausa cancela agendamentos futuros no SO; reativação agenda ocorrências posteriores.
Edição cancela substituídos, exclusão cancela todos do registro. Guardar IDs de
agendamentos em serviço separado do objeto de domínio; tratar falhas como estado
`Salvo no aparelho; aviso não agendado` e permitir repetir.

## Permissão e armazenamento

Solicitar permissão somente pelo botão. Negada leva às configurações se suportado.
Exibir texto externo genérico: `InfoVida: lembrete agendado. Abra o aplicativo para consultar seus lembretes.` Sem nome, dose ou observação na tela bloqueada (`LE07`).

Persistência assíncrona precisa de fila de operações/controle de versão para não
perder atualização; erro de leitura não vira lista vazia pronta para sobrescrever.

## Exclusão, estados e recuperação

ConfirmDialog branco raio 24: `Remover lembrete?`, nome e descrição da remoção.

## Critérios de aceite e testes

- LE01: criar/navegar/reiniciar mantém registro; offline não impede CRUD local. (Aprovado)
- LE02: total/ativos/tomados derivam dos mesmos registros e mudam na data local. (Aprovado)
- LE03: operações rápidas não perdem alterações nem duplicam registros/avisos. (Aprovado)
- LE04: erro de storage não informa sucesso e preserva dados existentes. (Aprovado)
- LE05: permissão negada mantém cadastro; falha de agenda tem estado visível. (Aprovado)
- LE06: exclusão pede confirmação; pausar/editar/excluir atualiza agenda correspondente. (Aprovado)
- LE07: nenhum dado sensível aparece em alerta externo, log ou telemetria. (Aprovado)
- LE08: registrar, pausar e desfazer hoje funciona sem criar dose duplicada. (Aprovado)

Validação automatizada: testes unitários de serviço, repositório e fluxo Jest/RNTL totalmente aprovados.
