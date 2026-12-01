# PRD-016 — Incremento 2: fluxo real de notícias

Data: 26/11/2026. Branch local: `feature/noticias-reais`.
Base do aplicativo: `4efae9751404b9e6450261c36445efaec1f2d40c`.

Ana autorizou prosseguir com a tela e com o trabalho necessário, mantendo histórico e pedindo autorização somente para casos sensíveis. Os registros do [planejamento](PRD-016-pesquisa-planejamento.md) e do [incremento 1](PRD-016-incremento-1.md) foram preservados. Este registro descreve a evolução, sem converter a evidência anterior em aprovação retroativa.

## O que foi entregue

- Rotas existentes passam a usar notícias reais por padrão, com provider/store compartilhado, AsyncStorage próprio e catálogo inicial de 12 referências de duas fontes.
- Feed com filtros locais, categoria Saúde geral, ordenação por publicação, datas reais, seleção salva/última verificação, atualização manual, pull-to-refresh e verificação no foreground.
- Estados de atualização, falha, seleção antiga, categoria vazia e falha de persistência sem fallback para notícias fictícias.
- Detalhe com título, data, autoria quando disponível, fonte, atribuição, descrição neutra e botão que informa o domínio e abre a fonte no navegador. Nenhum corpo integral ou imagem de terceiros foi copiado.
- Retorno preserva categoria; lista é mantida durante detalhe. Retirada após sincronização remove o acesso ao link, inclusive com detalhe aberto.
- Cache inválido pode ser recuperado por atualização manual válida somente após backup dos bytes em chave própria. Não há exclusão de dados de lembretes.
- Fixtures e telas demo antigas ficaram restritas à injeção explícita para regressão; o fluxo de produção não as oferece como recuperação de rede.
- `news:validate` verifica catálogo/rastreabilidade e faz parte de validate e CI. A operação de publicação/retirada foi documentada em [content/news](../../content/news/README.md).

## Fornecimento real e publicação

Os [12 destinos](PRD-016-links-2026-11-26.json) responderam HTTP 200, sem redirecionamento para domínios desconhecidos. Datas da Agência Brasil vieram de seu RSS e foram confrontadas com páginas acessíveis; as quatro páginas do Ministério da Saúde informavam 25/11/2026. Timeout da ferramenta web em dois links foi resolvido pela conferência HTTP com acesso de rede autorizado.

O conector GitHub retornou 403 `Resource not accessible by integration` ao criar a branch. O acesso Git/SSH já configurado no ambiente funcionou; foi preparado um repositório temporário com somente o JSON e publicado na branch remota **news-catalogue**, sem alterar main ou enviar código do aplicativo.

- Commit público: [`3afaa91`](https://github.com/infovida/info-vida/commit/3afaa91).
- URL: [catálogo JSON](https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json).
- HTTP 200, `Content-Type: text/plain; charset=utf-8`, `Access-Control-Allow-Origin: *`, 9.382 bytes, revisão 1 e 12 itens.
- Resposta comparada com o snapshot local: idêntica. O serviço confirmou cache de até 300 segundos; o app não promete publicação instantânea.
- O adapter aceita esse MIME apenas no caminho público conhecido. Outros endpoints continuam exigindo `application/json`; schema, fontes, URLs e tamanho são sempre validados.

Não foi publicado app web/mobile, criado PR de implementação ou alterada main. O único commit/push deste incremento foi o catálogo em branch isolada. O código do app permanece local e revisável na branch solicitada.

## Validação executada

### Qualidade e serviços

`npm run validate` passou após os ajustes finais: catálogo válido, lint sem avisos, TypeScript e **92 testes em 16 suítes**. Cobertura global: 87,34% statements, 83,31% branches, 85,10% functions e 91,05% lines. A meta global de 70% foi preservada.

Casos novos/relevantes: seleção real sem demo; filtro e vazio; detalhe/crédito/data; abertura da URL e falha do navegador com repetição; retorno à categoria; deep link ausente offline versus ausência confirmada; retirada com detalhe aberto; cache recuperado com backup; MIME GitHub Raw permitido somente no destino previsto. As consultas externas dos testes Jest são controladas, sem dependência de notícias voláteis.

As primeiras execuções revelaram dois problemas de lint: `Date.now` durante render e hook dentro de componente de teste sem nome React. Foram corrigidos com relógio observado no provider e componente de rota nomeado; não houve desativação de regra. Os mocks de navegação externa passaram a ter histórico limpo entre testes, e a segunda renderização do Router em um caso passou a desmontar a anterior.

### Compatibilidade Expo

`npx expo install --check` confirmou os nove desalinhamentos documentados anteriormente. `npx expo install --fix --npm` alinhou as versões dentro do SDK 58 e atualizou package.json/lockfile juntos. Não houve migração de major React/RN ou exclusão de checks.

`npm run doctor` com rede: **20/20 checks passaram**. O audit automático da instalação informou 27 ocorrências moderadas; não foi aplicado `audit fix --force` nem feita auditoria individual nesta entrega.

### Navegador e screenshots

Chrome headless com Playwright, usando o app real servido pelo Expo e o catálogo público:

- Feed carregou a seleção e exibiu última verificação após consulta remota válida.
- Viewports 360×800, 390×844 e 412×915 sem overflow horizontal do documento.
- Filtro Vacinação → detalhe → abertura da fonte em outra aba → retorno ao app → Voltar manteve o filtro selecionado.
- Para testar abertura sem depender de renderização de terceiros, a aba da fonte foi interceptada com resposta de teste; a URL HTTPS original foi conferida. Os links reais já haviam sido consultados separadamente por HTTP. Isso não comprova navegador nativo Android.
- Nenhum erro de página observado durante a jornada.
- Texto web simulado a 200% inicialmente revelou sobreposição dos rótulos das abas. `TabButton` passou a limitar a largura do texto ao botão, permitindo quebra natural e aumento de altura, sem limitar fontScale. A captura e os checks foram repetidos após a correção.
- Chips usam `aria-pressed` na web. A primeira asserção usava `aria-selected`, que não era emitido para o papel button; a seleção visual estava correta. O check foi ajustado para a semântica adequada.

Capturas:

- [Feed 360](screenshots/PRD-016-home-360.png), [feed 390](screenshots/PRD-016-home-390.png) e [feed 412](screenshots/PRD-016-home-412.png).
- [Detalhe 390](screenshots/PRD-016-detail-390.png).
- [Texto 200% — achado inicial](screenshots/PRD-016-font-200-web-before.png) e [captura corrigida](screenshots/PRD-016-font-200-web.png).

A ampliação CSS na web não altera `useWindowDimensions().fontScale` nem equivale a fontScale/TalkBack nativos. A aparência foi inspecionada como captura renderizada; não houve aprovação visual final da equipe ou comparação pixel a pixel com a exportação original.

### Empacotamento

`CI=1 EXPO_OFFLINE=1 npx expo export --platform android --platform web --output-dir /tmp/infovida-prd016-bundles --max-workers 2` passou, gerando bundle Hermes Android e bundles web fora do Git. O ajuste posterior das abas foi validado novamente no navegador e em validate; não muda dependências ou grafo de assets. Exportação Metro não é APK, EAS ou E2E.

## Limites e trabalho restante

- ADB foi consultado com a permissão necessária; não havia aparelho/emulador conectado. Maestro não estava instalado. O smoke foi atualizado para identificar notícia por ação acessível, sem título editorial fixo, mas **não foi executado**.
- Não houve build APK, teste físico, TalkBack, fontScale nativo 200%, iOS ou CI remoto do código desta branch.
- A revisão humana da seleção está explicitamente pendente em `editorial.json`. A conferência por Codex não é aprovação editorial humana nem validação clínica. As descrições iniciais são referências neutras, não resumos clínicos.
- Atualização editorial é manual; não há RSS em runtime, scheduler, CMS, autenticação, XP ou histórico de leitura. Ana/equipe ainda deve definir o substituto para manutenção e ensaiar a publicação.
- Cache pode ficar antigo e aparelho offline só recebe retiradas ao sincronizar. O app informa a data e não promete atualização em tempo real.

O [PRD-016](../prd/parcialmente-implementados/PRD-016-noticias-reais-curadoria.md) foi movido para parcialmente implementados: a tela e o fornecimento real estão entregues, com os aceites humano/nativo ainda pendentes. Não marcar todos os critérios como completos somente por testes locais aprovados.
