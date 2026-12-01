# Notícias reais — descrição da entrega ao GitHub

Data: 01/12/2026. Branch: `feature/noticias-reais`. Ana autorizou commit e envio ao GitHub, com descrição detalhada. Esta entrega reúne o fluxo real, o catálogo e processo editorial, os testes e a coleta diária de candidatas. Não inclui merge em main ou publicação do aplicativo.

## Problema e resultado

O Início e a leitura usavam exemplos fictícios, sem consulta remota ou cache persistente de notícias. Agora as rotas padrão exibem referências reais de Agência Brasil e Ministério da Saúde. A pessoa pode filtrar temas, conferir data/crédito, abrir a publicação original e consultar os metadados salvos sem conexão. O conteúdo integral continua na fonte e exige internet.

A implementação preserva Expo/React Native, Expo Router e a identidade Figma Make. Não foi adotada API comercial, servidor próprio, WebView, login ou chave de acesso. Notícias não geram XP, histórico de leitura ou progresso.

## Arquitetura e integração

- `src/domain/news.ts`: contrato separado das notícias demo; validação de schema, IDs, categorias, datas, fontes, URLs, revisões e IDs retirados; ordenação e filtros puros.
- `src/services/news/catalogueTransport.ts`: JSON HTTPS com timeout de 10 segundos, limite conferido de 512 KiB, credenciais omitidas e validação antes do uso. O MIME text/plain é permitido apenas no endereço GitHub Raw conhecido. O limite do corpo é conferido após a leitura, sem prometer limite de memória do transporte nativo.
- `src/services/news/newsCatalogueStore.ts`: snapshot inicial real, AsyncStorage versionado próprio, última verificação, proteção contra regressão de revisão e perda de tombstones, controle de concorrência e falhas recuperáveis. Verifica atualização após seis horas do último sucesso; ação manual mantém intervalo mínimo de 30 segundos.
- Cache inválido é preservado. Atualização manual só repara o armazenamento depois de salvar os bytes antigos em chave de backup; se não conseguir salvar, mantém aviso e dados em memória. Não limpa chaves de lembretes.
- `NewsProvider` no layout raiz compartilha estado entre feed e detalhe e consulta atualizações na abertura e retorno ao primeiro plano.
- `RealNewsScreen` e `RealArticleScreen`: feed com filtros, atualização manual/pull-to-refresh, datas e estados de falha/vazio/cache; detalhe com fonte, crédito, apresentação neutra e abertura por `Linking.openURL`, revalidando o endereço e eventual retirada antes de abrir. Categoria e posição do feed são preservadas no retorno.
- As telas demo foram separadas e só entram por injeção explícita nos testes históricos. Produção não retorna a conteúdo fictício quando a rede falha.
- Chips recebem estado acessível para web; os rótulos das abas podem quebrar linha para melhorar a apresentação com texto ampliado, sem limitar a escala global.

## Catálogo e responsabilidade editorial

`content/news/catalogue.json` contém a seleção inicial de 12 referências de duas fontes. `editorial.json` registra rastreabilidade e revisão humana pendente. As descrições indicam acesso à publicação original; não reproduzem corpo, imagens ou orientações clínicas geradas. Conferência automatizada de origem/metadados não é aprovação editorial humana nem validação clínica.

O app consulta `https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json`, com substituição opcional por `EXPO_PUBLIC_NEWS_CATALOGUE_URL`. A branch de conteúdo já havia sido publicada separadamente; este commit entrega o código do app, sem atualizar o catálogo remoto automaticamente.

`npm run news:validate` verifica estrutura e rastreabilidade, integra validate/CI e oferece `--require-human-review` para bloquear aceite enquanto houver registros pendentes. A operação de atualização/retirada está em `content/news/README.md`: revisar fonte e direitos, manter IDs, elevar revisão, conservar tombstones, validar e publicar somente conteúdo aprovado pelo fluxo autorizado.

## Descoberta diária

A frequência diária foi definida por Ana. `scripts/news/collect.py` usa Python padrão, sem pacotes adicionais e sem dependência Python no app. Consulta RSS Saúde da Agência Brasil e os feeds mensais do Ministério (mês atual e anterior em Brasília), aceitando RSS/RDF/Atom e rejeitando pastas, URLs externas, datas inválidas/futuras, XML inválido e declarações proibidas.

O feed geral do Ministério retornou pastas; a implementação usa os feeds mensais comprovados. Eles têm janela limitada e não garantem receber todas as notícias/correções. Desaparecer do feed não significa retirada. O coletor extrai somente título, data e URL, normaliza duplicatas, mantém IDs estáveis e sinaliza diferenças para revisão.

`.github/workflows/news-daily.yml` prepara execução às 09h17 UTC / 06h17 de Brasília e execução manual. O job possui apenas leitura e salva `candidates.json` como artefato por 30 dias. Uma fonte com erro não descarta resultados das outras; o relatório parcial é salvo e a execução termina com erro visível.

A coleta não cria commit/PR nem publica catálogo. Todas as candidatas ficam pendentes de revisão. O agendamento só poderá funcionar depois que o workflow chegar à branch padrão com Actions habilitado; enviar esta branch de funcionalidade não ativa o cron. Na coleta real documentada em 30/11 foram encontradas 39 candidatas, preservadas como evidência sem promoção ao catálogo.

## Validação e limites

Executado novamente em 01/12, antes do commit:

- `npm run validate`: aprovado, incluindo catálogo, oito testes do coletor, lint, TypeScript e 92 testes Jest em 16 suítes.
- Cobertura global: 87,34% statements, 83,51% branches, 85,10% functions e 91,05% lines; meta de 70% preservada.
- `npm run doctor` com rede: 20/20 checks aprovados.
- `git diff --check`: sem erros.

Evidências anteriores preservadas: consulta pública do catálogo e feeds, coleta real, fluxo web e capturas, exportações Metro Android/web. Dependências foram alinhadas dentro do SDK 58, com package.json/lockfile juntos, sem excluir checks. Exportação Metro não comprova APK, instalação ou E2E Android.

Ana informou em 01/12 que o acesso pelo QR code deu certo e que gostou do resultado. Isso registra uma avaliação inicial positiva; não confirma execução de cada cenário do roteiro, revisão editorial ou validação completa de acessibilidade.

Permanecem pendentes: revisão humana da seleção e candidatas, responsável/substituto pela manutenção, ensaio de revisão/publicação, roteiro Android completo (offline, navegador/retorno, TalkBack e texto ampliado), Maestro, build APK e checks remotos associados a uma futura PR. A instalação reportou 27 vulnerabilidades moderadas, sem auditoria individual ou correção forçada neste escopo.

## Como reproduzir

```bash
npm ci
npm run doctor
npm run validate
npx expo start --go --lan
```

Para as ferramentas locais de coleta/testes, usar Python 3.12 ou superior. Para descobrir candidatas sem publicar:

```bash
npm run news:collect -- --output /tmp/infovida-news-review/candidates.json
```

Ver [operação editorial](../../content/news/README.md), [roteiro Android](PRD-016-android-checklist.md), [incremento diário](PRD-016-coleta-diaria.md) e [PRD-016](../prd/parcialmente-implementados/PRD-016-noticias-reais-curadoria.md).
