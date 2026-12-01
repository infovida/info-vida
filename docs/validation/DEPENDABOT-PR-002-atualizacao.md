# PR 2 — checkout v7 sobre a base de notícias

Atualização de 01/12/2026 autorizada por Ana após revisão. Incorpora 33db358 preservando o histórico do Dependabot, sem force push, para usar o conjunto Expo alinhado e os workflows atuais. A main ainda não contém notícias; esta PR depende dessa integração para apresentar apenas o diff de manutenção final.

A PR original atualiza checkout em CI, E2E e Build EAS. Esta atualização também cobre news-daily.yml. Mantém gatilhos pull_request/push/schedule/workflow_dispatch e permissões contents: read; não habilita pull_request_target/workflow_run nem allow-unsafe-pr-checkout. Não houve execução EAS nem publicação do app.

Validação: os quatro workflows foram parseados e todas as referências checkout verificadas em v7. Código de src/, app/, testes, package.json e lockfile é idêntico ao commit 33db358 e à combinação validada na atualização da PR 3 (validate com 92 testes Jest/16 suítes, oito testes Python, lint e TypeScript; Doctor 20/20). Não se afirma que a Action v7 foi executada localmente. Diff-check sobre origin/main aprovado. CI/E2E do novo head precisam concluir após push.
