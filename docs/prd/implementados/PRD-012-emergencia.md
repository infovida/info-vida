# PRD-012 — Emergência e acesso a contatos

**Estado atual:** Implementado.

A aba de Emergência foi totalmente desenvolvida com acesso direto aos contatos (SAMU 192, Bombeiros 193, Polícia 190, CVV 188), integração com discador do sistema via `Linking.openURL`, grid de sintomas de alerta, accordions de primeiros socorros marcados com `Conteúdo em revisão` e o card "Mantenha a Calma".

Versão 2 — 04/12/2026. Implementação completa entregue e validada.
Origem: `Emergency.tsx`; `app/(tabs)/emergency.tsx`, feature `emergency`.
Contrato visual: [PRD-003](PRD-003-sistema-visual.md).

## Objetivo e composição

Dar acesso rápido a contatos e conteúdo educativo estático revisado, sem login
ou API. Não fazer triagem automatizada. Identidade vermelha do protótipo mantida.

Header #EF4444 → #DC2626 → #B91C1C, padding 24, ícone AlertTriangle em caixa
64/24, título `Emergências` 30/700, apoio `Ajuda rápida quando você precisa`.
Bloco translúcido com mensagem editorial curta de acesso à ajuda.

Corpo com espaçamento 24: Contatos de Emergência; seção de Sintomas de Alerta;
Primeiros Socorros em accordions; card final azul/ciano de apoio "Mantenha a Calma".
Contatos são cards brancos raio 24/padding 20, ícone 28 em caixa 56,
nome 18/700, descrição 14, número 20/700 em botão gradiente. Em tela estreita,
botão vai para linha inferior para preservar nome e alvo. Paleta por serviço:
SAMU vermelho, Bombeiros laranja, Polícia azul, CVV violeta. Barra inferior mantém ícone/label Emergência vermelhos e estado ativo.

Lista de referência: SAMU 192, Bombeiros 193, Polícia 190 e CVV 188.

## Ações, conteúdo e dados

Contato abre **discador** com número preenchido por `Linking.openURL('tel:...')`;
não solicitar permissão para realizar chamada direta nem discar automaticamente.
Texto acessível `Abrir discador: [serviço], [número]`. Quando indisponível, mostrar
`Não foi possível abrir o discador neste aparelho`.
Rejeição do sistema não é tratada como chamada efetuada. Não registrar chamada,
localização ou dado pessoal. Testes sempre mockam serviço, sem chamar emergência.

Modelo `EmergencyContact {id, name, number, description, icon, iconColor, backgroundColor, buttonGradient, status, reviewedAt, sourceUrl}`; conteúdo local versionado com metadados de revisão.
Antes de aprovação médica final, manter tópicos de primeiros socorros com a etiqueta **`Conteúdo em revisão`**.

Accordions: Engasgo, Queimadura, Desmaio e Convulsão. Cabeçalho com emoji, título e seta; abre um por vez, fecha ao tocar de novo. Expandido possui etiqueta de revisão e passos numerados.

## Estados e adaptação

Contato validado pronto, falha no discador com InlineNotice, conteúdo em revisão, accordion fechado/aberto.
Conteúdo publicado embarcado funciona offline.

ScrollView com contatos e seções; accordions acessíveis com expanded.
Footer respeita tab bar e safe area.

## Critérios de aceite e testes

- EM01: contatos aprovados são acessíveis sem conta/rede e mantêm identificação. (Aprovado)
- EM02: tocar contato solicita apenas abertura do discador com número correto. (Aprovado)
- EM03: app oferece recuperação graciosa se abertura do discador falhar. (Aprovado)
- EM04: texto de primeiros socorros exibe o aviso de `Conteúdo em revisão`. (Aprovado)
- EM05: accordion abre/fecha por toque/acessibilidade conservando conteúdo legível. (Aprovado)
- EM06: layout mantém a barra inferior sem cobrir botão de contato nem última seção. (Aprovado)

Validação automatizada: 10 testes unitários e de componente em `tests/emergency.test.tsx` aprovados.
