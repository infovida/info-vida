# PRD-015 — Central interna: validação do incremento

06/12/2026 — branch `feature/central-notificacoes`, base main `a2c2535`.
O [PRD-015](../prd/parcialmente-implementados/PRD-015-notificacoes.md) foi
reescrito antes de implementar. Branch independente de `feature/leitura-noticias`.
Implementação local, sem commit/push/PR desta tela neste incremento.

## Entrega e limites

Sino no Início e modal com gradiente, lista de resultados reais de Quiz,
contagem compartilhada, datas originais, estado lido/não lido e ação em lote.
Abrir um item salva leitura e abre o resultado existente sem conceder XP.
Perfil continua acessível; em telas estreitas o avatar substitui o nome no cabeçalho.

Domínio em `src/domain/notifications.ts`; adapter e provider em
`src/features/notifications/`. Recibos em `infovida.notifications.v1`, separados
do progresso. Validação de versão/IDs/datas, fila serial, primeira leitura
preservada e corrupção sem sobrescrita. Limpar histórico remove os avisos derivados;
recibos órfãos só são removidos numa próxima gravação explícita.

Não inclui alertas de saúde, push, medicamentos ou conquistas.
Não solicita permissões nativas. Persistência local não criptografada, sem servidor.
Catálogo demo continua isolado. Sem novas dependências.

## Resultado executado

- `npm run validate`: aprovado; catálogo validado estruturalmente, oito testes
  Python, lint sem avisos, TypeScript e **131 testes Jest em 22 suítes**.
- `npm run doctor` com rede: **20/20 checks**. A execução inicial no sandbox
  não concluiu as verificações remotas; o resultado acima é da execução com rede.
- 12 testes novos: oito de domínio/repositório e quatro com Router real.
  Cobrem origem real/demo, ordenação, duplicação, idempotência, corrupção,
  recuperação de falha, lote com novos itens, remoção de histórico, reabertura,
  reinício, destino do resultado sem duplicar XP e gravação tardia após fechar.
- Smoke Maestro ampliado para quiz → central → resultado → reabertura lida;
  **não executado em Android**. Não equivale a E2E nativo aprovado.

## Pendências

Comparação visual com Figma em aparelho, fonte 200%, TalkBack, botão Voltar e
build Android/APK continuam pendentes. Testes de Router em link direto mostram
o aviso do Expo de que um modal inicial é apresentado como card; Fechar oferece
retorno ao Início. Não foi adicionada uma origem artificial à pilha.
Não houve revisão editorial/clínica neste incremento.
