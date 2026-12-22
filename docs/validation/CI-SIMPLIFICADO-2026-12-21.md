# CI simplificado — 21/12/2026

Ana autorizou implementar os passos propostos após falhas no PR #30. Base local
e remota conferida: 34a2587, branch feature/recompensas-revisadas-2026-12-21.
Escopo registrado no PRD-002 antes da alteração.

## Entrega

CI automático mantém eventos PR/main, push/main e acrescenta disparo manual.
Qualidade usa npm ci e validate completo; compatibilidade Expo executa em job
independente, com instalação própria. Ambos falham normalmente em caso de erro.
A cobertura global de 70% foi preservada, sem continue-on-error ou exclusões
de dependências do Doctor. validate para no primeiro erro, identificável no log.

E2E Android passa a workflow_dispatch apenas, durante estabilização. Todos os
passos de build, Maestro, asserções, limites e artefatos permanecem. O requisito
manual antes de integrar mudanças nativas/navegação e antes de distribuir foi
documentado em CONTRIBUTING e docs/CI.md, incluindo a seleção do ref correto.
Isso reduz cobertura automática por PR; o revisor deve exigir evidência do SHA.
Nenhum ruleset/proteção remota foi alterado.

CI/Android/EAS usam Ubuntu 24.04 e Node por .nvmrc (22.13.0). Maestro fixado em
2.14.0, com --version registrado. Doctor fixado em 1.21.9, não interativo.
As versões principais existentes das Actions e a linha Python 3.12 foram
preservadas. Build EAS continua manual; não equivale a publicação automática.

## Verificações executadas

- npm run validate: aprovado. Catálogo, oito testes Python do coletor, cinco
  testes Python do runner CI, lint, TypeScript e 157 testes Jest/27 suítes.
- Parser YAML local conferiu os três workflows alterados, eventos, jobs sem
  dependência entre si, versões, ausência de continue-on-error e chamadas de
  validate/Doctor. Todos os comandos run passaram em bash -n.
- Confirmado que validate e .maestro/smoke.yaml não foram alterados.
- git diff --check: aprovado.
- Execução local com Node 24.21.0; Node 22.13.0/Ubuntu 24.04 serão exercitados
  nos próximos runs remotos. Não se declara execução local no ambiente do runner.
- Doctor fixado não concluiu no limite local de 30 segundos; rede/DNS de shell
  permanece indisponível. Não declarado aprovado.
- Actions remoto, Android manual, APK/EAS, aparelho físico e inspeção visual
  não executados para este novo commit.

## Pendência preservada

Tentativa de alinhar expo ~58.1.4, expo-router ~58.1.1, expo-dev-client ~58.0.23
e expo-notifications ~58.1.12 falhou com ENOTCACHED. Manifesto e lockfile dessas
dependências não foram alterados. Só o script doctor mudou em package.json.
A separação dos jobs não corrige essa incompatibilidade; o job Expo continua
exigido pela revisão e pode falhar até o alinhamento com rede. Comandos no guia.
