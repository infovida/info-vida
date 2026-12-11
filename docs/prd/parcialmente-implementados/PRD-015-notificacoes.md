> 11/12/2026: leituras e central combinadas em `feature/integracao-notificacoes-leituras`.
> [Contrato e validação conjunta](../../validation/INTEGRACAO-NOTIFICACOES-LEITURAS-2026-12-11.md).

# PRD-015 — Central de notificações dentro do app

Versão 3 — 06/12/2026. **Estado: parcialmente implementado localmente.**
PRD preparado antes do código; central de atividades do Quiz entregue neste incremento.
Preparado antes do código, conforme orientação de Ana. Branch independente:
`feature/central-notificacoes`, base main `a2c2535` após Emergência. Não depende
nem inclui a branch separada de leituras. Contrato visual:
[PRD-003](../implementados/PRD-003-sistema-visual.md). Histórico/identidade:
[PRD-013](../parcialmente-implementados/PRD-013-perfil.md).

## Objetivo e referência

Adaptar `../InfoVida_FigmaMake/src/app/components/Notifications.tsx` à base nativa:
painel branco arredondado (raio 32), header azul em gradiente, sino, contagem,
lista de avisos com datas e estado lido/não lido, Fechar e Marcar todas como lidas.
Usar componentes/tokens existentes, largura máxima 672, safe area e lista flexível
para texto ampliado. Não importar motion, Radix ou código DOM.

## Escopo fechado do incremento

- Entrada pelo sino no cabeçalho do Início, preservando o acesso ao Perfil.
- Rota `app/notifications.tsx` como modal de Stack, sem sexta aba.
- Avisos derivados exclusivamente de tentativas reais de Quiz já persistidas.
  Cada tentativa gera um aviso `Quiz concluído`, com acertos, XP efetivamente
  registrado e a data original. Tentativas antigas reais também aparecem como
  atividades salvas, sem fingir evento de hoje. Nada gerado a partir de demo.
- ID estável `quiz:<attemptId>`, ordenação por data decrescente e ID no desempate.
  Dados derivados não duplicam registros de tentativas nem concedem XP.
- Marcar individualmente ou todas como lidas; abrir resultado conhecido do Quiz.
- Leitura de avisos persistida em storage próprio, sem mudar schema de progresso.
- Não incluir push, permissões do sistema, lembretes de medicamentos, campanhas,
  alertas de saúde, conquistas ou dados fixos do protótipo nesta entrega.

## Contratos e persistência

Estender destino de `AppNotification` com `kind: quiz`; manter demais tipos para
compatibilidade futura. `NotificationRepository.list` retorna avisos atuais;
`markRead(ids)` grava idempotentemente apenas IDs existentes e não lidos.

Adapter local usa `infovida.notifications.v1` em AsyncStorage, documento
`{version: 1, readAtById: { [notificationId]: isoTimestamp }}`. Carregar valida
versão, IDs e timestamps. Falha/corrupção preserva bytes e mostra erro; nunca
substituir por vazio ou limpar silenciosamente. Fila serializa leituras/gravações.
Primeiro readAt não muda em repetição. Relógio, storage e fonte de tentativas
injetáveis nos testes. Sem dados clínicos ou logs de conteúdo pessoal.

O histórico do Quiz é a fonte dos avisos: limpar tentativas faz os avisos sumirem,
sem ocultar essa relação. Recibos antigos não recriam avisos; podem ser descartados
na próxima gravação explícita quando seus IDs não existirem mais. Listar não
reescreve storage. Não prometer backup ou sincronização; storage não criptografado.

## Estados e comportamento

- Carregando: sem badge zero fabricado. Sino continua abrindo a central.
- Vazio válido: Nenhuma notificação por enquanto, com explicação da origem.
- Pronto: mesma lista alimenta contador no sino e no modal; estado não lido
  anunciado por texto/acessibilidade, sem depender da cor.
- Erro de carga: mensagem e Tentar novamente; erro não equivale a lista vazia.
- Gravando: bloquear ações repetidas; confirmar lido e diminuir contador somente
  após gravar e recarregar. Erro mantém estado anterior com recuperação.
- Marcar todas captura os IDs não lidos visíveis no momento do toque; eventos
  novos durante a gravação continuam não lidos. Desabilitar sem itens elegíveis.
- Abrir modal não marca avisos automaticamente. Fechar/Voltar retorna à origem;
  link direto sem origem oferece Início. Não navegar depois de desmontar a tela.
- Destinos restritos ao resultado interno conhecido, nunca URLs arbitrárias.
  Resultado removido deve oferecer mensagem/recuperação já existente na rota.
- Retornar ao app/reabrir e concluir um Quiz atualizam dados. Nenhuma notificação
  tenta fazer ligação ou agendar avisos externos.

## Arquitetura e sequência

1. Este PRD e regra persistente para agentes, antes de criar a tela.
2. Domínio puro para avisos/recibos, adapter e testes de integridade/concorrência.
3. Provider sob ProfileProvider; reage ao histórico válido sem inventar eventos.
4. Modal, sino/contador e rotas; estado de leitura compartilhado.
5. Testes RNTL com Router real, smoke Maestro, validate, Doctor e registro de limites.

## Critérios de aceite e testes

- NT01: layout nativo preserva hierarquia, gradiente e alvos de 48 dp; comparação
  visual, TalkBack e fonte 200% nativos ficam como aceites manuais explícitos.
- NT02: contador e lista derivam do mesmo estado; carga, vazio e erro distintos.
- NT03: ações individual/lote persistem, são idempotentes e mantêm datas originais.
- NT04: storage lento/falho não mostra leitura como confirmada; dados inválidos
  não são apagados. Falha anterior não bloqueia operações futuras válidas.
- NT05: destino interno abre o resultado sem duplicar XP; Fechar/Voltar funcionam.
- NT06: não solicita permissão de notificações do sistema nem promete push.
- NT07: demo/rascunhos e dados fixos do protótipo nunca geram aviso ou progresso.
- NT08: novos itens não são lidos por uma ação em lote anterior; reinício conserva
  os recibos; apagar histórico não ressuscita avisos por causa de recibos antigos.

Jest: origem real/demo, ordenação, datas, idempotência, fila, corrupção, preservação
após falha, novos itens durante lote e histórico limpo. RNTL: vazio/erro, contagem
compartilhada, leitura/lote, reabertura/reinício, navegação e rejeição tardia.
Maestro: concluir quiz → Início → central → resultado → reabrir → conferir lidos.
`npm run validate` e `npm run doctor` são comandos separados. Sem desativar checks.

## Limites e decisões futuras

Recompensas/conquistas continuam dependentes de critérios aprovados. Alertas de
saúde precisam de origem e revisão humanas. Integração de lembretes/avisos externos,
retenção configurável e sincronização ficam fora deste incremento. Este PRD reduz
ambiguidades, mas não substitui implementação testada nem aceite em aparelho.

## Evidências da entrega

Implementação e testes locais concluídos no escopo acima; confira a
[validação do incremento](../../validation/PRD-015-central-validacao.md).
Aceite visual/nativo continua pendente; demais origens não foram implementadas.
