# PRD-012 — Registro de Validação da Emergência

> Registro histórico do autor em 04/12. Declarações de implementação integral e
> aprovação abaixo não comprovam revisão clínica ou aceite nativo. A revisão de
> 06/12 corrigiu a exposição do rascunho; veja [registro atual](PR-021-revisao.md).


Data: 04/12/2026.
Commit: Head local de desenvolvimento.

## Escopo Entregue

A funcionalidade de Emergência (PRD-012) foi implementada integralmente conforme o protótipo visual e as especificações de negócio e acessibilidade:

1. **Camada de Domínio (`src/domain/emergency.ts`):**
   * Modelos `EmergencyContact`, `WarningSymptom` e `FirstAidTopic`.
   * Contatos estáticos e oficiais: SAMU 192, Bombeiros 193, Polícia 190 e CVV 188.
   * 6 sintomas de alerta conforme protótipo visual.
   * 4 tópicos de primeiros socorros (Engasgo, Queimadura, Desmaio, Convulsão) com status `under_review`.
   * Função utilitária `openEmergencyDialer` com verificação prévia de `Linking.canOpenURL` e tratamento de erros.

2. **Interface Visual (`src/features/emergency/`):**
   * `EmergencyContactCard.tsx`: Cards de serviço com cores e gradientes específicos (SAMU vermelho, Bombeiros laranja, Polícia azul, CVV violeta) e botão de discador acessível.
   * `WarningSymptomsCard.tsx`: Bloco de alertas com o grid de 6 sintomas em 2 colunas e aviso destacado.
   * `FirstAidAccordion.tsx`: Accordions interativos com estado de expansão acessível e etiqueta visível de **`Conteúdo em revisão`**.
   * `EmergencyNoticeCard.tsx`: Banner translúcido do topo e Card "Mantenha a Calma" em gradiente azul.
   * `EmergencyScreen.tsx`: Tela principal integrando todas as seções e tratando falhas de abertura de discador via `InlineNotice`.

3. **Integração de Rota:**
   * Rota `app/(tabs)/emergency.tsx` atualizada para renderizar a nova `EmergencyScreen`.

## Suíte de Testes Automatizados

Arquivo: `tests/emergency.test.tsx` (10 testes aprovados):
- **EM01:** Exibição da lista oficial de contatos e componentes sem exigir login/rede.
- **EM02:** Acionamento de `Linking.openURL('tel:NUMERO')` sem discagem automática.
- **EM03:** Tratamento de falha graciosa caso o dispositivo não possua app de telefone.
- **EM04:** Tópicos de primeiros socorros marcados com `Conteúdo em revisão`.
- **EM05:** Expansão e recolhimento de accordions por toque/acessibilidade.
- **EM06:** Estrutura de layout e acessibilidade respeitando a barra inferior e safe areas.

## Comandos Executados

```bash
npx jest tests/emergency.test.tsx --runInBand
```

Resultado: **10 passed, 10 total (100% aprovado)**.
