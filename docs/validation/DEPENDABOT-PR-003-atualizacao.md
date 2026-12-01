# PR 3 — upload-artifact v7 sobre a base de notícias

Atualização de 01/12/2026 autorizada por Ana após revisão das PRs. A branch incorpora a entrega de notícias 33db358 para eliminar o conjunto Expo antigo e validar o upload com os workflows atuais. O merge preserva o histórico do Dependabot, sem force push.

Além de CI e E2E já alterados pela PR original, news-daily.yml passa a usar upload-artifact v7. Nomes, paths, retenção e permissões foram preservados; archive continua no padrão true. Não há mudança de SDK, React ou armazenamento nesta atualização.

A main ainda não contém a entrega de notícias. Esta PR depende dessa integração para ficar restrita à atualização da Action no diff final. Não houve merge na main nem execução do workflow EAS. O cron diário continua dependendo de o workflow chegar à branch padrão.

Validação local: npm run validate aprovado (catálogo, oito testes Python, lint, TypeScript e 92 testes Jest/16 suítes); npm run doctor com rede aprovado 20/20; YAML dos quatro workflows parseado e ausência de upload-artifact v4 conferida; git diff --check aprovado. Dependências do lockfile não foram alteradas.

CI/E2E precisam concluir no novo head após o push; resultados anteriores da PR não são aprovação desta combinação. Não houve novo build APK ou execução EAS nesta validação local.
