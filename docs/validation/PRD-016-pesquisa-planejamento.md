# PRD-016 — Pesquisa e planejamento

Data: 26/11/2026. Base: `main`, `4efae9751404b9e6450261c36445efaec1f2d40c`.
Estado: especificação documental; nenhuma implementação ou publicação.

## Pesquisa executada

Consultadas fontes primárias: preços/FAQ NewsAPI; preços e termos GNews; página de feeds, editoria Saúde e termos atuais da EBC; documentação de RSS gov.br; documentação de disponibilidade/limites de GitHub Pages. Links e conclusões estão no [PRD-016](../prd/parcialmente-implementados/PRD-016-noticias-reais-curadoria.md).

A ferramenta web não conseguiu ler o RSS de Saúde da Agência Brasil. A primeira tentativa curl em sandbox falhou por DNS; a repetição com acesso de rede autorizado retornou HTTP 200:

- URL: `https://agenciabrasil.ebc.com.br/rss/saude/feed.xml`.
- `content-type: application/rss+xml; charset=utf-8`.
- `access-control-allow-origin: *`.
- Resposta com 50.893 bytes; XML parseável por `xml.etree.ElementTree`.
- Raiz RSS 2.0, 10 itens, campos título, link, imagem-destaque, descrição, data, autor, GUID e categorias.
- Descrição contém HTML e imagens externas; não deve ser renderizada diretamente na UI nativa nem interpretada como autorização de republicação integral.

Arquivos temporários da consulta ficaram em `/tmp`, fora do Git. Uma resposta bem-sucedida não comprova SLA, atualização contínua, execução no Android nem direitos sobre conteúdo/imagens.

A URL candidata do Ministério da Saúde retornou indicação de `application/atom+xml` na ferramenta web, sem leitura do payload. Não houve validação de parser nem de itens desse feed. Nenhum feed geral da Fiocruz foi comprovado nesta etapa.

## Decisão proposta

Curadoria humana com JSON público, snapshot real e cache; leitura integral no navegador da fonte. RSS pode auxiliar seleção/importação manual após P0. Isso evita API paga, parser no runtime e publicação automática de conteúdo sem revisão. Hospedagem em Pages depende de configuração autorizada e prova da URL/CORS; não está criada.

## Verificações documentais

- Links relativos dos documentos alterados e do novo PRD conferidos por script local.
- `git diff --check` executado sem erros.
- Estado inicial do Git estava limpo; alterações finais restritas a documentação.

## Não executado

Não foram executados npm validate, Expo Doctor, Jest, exportação Metro, build APK, Maestro ou revisão em aparelho: não houve mudança funcional. Não foi selecionado/publicado catálogo real, contratado serviço, criado endpoint, habilitado Pages, criado commit, push ou PR. Os critérios NR01–NR14 continuam pendentes de implementação e comprovação. A pesquisa não é aceite funcional.
