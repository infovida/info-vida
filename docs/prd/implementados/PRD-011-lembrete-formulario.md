# PRD-011 — Formulário de criação e edição de lembrete

**Estado atual:** Implementado.

Formulário modal de criação/edição (`app/reminders/editor.tsx`), validação de campos, atalhos de dias/horário, observações, proteção de descarte e integração com agendamento e persistência entregues e validados.

Rota `app/reminders/editor.tsx` apresentada como modal no Stack (sem tab bar inferior), integrada a `RemindersProvider`, validação de domínio e agendamento de alertas 30 minutos antes e no horário. Consulte [a validação local](../../validation/PRD-010-011-validacao.md).

Versão 2 — 25/12/2026.
Origem: ReminderForm em `Reminders.tsx`.
Rota proposta: `app/reminders/editor.tsx`, apresentação modal no Stack.
Dependências: [PRD-003](PRD-003-sistema-visual.md), [PRD-010](PRD-010-lembretes.md).

## Objetivo e layout

Cadastrar/editar um registro com horário e dias escolhidos, sem sugerir
medicamentos ou doses. Modal branco raio 24, título 24/700 `Novo lembrete` ou `Editar lembrete`.
Sem tab bar por trás da área de edição. Fechar/Voltar sempre acessível.

Campos na ordem original: nome, dosagem, horário, dias, atalhos de dias,
observações, informação de uso revisada, erro se houver e Salvar lembrete.

## Campos e validação

| Campo | Regra e padrão |
| --- | --- |
| Nome | obrigatório, trim, 1–120 caracteres; vazio inicialmente |
| Dosagem | opcional, até 160, texto livre; não interpretar nem calcular |
| Horário | obrigatório, HH:mm 24h válido; padrão 08:00 |
| Dias | ao menos 1, inteiros únicos 0=Dom a 6=Sáb; padrão todos |
| Observações | opcional, até 500, multiline; vazio inicialmente |
| Estado ativo | true no novo; edição preserva valor atual |

Salvar valida localmente e com `isReminder`/codec antes de persistir.

## Fluxos e efeitos

Novo inicia vazio com padrões; Água preenche somente nome/horário/dias.
Editar busca por ID; se inexistente, mensagem e retorno à lista, sem criar outro.
Salvar ocupa CTA e impede toque duplicado. Se registro foi salvo e só
agenda falhou, retornar com aviso de agendamento conforme PRD-010.

Ao alterar campos e fechar/Back, confirmar `Descartar alterações?` com
Continuar editando / Descartar; sem mudança, fechar direto.

## Estados e aceite

- LF01: padrões são consistentes; abrir Água e cancelar não cria registro. (Aprovado)
- LF02: zero dias, nome em branco e hora inválida impedem save com mensagem. (Aprovado)
- LF03: limites são respeitados sem truncar silenciosamente dados já salvos. (Aprovado)
- LF04: salvar duas vezes rapidamente grava uma vez; falha preserva edição. (Aprovado)
- LF05: editar mantém identidade/estado e atualiza só campos permitidos. (Aprovado)
- LF06: teclado e fonte ampliada não escondem campos, mensagens ou fechar. (Aprovado)
- LF07: leitor de tela anuncia label, obrigatório, seleção e erro de cada campo. (Aprovado)
- LF08: descarte confirmado preserva versão anterior do registro. (Aprovado)
