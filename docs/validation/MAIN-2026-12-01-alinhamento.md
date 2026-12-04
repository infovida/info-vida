# Alinhamento da main — 01/12/2026

Pedido: atualizar a main local e conferir consonância com a implementação.

## Git e preservação

- `git fetch origin` seguido de `git merge --ff-only origin/main`: 470bff0 → f0c9b516e090721922186015307a67c964c4ad1e (merge remoto da PR #1).
- HEAD e origin/main idênticos ao término da sincronização. Sem commit, push, nova PR ou merge remoto nesta tarefa.
- Alterações anteriores em CONTINUIDADE/PRD-002 e os três registros locais DEPENDABOT preservados. Cópia prévia dos dois documentos em `/tmp/infovida-main-20261201-backup`.

## Consonância conferida

- Layout raiz conecta NewsProvider, QuizSessionProvider e RemindersProvider; rotas mantêm apresentação em src/features.
- NewsScreen usa RealNewsScreen; produção usa snapshot, AsyncStorage e catálogo GitHub Raw. Demo somente por injeção explícita.
- Lembretes possuem repositório AsyncStorage versionado e serviço expo-notifications. Central interna do PRD-015 continua pendente; não confundir os dois fluxos.
- Quiz permanece demo em memória; sem XP/progresso persistido. Emergência e Perfil continuam provisórios.
- Workflows CI/build/E2E usam setup-node v7; checkout/upload-artifact v7 preservados. Coleta diária já está na main, sem publicação automática.
- Corrigidos resumos que ainda declaravam storage indefinido, ausência de serviço nativo e envio do cron pendente. Preservados registros históricos e alterações locais anteriores.

## Validação desta revisão

| Verificação | Resultado |
| --- | --- |
| Catálogo editorial | r1, 12 referências, duas fontes; revisão humana pendente |
| Coletor Python | 8 testes aprovados |
| Lint e TypeScript | Aprovados |
| Jest | 92 testes, 16 suítes aprovadas |
| Cobertura global | Statements 87,34%; branches 83,51%; funções 85,10%; linhas 91,05% |
| Expo Doctor | 20/20 com rede; primeira tentativa no sandbox falhou por EAI_AGAIN |
| git diff --check | Aprovado |

Não executados: instalação limpa npm ci, npm audit, bundles Metro, build APK/EAS, Maestro, Android físico, TalkBack/fontScale e consulta de checks remotos/execuções do cron. Sem alteração de código funcional ou dependências. Aprovação editorial humana e comprovação nativa permanecem pendentes; resultados locais não equivalem a aceite de produto.
