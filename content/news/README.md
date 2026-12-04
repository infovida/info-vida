# Operação do catálogo de notícias

O app usa o snapshot `catalogue.json` e consulta o mesmo formato em:

https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json

A branch `news-catalogue` contém somente o JSON público. A implementação do app fica em `feature/noticias-reais`; atualizar notícias não exige merge do app ou nova instalação. O endereço público não é API comercial, não exige segredo e não tem SLA. Respostas podem permanecer em cache do provedor por cerca de cinco minutos; o app verifica a cada seis horas e permite atualização manual com intervalo de 30 segundos.

## Atualizar

1. Conferir a publicação original (domínio, título, data, autoria e contexto). Não importar corpo, foto ou orientação clínica. Preferir uma referência neutra curta para o texto original.
2. Editar `catalogue.json` e o registro correspondente em `editorial.json`. Usar ID estável, manter a data original, elevar `revision` e informar `generatedAt` em UTC.
3. Para retirar conteúdo, remover o item ativo e acrescentar seu ID em `withdrawnIds`. Nunca apagar tombstones. Remover seu registro ativo de `editorial.json`; a revisão Git preserva o histórico. Quotas de 12 itens/duas fontes se aplicam à seleção inicial, não impedem retiradas de segurança posteriores.
4. Executar `npm run news:validate` e `npm run validate`. A revisão humana está explicitamente pendente na seleção inicial; não chamar conferência automatizada de aprovação clínica. `npm run news:validate -- --require-human-review` falha até todos os registros estarem aprovados por um revisor identificado.
5. Revisar o diff. Publicar exclusivamente o JSON validado na branch `news-catalogue` usando Git; não é necessário alterar `main` nem conceder privilégios administrativos ao conector. A publicação é uma ação remota, feita pelo responsável autorizado.
6. Abrir o endereço público, confirmar a revisão, atualizar o app e registrar a execução em `docs/validation/`.

Exemplo usando clone temporário (sem sobrescrever sua branch de implementação):

```bash
# Execute na raiz do projeto; escolha uma pasta temporária ainda inexistente.
git clone --depth 1 --branch news-catalogue git@github.com:infovida/info-vida.git /tmp/infovida-publicar-noticias
cp content/news/catalogue.json /tmp/infovida-publicar-noticias/catalogue.json
git -C /tmp/infovida-publicar-noticias diff --check
git -C /tmp/infovida-publicar-noticias add catalogue.json
git -C /tmp/infovida-publicar-noticias commit -m 'content: atualiza seleção de notícias'
git -C /tmp/infovida-publicar-noticias push origin HEAD:news-catalogue
```

Antes do commit, comparar a revisão remota: não publicar número inferior ou o mesmo número com conteúdo diferente. Não usar force push. Para rollback, publicar revisão maior com o conjunto corrigido e tombstones preservados.

## Configuração e recuperação

`EXPO_PUBLIC_NEWS_CATALOGUE_URL` substitui o endereço padrão. Endpoints próprios devem servir `application/json`; `text/plain` é aceito exclusivamente no caminho GitHub Raw conhecido, pois esse é o MIME real do serviço. Os dados continuam passando por toda validação de schema, fontes, URLs e tamanho.

Cache em AsyncStorage: `infovida.news.catalogue.v1`. Ao encontrar bytes inválidos, o app conserva o dado original. Uma atualização manual bem-sucedida só substitui o cache depois de salvá-lo em `infovida.news.catalogue.v1.invalid.<timestamp>`. Falha no backup mantém o aviso e usa dados remotos apenas em memória. Não remover chaves de lembretes para reparar notícias.

Offline preserva metadados salvos; o texto integral permanece no site da fonte e exige conexão. Retirada remota só alcança um aparelho depois da próxima sincronização.

## Seleção inicial e revisão

São 12 referências de notícias publicadas em 23–25/11/2026, de Agência Brasil e Ministério da Saúde. Os 12 destinos responderam HTTP 200 em 26/11/2026. As descrições são indicações neutras de acesso, sem resumos clínicos. Títulos de referência do Ministério foram encurtados; essa adaptação está indicada no crédito.

A conferência de origem/metadados foi feita por Codex; `humanReview: pending` registra que Ana/equipe ainda precisa revisar a seleção editorial. Não existem nomes de revisores humanos ou aprovações inventados. Antes da apresentação de 15/12, revisar novamente os links, a pertinência e a atualidade. Definir com a equipe quem fará manutenção e substituição após a entrega.

## Coleta diária para revisão — 30/11/2026

A rotina `.github/workflows/news-daily.yml` está preparada para uma execução diária às **06h17 de Brasília** (09h17 UTC) e execução manual por `workflow_dispatch`. O workflow já está integrado à `main`, conforme sincronização de 01/12/2026 (`f0c9b51`). A execução efetiva do cron e o estado administrativo de Actions não foram conferidos nesta revisão; verificar o primeiro relatório antes de considerar a rotina operacional. Agendamentos do GitHub podem atrasar; não há promessa de horário exato. [Regras oficiais de schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

O resultado é um artefato `news-review-<run_id>`, disponível por 30 dias na execução do Actions, contendo `candidates.json`. A rotina tem somente permissão de leitura do repositório: **não publica catálogo, não aprova conteúdo nem altera main/news-catalogue**. Pode ser executada localmente com Python 3.12+ (sem instalar pacotes Python):

```bash
npm run news:collect -- --output /tmp/infovida-news-review/candidates.json
npm run news:test-importer
```

O app continua consultando somente o catálogo publicado; coletar candidatas não modifica as notícias visíveis. Verificação do app a cada seis horas e botão manual continuam existentes. A frequência diária refere-se à descoberta nas fontes.

### Fontes e limites da descoberta

- Agência Brasil: RSS Saúde, `https://agenciabrasil.ebc.com.br/rss/saude/feed.xml`.
- Ministério: RSS das pastas do mês atual e anterior, com ano/mês calculados em Brasília. O RSS geral de notícias retornou pastas, não matérias; o coletor rejeita esses caminhos. O RSS mensal foi confirmado como RSS 1.0/RDF, e não Atom, em 30/11.
- Feeds possuem janelas limitadas. Nesta conferência vieram 10 itens da Agência e 15 por mês do Ministério; não há garantia de receber todas as matérias ou todas as correções. Ausência no RSS **não significa retirada**. Revisão humana também deve conferir a página original e as notícias já publicadas.
- Coleta só título, URL e data de publicação; não importa descrição clínica, corpo, fotos ou scripts. Classificação, texto de referência, direitos e crédito continuam sob revisão antes da publicação.
- URLs são normalizadas para eliminar parâmetros/fragmentos e duplicatas. O mesmo endereço mantém ID estável; diferenças de título/data em relação ao catálogo são sinalizadas como `changed`, sem afirmar que houve correção editorial. Títulos adaptados no catálogo também podem produzir essa diferença.
- Falha de uma fonte não descarta resultados válidos das outras: o relatório parcial é salvo e o job termina com erro para tornar a falha visível. Timeout por requisição, limite de 2 MiB, rejeição de XML inválido/declarações e bloqueio de redirecionamento externo estão implementados.
- Não existe fila histórica permanente: o relatório contém a janela de cada execução. Baixe os artefatos necessários antes do vencimento. IDs retirados conhecidos não são promovidos; para IDs antigos criados manualmente, conferir também URL/histórico antes de reincluir uma candidata.

### Da candidata à publicação

1. Baixar `candidates.json` no Actions ou gerar localmente. Conferir `sources`: qualquer erro exige investigar/repetir a coleta; não interpretar relatório parcial como consulta completa.
2. Revisar as candidatas nas páginas originais. `humanReview: pending` é obrigatório na descoberta e não equivale a aprovação. Escolher categoria e descrição neutra; confirmar data/crédito/direitos. Candidatas não possuem `reviewedAt` nem o formato publicável do aplicativo.
3. Para conteúdo aprovado, editar `catalogue.json` e `editorial.json` pelo procedimento anterior. Preservar o ID existente nas alterações (`existingId`), preservar tombstones e não exceder 100 itens ativos. Para notícia nova pode-se adotar o ID estável da candidata.
4. Registrar quem revisou e quando, elevar revisão, validar, revisar o diff e publicar somente pelo fluxo autorizado. O coletor não executa essa aprovação/publicação.

## Validação Android

Roteiro de teste manual em [PRD-016-android-checklist.md](../../docs/validation/PRD-016-android-checklist.md). A coleta roda fora do aparelho; o Android não precisa de Python, RSS ou chave.
