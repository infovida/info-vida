# PRD-016 — Incremento 1: domínio e serviços

Data: 26/11/2026. Branch: `feature/noticias-reais`.
Base: `4efae9751404b9e6450261c36445efaec1f2d40c`.

## Entrega local

- Modelo discriminado `real-news`, separado de `Article`/fixtures existentes.
- Validação integral de schema, IDs, categorias, fonte, URL, datas civis e duplicatas; ordenação e filtros puros.
- Registro inicial de fontes restrito a caminhos de notícias de Saúde da Agência Brasil e do Ministério da Saúde.
- Transporte JSON sem credenciais, com timeout/cancelamento, validação de MIME e limite de resposta (512 KiB, conferido após download quando não há tamanho anunciado).
- Store com snapshot injetado, cache versionado, cópias defensivas, atualização a cada seis horas, repetição manual limitada a 30 segundos e deduplicação de consultas concorrentes.
- Falha de rede preserva catálogo; falha de escrita preserva dados remotos em memória com aviso; cache ilegível permanece intacto.
- Revisões não regridem nem mudam conteúdo sem novo número. Retiradas não podem ser eliminadas por revisão seguinte ou snapshot embarcado mais novo inconsistente.
- Consulta por ID distingue item encontrado, retirada, ausência confirmada e indisponibilidade.

## Evidências e histórico de execução

A primeira execução de `npm run validate` parou no lint por dependências locais ausentes (`AsyncStorage` e `expo-notifications`, já presentes no lockfile). O primeiro `npm ci` e Doctor no sandbox falharam por DNS (`EAI_AGAIN`); foram repetidos com rede autorizada. Uma tentativa de typecheck enquanto a reinstalação estava incompleta retornou `tsc: not found`; não é evidência de erro TypeScript. Doctor também foi tentado antes de a instalação terminar e falhou ao carregar a configuração Expo; resultado final deve ser considerado separadamente abaixo.

### Resultado final

- `npm ci` com rede autorizada passou: 1.293 pacotes instalados, lockfile preservado. O audit automático informou 32 ocorrências moderadas; não houve correção automática ou revisão individual dessas ocorrências neste incremento.
- Corrigida a tipagem do transporte injetável nos testes para evitar conflito entre overloads de fetch DOM/React Native.
- A instalação revelou tipos locais antigos do Expo Router sem a rota de lembretes já existente. Regeneradas as declarações em `.expo/types` usando `regenerateDeclarations` do módulo de typed routes efetivamente instalado, com `EXPO_ROUTER_APP_ROOT` apontando para `app`. Nenhuma rota ou definição de tipos versionada foi alterada.
- `npm run validate` passou: lint sem avisos, TypeScript sem erros e **86 testes em 15 suítes** (13 testes novos no incremento). Cobertura global: 87,68% statements, 83,67% branches, 86,26% functions e 91,25% lines. Domínio novo: 100% das linhas; serviços de notícias: 98,68% das linhas.
- `npm run doctor`, repetido com rede após a instalação, executou e passou em **19/20 checks**. O check de compatibilidade apontou nove pacotes da base abaixo dos esperados: `react-native-safe-area-context` ~5.11.1 (instalado 5.10.1), `expo` ~58.0.26 (58.0.22), `expo-constants` ~58.0.16 (58.0.14), `expo-dev-client` ~58.0.21 (58.0.18), `expo-linking` ~58.0.17 (58.0.15), `expo-notifications` ~58.1.9 (58.1.7), `expo-router` ~58.0.32 (58.0.29), `expo-status-bar` ~58.0.5 (58.0.4) e `jest-expo` ~58.0.15 (58.0.13). Isso exige estabilização em incremento próprio; não houve exclusão de pacotes do Doctor nem atualização do lockfile para ocultar a falha.
- `git diff --check` e conferência de links relativos dos documentos alterados passaram.

O incremento não satisfaz sozinho o aceite funcional NR01–NR14. Os testes demonstram domínio/serviços isolados; não provam rede no aparelho ou funcionamento do catálogo real.

## Limites e próximos passos

O app continua exibindo notícias demo. Não há snapshot real revisado, catálogo editorial, ferramenta de publicação, endpoint hospedado, ligação do store ao AsyncStorage/provider/telas nem leitura externa funcional neste incremento. São entregas pendentes do PRD-016, não recursos concluídos.

Sem mudança em dependências, rotas ou apresentação. Não houve teste Android, TalkBack, fonte ampliada, Maestro, APK, exportação Metro, publicação, commit, push ou PR. A branch foi criada a pedido da usuária; alterações documentais anteriores foram preservadas.
