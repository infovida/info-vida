# Dependabot — execução das decisões, 01/12/2026

> Registro histórico de 01/12/2026, anterior à integração das PRs. Notícias foram integradas pela PR #16 (`8a41552`) e as Actions pelas PRs #2, #3 e #1, até `f0c9b51`. As recomendações e estados de checks abaixo descrevem aquela consulta; não representam pendências atuais. O estado atual de fechamento das demais PRs não foi consultado nesta entrega.

Ana autorizou aplicar as recomendações da revisão. Foi tentado comentar e fechar a PR 12 pelo conector GitHub; ambas as operações retornaram HTTP 403 `Resource not accessible by integration`. Nenhuma PR foi fechada por essas chamadas. A PR 9 também permanece aberta. Ana informou depois que não é a dona do repositório e pediu a lista de fechamentos para encaminhar ao responsável.

## Fechamentos a cargo do responsável

- Agora: PR 12 (AsyncStorage 3.1.1 fora do conjunto SDK 58/Expo Go, com migração nativa/persistência não aprovada) e PR 9 (React/react-dom 19.3.1 fora do conjunto esperado 19.3.0).
- Depois de integrar notícias à main: PRs 13 (Expo), 14 (Constants) e 15 (safe area), substituídas pelo alinhamento coordenado do commit 33db358. Consulta da main confirmou que ela ainda não contém notícias; não declarar essa substituição como integrada antes do merge.
- Manter: PRs 1/2/3, atualizadas por Git/SSH conforme abaixo.

## Implementação das Actions

Foi usado clone isolado em `/tmp/infovida-dependabot-20261201`, preservando checkout principal e os arquivos locais da revisão. Cada branch recebeu merge da entrega de notícias 33db358, sem reescrever histórico, sem force push e sem mesclar na main. Como main ainda não contém notícias, as três PRs passam a incluir essa base e dependem da integração dela para apresentar o diff final restrito à manutenção da Action.

| PR | Novo head enviado | Alterações da Action |
| --- | --- | --- |
| [3](https://github.com/infovida/info-vida/pull/3) | `a2fe90285a583eea3813198daad0d72346faf012` | upload-artifact v7 em CI/E2E e agora também news-daily; preservados nome, path, retenção, ZIP padrão e permissões |
| [2](https://github.com/infovida/info-vida/pull/2) | `840af527dddc419bbbb5ae389a7771ecad2689ae` | checkout v7 em CI/E2E/EAS e agora também news-daily; eventos/permissões preservados |
| [1](https://github.com/infovida/info-vida/pull/1) | `8bc25955b00bfeece2ad67b79f32ef8f735076cd` | setup-node v7 em CI/E2E/EAS; Node 22 e cache npm preservados; não foi adicionado Node à coleta que só usa Python |

Cada branch contém registro específico em `docs/validation/DEPENDABOT-PR-00N-atualizacao.md`. Pushes confirmados pelo Git. Não houve execução EAS, publicação do app ou ativação do cron na branch padrão.

## Validações

No clone da PR 3 atualizado: `npm run validate` passou com catálogo, oito testes Python, lint, TypeScript e 92 testes Jest em 16 suítes. `npm run doctor` com rede passou 20/20. Foram reutilizadas as dependências instaladas do mesmo lockfile por symlink temporário; não é evidência de npm ci limpo local. O symlink não foi adicionado ao Git. A execução Jest no clone demorou 94,489 s, sem mudança de checks ou timeouts.

Para PRs 1/2 foi conferida identidade de src/, app/, tests/, package.json e package-lock.json com 33db358 e com o runtime validado acima; os testes locais não foram repetidos por mudanças apenas em YAML/documentação. Os quatro workflows foram parseados com js-yaml, conferindo semanticamente as referências esperadas e, no setup-node, Node 22. Não se afirma que Actions hospedadas foram executadas localmente.

Diff-check sobre origin/main passou nas três combinações. O check do índice durante o merge da PR 3 apontou uma linha em branco no EOF de src/domain/reminders.ts herdada do histórico anterior da main; o diff efetivo contra main não modifica esse arquivo e passou. Não foi alterado código de lembretes nem ignorado check de CI.

## Estado remoto consultado após os envios

- PR 3: [CI aprovado](https://github.com/infovida/info-vida/actions/runs/46673510458); [E2E Android em execução](https://github.com/infovida/info-vida/actions/runs/46673510426).
- PR 2: [CI aprovado](https://github.com/infovida/info-vida/actions/runs/46673761216); [E2E Android em execução](https://github.com/infovida/info-vida/actions/runs/46673761142).
- PR 1: [CI em execução](https://github.com/infovida/info-vida/actions/runs/46674010400); [E2E Android em execução](https://github.com/infovida/info-vida/actions/runs/46674010183).

Este é um snapshot pós-push. Não há aprovação final nem merge automático; confirmar conclusão dos jobs no head indicado. O workflow diário de coleta não foi disparado e a combinação das três Actions juntas ainda precisa ser validada ao integrar as PRs. Não houve novo APK/E2E local ou revisão editorial.
