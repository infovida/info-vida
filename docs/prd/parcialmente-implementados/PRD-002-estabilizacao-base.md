# PRD-002 — Estabilização da base e extração do Figma Make

**Estado atual:** Parcialmente implementado — estabilização local entregue; validação completa pendente.

Configuração, dependências, domínio e ajustes de CI entregues na main f0c9b51. Em 01/12/2026, catálogo, oito testes Python, lint, TypeScript e 92 testes Jest passaram. Instalação limpa, auditoria, CI remoto do head e smoke Android não foram reexecutados nesta revisão. Ver [alinhamento atual](../../validation/MAIN-2026-12-01-alinhamento.md) para Doctor e limites.

Os registros datados abaixo preservam o contexto de cada etapa. O [índice de PRDs](../README.md) consolida o estado atual.

Data: 27/10/2026. Registro original: alterações locais implementadas; na ocasião, validação Expo/Android pendente por indisponibilidade de dependências. Sem commit, push, PR ou alterações remotas.

## Objetivo e autorização

Após o PRD-001, Ana autorizou estabilizar a base da equipe e acrescentar material aproveitável do Figma Make. A proibição de publicar commits/PRs permanece. Esta fase prepara a implementação funcional; não implementa todas as telas do MVP.

## Organização

- `InfoVida/`: pasta definitiva de desenvolvimento, originada de InfoVida_github, com o mesmo `.git`, remote e histórico.
- `InfoVida_FigmaMake/`: nome corrigido da exportação web, preservada para referência até concluir as telas nativas. Não é a base de desenvolvimento do produto consolidado.
- A documentação passou a ficar em `InfoVida/docs/prd/`, sem cópia duplicada no diretório pai.

Não foi excluído o protótipo antes de concluir a migração. Não houve mudança nos destinos remotos Git. As telas do time foram mantidas. Não foram acrescentados pacotes de UI web ao Expo.

## Alterações implementadas

1. Remoção de `expo.newArchEnabled` do app.json, campo rejeitado no CI inspecionado.
2. Declaração direta de `expo-constants ~58.0.13` e `expo-linking ~58.0.14`, nas versões já resolvidas no lockfile da equipe. Lockfile atualizado e normalizado por `npm install --package-lock-only --offline --ignore-scripts --no-audit --no-fund` com sucesso. SDK Expo 58 mantido.
3. Faixa de Node alinhada à interseção dos engines dos pacotes Expo/RN instaláveis no lockfile. `.nvmrc` do time continua em 22.13.0; execução deste ambiente usa Node 24.21.0.
4. Cobertura Jest passa a incluir `src/`; limiar global de 70% preservado.
5. Domínio de lembretes portado sem DOM/localStorage/Notification. Geração de ID removida dessa camada: cabe à futura integração com plataforma. Mantidas validação, serialização e regras de recorrência, tomada e supressão de duplicação.
6. Modelo de questão e regras de quiz independentes de UI. Seleção Fisher–Yates substitui a ideia de embaralhar com sort aleatório; aceita fonte aleatória injetada e valida índices/quantidade. Não existe ainda persistência de tentativas.
7. Nove casos de lembretes adaptados para Jest e três testes de quiz adicionados. Os casos cobrem regras observáveis, sem acoplamento à futura interface.
8. Oito artigos e dezoito perguntas em seis categorias extraídos em JSONs de rascunho para `docs/reference/figma-make/`. Não são servidos como conteúdo validado. Imagens originais preservadas em `assets/figma-make/`; atribuições recebidas copiadas com aviso de revisão editorial e de direitos pendentes.
9. Dependabot agrupa patches/minors de React/react-dom. Majors de TypeScript/ESLint deixam de ser propostas automaticamente, até migração planejada. Isso não fecha PRs já existentes nem habilita automerge.
10. Workflow E2E passa a habilitar permissões KVM conforme documentação do android-emulator-runner e exigir aceleração. Maestro grava JUnit e diagnóstico em pasta explícita, incluindo logcat em caso de falha. Artefatos locais ignorados pelo Git. A alteração melhora execução/diagnóstico; não constitui prova de correção da falha remota original.
11. README orienta bootstrap com npm ci a partir do lockfile existente; ajustes de versões Expo ficam como operação intencional, não como alteração automática em cada clone.

## Validação e limitações

| Verificação | Resultado |
| --- | --- |
| Normalização do lockfile offline | Passou |
| Coerência package.json/lockfile/configuração | Passou |
| Estrutura dos JSONs e índices de respostas | Passou: 8 artigos, 6 categorias, 18 perguntas |
| Regras de lembretes e quiz | 12/12 passaram em America/Sao_Paulo e UTC usando runner do Node sobre o mesmo código |
| Jest/Expo, lint, typecheck e cobertura global | Não executados com sucesso: instalação completa indisponível |
| npm ci com rede | Bloqueado: EAI_AGAIN e DNS indisponível; ambiente declara rede de shell desativada |
| npm ci offline | Cache incompleto: ENOTCACHED para zod-validation-error 4.0.2 |
| Expo Doctor atual e auditoria de dependências | Pendentes de instalação/rede |
| Build, inicialização, smoke e inspeção visual Android/iOS | Pendentes; Maestro não está instalado neste ambiente |
| git diff --check | Passou |

Para testar as regras sem dependências, foram criadas cópias temporárias dos arquivos de teste em `/tmp`, trocando apenas o import do runner Jest para node:test e resolvendo o caminho do módulo TypeScript. Não substitui executar o preset Jest/Expo nem comprova cobertura global de 70%. O aviso de módulo ESM emitido por Node é específico desse executor temporário; o package.json não foi convertido para ESM, pois as configurações Expo/Jest do time usam CommonJS.

Não foi instalado pacote com --force/--legacy-peer-deps, não se aplicou audit fix, não se ignoraram falhas de qualidade e não foram disparados workflows remotos. A pasta node_modules pode estar incompleta após a tentativa de instalação; npm ci deve reconstruí-la quando houver acesso ao registry.

## Próxima execução com rede e Android

Na pasta `InfoVida`, com Node da faixa suportada:

```bash
npm ci
npm run doctor
npm run validate
npm audit
```

Se Doctor solicitar alinhamento adicional, revisar o resultado de `npx expo install --check` e ajustar pacote/lockfile em conjunto; não atualizar majors indiscriminadamente. Depois, executar o workflow E2E revisado ou build local equivalente com SDK Android/Java/Gradle e Maestro disponíveis. Examinar JUnit/logcat e artefatos antes de declarar o smoke corrigido.

Critério de conclusão da estabilização: instalação limpa, Doctor, lint, TypeScript, Jest com cobertura mínima e smoke Android passam na combinação final. Esse critério ainda não foi integralmente demonstrado neste ambiente.

Depois disso: implementar navegação/telas Expo, persistência e notificações, usando o domínio portado. Aprovação dos sete PRs permanece pendente; não houve review, merge ou fechamento nesta etapa. Arquivar a exportação web apenas após conferir migração funcional e visual com a equipe.

## Referências técnicas consultadas

- Dependências do Router: https://docs.expo.dev/router/installation/
- Preset Jest/Expo: https://docs.expo.dev/develop/unit-testing/
- KVM em runners Linux: https://github.com/ReactiveCircus/android-emulator-runner#running-hardware-accelerated-emulators-on-linux-runners
- Relatórios Maestro: https://docs.maestro.dev/maestro-flows/workspace-management/test-reports-and-artifacts

## Direção de produto confirmada por Ana — notícias

O objetivo principal do aplicativo é informativo. A aba inicial de notícias deverá,
futuramente, obter conteúdo por API (provedor e contrato ainda não definidos).
Até essa integração, usar exemplos explicitamente fictícios para demonstrar a
interface, com indicação visível de demonstração. Não apresentar os artigos
extraídos do protótipo como notícias atuais ou fontes verificadas. A visualização
dessa aba não depende de backend, chave de API ou autenticação nesta fase.

A tela Expo atual ainda é a tela de preparação da equipe (`app/index.tsx`). A
interface visual do Figma Make precisa ser portada antes de aparecer no app
nativo; executar o projeto não realiza essa migração automaticamente.

## Especificação das próximas telas

A documentação por tela está em [índice de PRDs](../README.md), com tokens,
rotas, estados, testes e critérios de aceite. A identidade visual vem da exportação
Figma Make. Regras novas de gamificação, entrada como visitante e central interna
estão identificadas como propostas; notícias fictícias e futura API são direção
confirmada por Ana. A criação destes PRDs não altera o estado de validação da base
nem implementa novas telas no runtime.

## Atualização posterior — implementação do PRD-003

As dependências locais passaram a estar disponíveis. Lint, tipos, Jest/cobertura e
exportações Metro Android/web foram executados durante a fundação visual. O
[registro atual](../../validation/PRD-003-validacao.md) complementa os limites do
levantamento original acima; não comprova teste visual ou E2E Android em aparelho.

## Resolução do conflito de Actions — 01/12/2026

Main 470bff0 já integra notícias, checkout v7 e upload-artifact v7. A própria PR #1 recebe a resolução com setup-node v7, preservando essas atualizações, conforme orientação de Ana. Validate (92 testes Jest e oito Python), Doctor 20/20 e comparação dos quatro workflows passaram; E2E/APK não executados localmente. [Evidências e limites](../../validation/PR-001-conflito-2026-12-01.md).

## Revisão atual do Dependabot — 01/12/2026

Oito PRs abertas foram reavaliadas por diff, check-runs, logs e compatibilidade com o SDK 58 da branch de notícias. Recomendação consultiva: rejeitar AsyncStorage 3.1.1 isolado (PR 12), adiar/rejeitar React/react-dom 19.3.1 fora da matriz atual (PR 9), encerrar Expo/Constants/safe area (13/14/15) como substituídas após integrar notícias e manter Actions (1/2/3) para rebase e novos checks, incluindo o workflow diário. Nenhuma ação remota foi executada. [Relatório e limites](../../validation/DEPENDABOT-2026-12-01-revisao.md) e [heads/checks consultados](../../validation/DEPENDABOT-2026-12-01-evidencias.json). Os diagnósticos antigos acima permanecem históricos.

### Execução posterior das recomendações

Ana autorizou a execução. PRs 1/2/3 atualizadas/enviadas por SSH; fechamento/comentário pelo conector negado com 403, sem fechamento remoto. Fechamentos 12/9 foram encaminhados ao responsável; Naquele momento, 13/14/15 aguardavam integração de notícias; essa integração já ocorreu pela PR #16. Actions também já integradas até f0c9b51; o estado atual dos fechamentos não foi consultado. [Registro de execução e checks dos novos heads](../../validation/DEPENDABOT-2026-12-01-execucao.md). Sem merge na main ou mudanças na política de dependências.

## Conferência documental — 04/12/2026

Validate aprovado (92 Jest + oito Python); Doctor com rede 19/20, por patches de Expo, Notifications e Router pendentes na base. Sem ajuste de dependências ou desativação de checks nesta entrega documental. O resultado 20/20 anterior é histórico. [Evidências e limites](../../validation/DOCS-2026-12-04-alinhamento.md).

## Simplificação autorizada do CI — 21/12/2026

Ana autorizou separar qualidade e compatibilidade Expo, executar Android E2E
manualmente durante a estabilização e fixar ferramentas. Escopo antes do código:
qualidade automática em PR/push com npm ci e validate completo; Doctor em job
automático independente, sem ignorar falhas; workflow Android apenas manual,
com jornada e artefatos preservados. Node via .nvmrc, Ubuntu 24.04, Maestro
2.14.0 e Doctor 1.21.9 explícitos. Build EAS mantém execução manual.

Aceite: nenhum continue-on-error ou redução de cobertura; falha Expo não impede
a execução de qualidade; Android só inicia por workflow_dispatch e deve ser
executado antes de integrar mudanças nativas/navegação e antes da distribuição.
Documentar a perda de E2E automático por PR, uso manual no ref correto e limites
da validação local. Conferir quatro dependências ainda pendentes no Doctor.

Implementação preparada e validate aprovado; [validação atual](../../validation/CI-SIMPLIFICADO-2026-12-21.md). Doctor/dependências e execução remota permanecem pendentes.

Continuação: quatro dependências Expo alinhadas com lockfile gerado pelo npm.
Faixas/tabela SDK e npm ci dry-run passaram; instalação completa local ficou
bloqueada por cache transitivo incompleto. Qualidade remota de 878abfb passou,
mas Doctor e Android precisam de nova execução no head atualizado. Ver registro.
