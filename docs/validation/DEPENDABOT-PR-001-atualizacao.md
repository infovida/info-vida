# PR 1 — setup-node v7 sobre a base de notícias

Atualização de 01/12/2026 autorizada por Ana após revisão. Incorpora 33db358 preservando o histórico do Dependabot e os ajustes Expo atuais. Não usa force push. A main ainda não contém notícias; a PR depende dessa integração para ficar restrita à manutenção da Action no diff final.

setup-node v7 está em CI, E2E e Build EAS, mantendo node-version: 22 e cache npm. O runtime Node 24 interno à Action não altera a versão Node configurada para executar npm no projeto. O workflow de coleta diária usa apenas Python e não recebeu setup-node desnecessário. Gatilhos e permissões permanecem. Não houve execução EAS ou publicação do app.

Validação: YAML dos quatro workflows parseado; todas as referências setup-node verificadas em v7 e node-version 22 preservado. Código de src/, app/, testes, package.json e lockfile idêntico ao commit 33db358 e à combinação validada na atualização da PR 3 (validate com 92 testes Jest/16 suítes, oito testes Python, lint e TypeScript; Doctor 20/20). Não se afirma execução local da Action. Diff-check sobre origin/main aprovado. CI/E2E devem concluir no novo head após o push.
