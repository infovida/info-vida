# Ajustes do PR #17 — 06/12/2026

Ana autorizou corrigir os PRs existentes e enviar as correções nas mesmas branches,
sem merge na main. Trabalho em clone isolado em `/tmp`, preservando a main e os
documentos locais da revisão anterior.

## Entrega

- Integração de `origin/main` (`fcbad749`) na branch `feature/profile`, resolvendo
  conflitos em continuidade e índice de PRDs. Preservados histórico de Actions,
  notícias, estado parcial de Perfil e patches Expo/package-lock da main.
- Resultado do Quiz distingue gravação pendente, erro recuperável e sucesso
  confirmado. Não anuncia pontuação salva enquanto `AsyncStorage` está pendente.
  Dois testes cobrem resolução lenta e rejeição tardia seguida de nova tentativa.
- `useLocalDate` compartilhado pelo Perfil e calendário recalcula na meia-noite
  e retorno ao foreground. Teste comprova card/calendário coerentes sem AppState.
- Maestro ampliado para conferir Sobre, concluir quiz de literacia, confirmar
  gravação e conferir 30 XP no Perfil. Não inclui conquistas ou perguntas clínicas.
- E2E alinha `cmdline-tools/latest` com `22.0`, instalado por setup-android. O
  emulator runner antepõe `latest` ao PATH, que podia reintroduzir ferramentas
  antigas apesar do setup anterior. Diretório anterior é preservado no runner.
  Mesma correção será enviada ao PR #20 para sua falha de criação do AVD.
- Incluídos fluxo/contexto e revisão anterior como registros históricos; não são
  afirmação de que estes PRs já foram integrados na main.

Fontes da correção de infraestrutura:
[setup-android v4](https://github.com/android-actions/setup-android/blob/v4/src/main.ts)
instala em `22.0`; [emulator runner](https://github.com/ReactiveCircus/android-emulator-runner/blob/main/src/sdk-installer.ts)
adiciona `cmdline-tools/latest` ao PATH internamente.

## Verificações locais

- Testes direcionados: 16 aprovados (fluxo Perfil/Quiz, relógio e componentes).
- `npm run validate`: aprovado; catálogo, 8 testes Python, lint sem avisos,
  TypeScript e **106 testes Jest/19 suítes**. Cobertura: 86,29% statements,
  82,09% branches, 86,11% functions e 90,09% lines, acima do mínimo global.
- Dependências da main reutilizadas na validação local do PR #17; instalação
  limpa e E2E do commit enviado dependem dos checks remotos.
- Script de alinhamento: `bash -n` e cenário temporário com ferramentas simuladas
  aprovaram seleção da versão, preservação da antiga e execução idempotente.

`npm run doctor` com rede: **20/20 aprovado**. Envio e checks remotos serão
consultados após publicação. Primeira
tentativa de Doctor no sandbox falhou em DNS, sem resultado de compatibilidade.
Não houve APK, Maestro ou teste físico local; testes locais não comprovam visual,
TalkBack ou entrega de lembretes com app fechado. Recompensas, revisão editorial
e aceite clínico não fazem parte destas correções.


## Primeiro E2E remoto e ajuste da jornada

O commit `b953ed1` teve CI de qualidade aprovado (run `47685092283`). O E2E
`47685092199` compilou o APK, criou/iniciou o emulador e executou Maestro. O fluxo
passou por conclusão do quiz e confirmação de gravação, falhando somente na
assertiva final de visibilidade de `30 XP` no Perfil. Logcat sem exceção JS/FATAL
no trecho do app; JUnit registra a falha de visibilidade, não valor divergente.

A jornada havia rolado o Perfil até Sobre e voltava à mesma aba, que conserva
rolagem. Foi acrescentado `scrollUntilVisible` para cima antes da mesma assertiva
obrigatória de `30 XP`; nenhuma verificação removida. Artefatos passam a incluir
arquivos ocultos dentro de `artifacts/maestro/`, pois o ZIP inicial não continha
as capturas/diagnósticos ocultos do Maestro. YAML novamente analisado com js-yaml.
O resultado do novo E2E ainda precisa ser confirmado no head publicado.
