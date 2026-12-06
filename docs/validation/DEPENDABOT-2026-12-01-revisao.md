# Revisão das PRs Dependabot — 01/12/2026

> Registro histórico de 01/12/2026, anterior à integração das PRs. Notícias foram integradas pela PR #16 (`8a41552`) e as Actions pelas PRs #2, #3 e #1, até `f0c9b51`. As recomendações e estados de checks abaixo descrevem aquela consulta; não representam pendências atuais. O estado atual de fechamento das demais PRs não foi consultado nesta entrega.

Pedido de Ana: reavaliar atualizações segundo o projeto atual e identificar o que faz sentido aceitar, adiar ou rejeitar. **Revisão consultiva: nenhuma PR foi aprovada, comentada, fechada ou mesclada remotamente.** Nenhuma dependência ou workflow foi alterado nesta revisão.

## Base e método

Repositório `infovida/info-vida`; oito PRs abertas do Dependabot na consulta de 01/12. Diffs de todas foram inspecionados, assim como os check-runs de cada head e os logs dos oito jobs de qualidade com falha. O conector reconheceu o repositório, mas não retornou as PRs na busca; listagem/diffs/check-runs foram obtidos pela API pública, e logs pelo conector GitHub. Não foram usados os estados antigos do PRD-001 como se fossem atuais.

Comparação com duas bases distintas:

- `main`: `4efae9751404b9e6450261c36445efaec1f2d40c`, anterior às notícias.
- Código entregue: `feature/noticias-reais`, `33db3581b6c992943a251fd559d3fbcaab521bb9`. Contém alinhamento coordenado Expo e a nova coleta diária; ainda não integrado à main na consulta.

Lockfile desta entrega: Expo 58.1.0, Constants 58.0.16, React/react-dom 19.3.0, AsyncStorage 2.2.0 e safe-area-context 5.11.1. `node_modules/expo/bundledNativeModules.json` confirma para SDK 58: Constants ~58.0.16, React/react-dom 19.3.0, AsyncStorage 2.2.0 e safe-area-context ~5.11.1. Constants tem faixa ~58.0.13 no manifesto, que permite o patch 58.0.16 efetivamente instalado; ler só o package.json daria conclusão incompleta.

O snapshot de números, heads completos, arquivos, checks, datas e versões está em [evidências estruturadas](DEPENDABOT-2026-12-01-evidencias.json).

## Achados e recomendações

| PR | Proposta | Recomendação | Motivo específico |
| --- | --- | --- | --- |
| [12](https://github.com/infovida/info-vida/pull/12) | AsyncStorage 2.2.0 → 3.1.1 | Rejeitar o upgrade isolado para a entrega atual; manter 2.2.0 | Doctor do próprio PR acusa major incompatível: esperado 2.2.0, encontrado 3.1.1. O pacote agora atende lembretes persistentes e cache de notícias; mudança nativa exige migração e comprovação de dados/Expo Go. |
| [9](https://github.com/infovida/info-vida/pull/9) | React + react-dom 19.3.0 → 19.3.1 | Adiar/rejeitar esta proposta enquanto o SDK atual exigir 19.3.0 | O agrupamento está correto, mas Doctor bloqueia precisamente os dois patches. A release 19.3.1 anuncia melhoria no protocolo de React Server Components, sem ganho demonstrado para os fluxos atuais do app. Reavaliar ao mudar o conjunto suportado pelo Expo ou surgir correção de segurança aplicável. |
| [13](https://github.com/infovida/info-vida/pull/13) | Expo 58.0.22 → 58.0.23 | Encerrar como substituída depois de integrar notícias | A branch entregue já usa 58.1.0 com conjunto alinhado e Doctor 20/20. A PR antiga deixa cinco outros pacotes desalinhados; o bump isolado não estabiliza o conjunto. |
| [14](https://github.com/infovida/info-vida/pull/14) | Constants resolvido 58.0.14 → 58.0.15; faixa do manifesto ~58.0.13 → ~58.0.15 | Encerrar como substituída depois de integrar notícias | O lockfile entregue já resolve 58.0.16, esperado pelo SDK instalado. Reaplicar o lock antigo não acrescenta benefício. |
| [15](https://github.com/infovida/info-vida/pull/15) | safe-area-context 5.10.1 → 5.11.1 | Encerrar como incorporada depois de integrar notícias | Atualização útil para a UI e compatível, mas a mesma versão já está na entrega de notícias; não é uma dependência dispensável. |
| [3](https://github.com/infovida/info-vida/pull/3) | upload-artifact v4 → v7 | Manter e priorizar; atualizar base e obter checks completos verdes | O log alerta sobre runtime Node 20 da v4 depreciado. A v7 já enviou um artefato Maestro real nessa PR; também atende cobertura, diagnósticos e os novos relatórios de notícias. |
| [2](https://github.com/infovida/info-vida/pull/2) | checkout v5 → v7 | Manter como manutenção útil, condicionada a rebase/checks | A release melhora proteção em contextos privilegiados e atualiza dependências internas. Nossos gatilhos atuais são pull_request, push, schedule e dispatch, sem pull_request_target/workflow_run. A falha antiga do CI está no Doctor, não no checkout. |
| [1](https://github.com/infovida/info-vida/pull/1) | setup-node v5 → v7 | Manter como manutenção de menor urgência, condicionada a rebase/checks | Há manutenção de cache/dependências internas. Não é requisito para o app funcionar nem para instalar Node 22. As versões v5 e v7 da action usam runtime Node 24; isso não muda o node-version: 22 do projeto. |

### 1. AsyncStorage: rejeitar a PR não é remover armazenamento

É infraestrutura utilizada de verdade: `src/features/reminders/localReminderRepository.ts` e `src/services/news/productionNewsStore.ts` usam armazenamento persistente. O SDK 58/Expo Go atual prevê 2.2.0. A major v3 altera APIs e arquitetura de armazenamento, embora preserve um export default compatível com storage v1/v2 para facilitar a transição. Portanto **não há prova de que todo getItem/setItem deixaria de funcionar**; o bloqueio demonstrado é o conjunto nativo/SDK e a falta de aceite da migração.

O [E2E da PR 12](https://github.com/infovida/info-vida/actions/runs/41309045582/job/124855396770) passou build e fluxo Maestro. Isso é evidência favorável para aquele APK/base, mas não comprova Expo Go, migração/reinício com lembretes existentes nem o cache de notícias, que ainda não estava nessa base. O [CI](https://github.com/infovida/info-vida/actions/runs/41309045580/job/124855396838) falha em Doctor exclusivamente por 3.1.1 versus 2.2.0. Não desativar o check para aceitar a PR.

Referências primárias: [breaking changes v3](https://github.com/react-native-async-storage/async-storage/releases/tag/@react-native-async-storage%2Fasync-storage@3.0.0), [release 3.1.1](https://github.com/react-native-async-storage/async-storage/releases/tag/@react-native-async-storage%2Fasync-storage@3.1.1). Uma migração futura requer SDK compatível, leitura de dados antigos, escrita/reinício, recuperação de falha e validação nativa.

### 2. React: patch agrupado ainda precisa respeitar a matriz do SDK

O [CI da PR 9](https://github.com/infovida/info-vida/actions/runs/41231520278/job/124626544493) chegou ao Doctor e falhou por React/react-dom 19.3.1, quando ambos eram esperados em 19.3.0. Não é a mesma falha de instalação que existia nas antigas PRs individuais 5/7. O agrupamento resolveu aquele problema específico, mas não o aceite Expo.

A [release oficial 19.3.1](https://github.com/react/react/releases/tag/v19.3.1) lista melhoria de protocolo RSC. Não há backend RSC implementado nos fluxos atuais de notícias, quiz e lembretes; deduzimos baixo benefício imediato para este escopo. Isso não é auditoria de segurança completa de React. Não remover react-dom só porque o foco inclui Android: a equipe usa exportação e validação web.

### 3. Expo/Constants/safe area: atualizações úteis já tratadas em conjunto

As três PRs têm Maestro verde, mas CI vermelho por outros pacotes Expo defasados. Logs:

- [PR 13](https://github.com/infovida/info-vida/actions/runs/42482339845/job/128736791359): Doctor 19/20; cinco pacotes restantes, entre eles safe-area-context 5.10.1 versus ~5.11.1.
- [PR 14](https://github.com/infovida/info-vida/actions/runs/42482353530/job/128736834913): Doctor 19/20; seis pacotes restantes.
- [PR 15](https://github.com/infovida/info-vida/actions/runs/42482377593/job/128736910065): Doctor 19/20; seis pacotes restantes.

Esses vermelhos não demonstram defeito da biblioteca atualizada. A versão final de notícias já foi validada com o conjunto alinhado; as PRs individuais passam a ser redundantes depois que essa entrega entrar na main. Antes disso, main ainda não contém os ajustes; não confundir substituição planejada com merge já realizado.

### 4. Actions: manter manutenção do CI e da coleta

Todas as PRs de Actions falham no Doctor antes de lint/TypeScript/Jest; não há CI completo verde para aprová-las imediatamente.

- [PR 1 / CI](https://github.com/infovida/info-vida/actions/runs/40246926808/job/121330345478) e [PR 2 / CI](https://github.com/infovida/info-vida/actions/runs/40246935322/job/121330371656): Doctor 18/20, com campo newArchEnabled e peers expo-constants/expo-linking ausentes na base antiga. Esses problemas já foram tratados na evolução do app. Os E2Es antigos também falharam; não atribuir automaticamente à action.
- [PR 3 / CI](https://github.com/infovida/info-vida/actions/runs/40861846490/job/123406800684): Doctor 19/20 por sete versões antigas do conjunto Expo. Não houve cobertura para enviar porque os testes não chegaram a rodar.
- [PR 3 / E2E](https://github.com/infovida/info-vida/actions/runs/40861846418/job/123406799934): 1/1 fluxo Maestro passou e upload-artifact v7 enviou artefato real de 2.257 bytes (ID 12892647308). Isso é mais forte que uma etapa verde com nenhum arquivo.

O [action.yml do upload v7](https://github.com/actions/upload-artifact/blob/v7/action.yml) mantém archive: true por padrão, compatível com as pastas atuais. Não mudar para arquivo sem ZIP só porque existe a opção. A [release checkout v7](https://github.com/actions/checkout/releases/tag/v7.0.0) restringe contextos privilegiados que o projeto não usa. O [setup-node v5](https://github.com/actions/setup-node/blob/v5/action.yml) e [v7](https://github.com/actions/setup-node/blob/v7/action.yml) usam Node 24 internamente, separado do Node 22 instalado para npm.

Rebasear/refazer as alterações sobre a base atual antes de aceitar. A nova `.github/workflows/news-daily.yml` também usa checkout/upload: as PRs antigas não incluem esse arquivo, que ainda não existia. Completar a atualização nele, manter permissões mínimas, comprovar artefatos e obter CI/E2E verdes na combinação final. Não é necessário disparar EAS ou publicar aplicativo para revisar essas Actions.

## Ordem sugerida para decisões

1. Rejeitar a atualização isolada de AsyncStorage da PR 12 para manter SDK 58/Expo Go e persistência atual. Adiar/rejeitar PR 9 até suporte Expo, com reavaliação se houver segurança aplicável.
2. Revisar/integrar a entrega de notícias pelo processo próprio. Em seguida encerrar 13/14/15 como substituídas/incorporadas, mencionando o commit/PR que as substituiu.
3. Atualizar as branches das Actions sobre a base integrada, incluir o novo workflow diário e exigir checks da combinação final. Priorizar upload-artifact, depois checkout e setup-node.
4. Manter agrupamento React/react-dom e adiamento de majors ESLint/TypeScript já configurados. Considerar bloquear apenas major v3 de AsyncStorage enquanto não houver migração aprovada; não ignorar permanentemente a dependência ou alertas de segurança. Expo e módulos nativos devem ser atualizados como conjunto validado por expo install --check, Doctor e testes.

## Limites desta revisão

Não foram executados novos installs/testes nas oito branches, atualizações de pacotes, rebase, rerun de workflows, build ou migração de dados. Foram inspecionados diffs, matrizes locais e evidências remotas existentes de cada head, além das releases primárias. A validação do commit de notícias (92 testes Jest, oito testes do coletor e Doctor 20/20 em 01/12) é evidência da base entregue, não prova dos oito heads Dependabot. Nenhuma revisão/fechamento/merge remoto ou commit/push do relatório foi executado.

## Execução posterior autorizada

Após esta revisão, Ana autorizou aplicar as recomendações. As PRs 1/2/3 foram atualizadas e enviadas por Git/SSH. Fechamentos/comentários foram impedidos por erro 403 do conector; nenhuma PR foi fechada pelo agente. O [registro de execução](DEPENDABOT-2026-12-01-execucao.md) distingue os novos heads/checks do snapshot original acima.
