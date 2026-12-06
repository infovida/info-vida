# PR #21 — revisão e conflitos de Emergência — 06/12/2026

Ana autorizou revisar, corrigir conflitos/problemas e enviar ajustes na mesma
branch do PR. Revisão do head original `31ed2233a22c77bdf7f7197e7bd94f7cb1e25af7`;
base incorporada: main `8378a94913eaefe27bb830f6566eb11dd4464e6e`.
Trabalho em `/tmp/infovida-pr21-review-20261206`, preservando os arquivos locais
da main. Sem merge remoto ou publicação do app.

## Achados e correções

| Prioridade | Achado | Correção |
| --- | --- | --- |
| P1 | Procedimentos clínicos e sintomas não revisados publicados no runtime, apesar de `under_review` | Rascunho preservado em `docs/reference/figma-make/emergency.draft.md`, fora do runtime. Títulos/accordions mantidos com aviso; sem descrições operacionais ou passos clínicos |
| P1 | `canOpenURL(tel:)` podia impedir abertura por restrições de consultas de pacotes/esquemas | Serviço separado em `src/services/emergencyDialer.ts`, tentativa explícita de `Linking.openURL`, erro recuperável e whitelist de contatos prontos; sem permissão de chamada direta |
| P2 | Falha no discador aparecia no topo da tela, potencialmente fora da área visível | Erro associado ao card tocado, número selecionável e tentativa novamente; toques repetidos bloqueados durante abertura |
| P2 | Metadados declaravam revisão em 27/10 sem evidência anexada | Substituídos por `sourceCheckedAt` em 06/12, conferência técnica das fontes, sem alegar revisão clínica/humana |
| P2 | PRD marcado integralmente implementado e testes antigos asseguravam exposição de instruções não revisadas | PRD-012 parcialmente implementado; critérios, aceite visual e aprovação editorial separados. Testes verificam bloqueio do rascunho, expansão, falhas e duplicidade |
| Integração | Índice dos PRDs conflitado/truncado e alterações incidentais de lock/mocks | Índice completo da main preservado, com estado parcial de Emergência. Lockfile e `tests/setup.ts` restaurados da main; mantidos Perfil, Quiz, Actions e patches Expo; removido comando solto inserido no PRD de Perfil |
| Integração | Smoke esperava a antiga aba provisória | Verifica contatos e expansão do conteúdo pendente, sem tocar em números reais nem iniciar chamadas |

Cards mantêm paleta/gradientes da implementação do colega. Adicionada proteção
compartilhada de contraste ao texto branco de gradientes; card de contato quebra
em coluna também com fonte ampliada. Isso não constitui aceite visual em aparelho.

## Fontes e limites editoriais

- [Defesa Civil de MS — contatos](https://www.defesacivil.ms.gov.br/fale-conosco/perguntas-frequentes/10-quais-sao-os-numeros-de-emergencia/): correspondência dos números com os serviços.
- [SIDS de Minas Gerais — atendimento policial e bombeiros](https://www.sids.mg.gov.br/informacoes-e-servicos/atendimento-emergencias-policiais-e-bombeiro.html): referência estadual oficial.
- [Ministério da Saúde — SAMU](https://www.gov.br/saude/pt-br/composicao/saes/samu-192): referência institucional do serviço.
- Apoio emocional conferido no diretório de serviços disponibilizado pela ferramenta de helplines desta sessão; preservados contato e site institucional do catálogo. Não foi realizado contato telefônico.
- [React Native 0.88 — Linking](https://reactnative.dev/docs/linking): limitações de `canOpenURL` por consultas de pacotes no Android e esquemas no iOS; `openURL` rejeita quando não é possível abrir.

Conferir contatos não aprova procedimentos. Permanecem revisão editorial humana,
fontes/versões e responsáveis pelos conteúdos clínicos. Não foi criada recomendação
clínica nova nem marcada a aprovação pendente como concluída.

## Validação

Testes direcionados de Emergência e navegação inicial: **16 aprovados**. Os novos
testes cobrem cada contato, número fora do catálogo, erro/repetição, abertura
concorrente, contato pendente, ausência de instruções não revisadas e accordions.
Todas as aberturas de telefone são mockadas; nenhuma ligação real é executada.

`npm run doctor` com rede: **20/20 aprovado**. Dependências concretas da main
reutilizadas por symlink no clone; nenhuma dependência foi adicionada e o lockfile
final é o da main. `npm run validate` aprovado: catálogo, 8 testes Python, lint
sem avisos, TypeScript e **119 testes Jest/20 suítes**. Cobertura: 86,30%
statements, 82,07% branches, 85,85% functions e 90,02% lines. YAML Maestro,
links locais do índice/PRD/registro e `git diff --check` conferidos.

A primeira execução dos testes encontrou quota de disco excedida e isolamento
insuficiente de mocks de Linking. Dependências reinstaláveis de três worktrees
temporárias antigas foram removidas com autorização; mocks são limpos por teste.
Um teste com Promise pendente revelou que o callback retornava sua Promise para
o disparador de evento; o callback da UI agora dispara a ação sem retornar a espera,
mantendo estado ocupado e tratamento de falha dentro da tela.

Sem instalação limpa nesta cópia, build APK/EAS, Maestro local, discador físico,
TalkBack, screenshots comparativas ou fonte 200% nativa. O CI/E2E remoto do novo
head deve ser conferido após o push. Registros originais do autor são históricos.
