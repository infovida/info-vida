# Validação da Frente 2 — PRDs 010 e 011: Lembretes no Aparelho, Notificações e Resiliência

Data de revisão: 25/12/2026.

## Escopo Entregue e Comprovado (Frente 2)

1. **Notificações em Background (App Fechado) via SO:**
   * Agendamentos nativos via `expo-notifications` configurados para repetição `DAILY` (diária) e `WEEKLY` (nos dias selecionados) no SO do dispositivo Android e iOS.
   * **Dois alertas por lembrete ativo:**
     1. **30 minutos antes:** Alerta prévio para preparação com aviso `InfoVida: lembrete agendado para daqui a 30 minutos. Abra o aplicativo para consultar seus lembretes.`
     2. **No horário exato:** Alerta com aviso `InfoVida: lembrete agendado. Abra o aplicativo para consultar seus lembretes.`
   * **Privacidade dos alertas (LE07):** Nenhum nome de medicamento, dosagem ou observações pessoais é exposto na tela bloqueada ou nas notificações do sistema operacional.
   * **Canal Android dedicado:** Criado o canal `infovida-reminders` com importância alta (`HIGH`), som padrão, vibração ativada e visibilidade privada na tela de bloqueio.

2. **Comportamento Pós-Reinício, Edição, Pausa, Exclusão e Resiliência:**
   * **Cancelamento e Reagendamento:** Ao editar, pausar ou remover um lembrete, os agendamentos antigos do SO são imediatamente cancelados (`cancelAlerts`). Reativar ou salvar gera novos agendamentos atualizados.
   * **Ressincronização Pós-Reinício / Reabertura:** O `RemindersProvider` escuta alterações de estado de primeiro plano do aplicativo (`AppState: active`). Ao retornar a primeiro plano ou reabrir o app pós-reinício do celular, aciona a sincronização automática (`syncAll`) de todos os alertas no SO.
   * **Resiliência do Armazenamento:** Em caso de corrupção ou erro de I/O no `AsyncStorage`, o repositório serializado impede sobrescritas acidentais (`ReminderDataCorruptedError`), protegendo os dados existentes. Falhas de agendamento no SO exibem o estado `Salvo no aparelho; aviso não agendado` com opção de `Repetir`.

## Bateria de Testes Automatizados

Executada a suíte completa de testes de Lembretes:
- `tests/reminders.test.ts`: Regras puras de domínio, cálculo de horários desfasados (30 min antes com virada de meia-noite) e serialização/deserialização.
- `tests/reminders-services.test.ts`: Repositório local, resiliência do `AsyncStorage`, agendamento de payloads genéricos e testes do serviço de notificações.
- `tests/reminders-flow.test.tsx`: Fluxos completos de RNTL (criação, edição, pausar, desativar, permissão negada, `AppState: active` resync e diálogo de exclusão).

**Resultados:**
- **103 de 103 testes aprovados** em todo o repositório.
- **100% dos testes de Lembretes aprovados**.
- **ESLint sem avisos e TypeScript sem erros.**

## Comandos Executados
```bash
npm test
npm run lint
npm run typecheck
```
