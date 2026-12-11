# PR #22 — otimização e limites do Android — 11/12/2026

Escopo autorizado por Ana: otimizar as verificações Android e enviar no mesmo PR.
Base local 0f4252a; nenhum merge/publicação. Plano registrado antes do código.

## Diagnóstico

A execução aprovada 48812445968 levou 13min51s (build 9min46s; emulador/Maestro
3min07s); qualidade levou 1min20s. Após ativar --build-cache, 48815931137 ainda
levou 10min07s no build frio. Não prometer ganho sem medir uma execução aquecida.
O cache setup-java é um snapshot imutável identificado pelo lock/configuração:
um hit impede salvar outputs novos nessa mesma chave. O Gradle pode continuar
recompilando tarefas nativas não-cacheáveis, apesar de cache de dependências.

## Mudanças planejadas

- Trocar o cache setup-java por gradle/actions/setup-gradle@v5, que atualiza o
  estado de build por execução. Cache gravável no escopo do PR, sem elevar token.
- Adicionar ccache persistido e estatísticas para os targets C/C++ do aplicativo
  que o CMake oficial do React Native já configura automaticamente ao encontrá-lo.
  Sem editar node_modules, desabilitar verificações de headers ou introduzir
  launchers duplicados nos módulos que têm configuração própria.
- Preservar release x86_64, Java 17 e a jornada Maestro completa. Definir dois
  workers Gradle para limitar concorrência/memória no runner.
- Limitar build a 900s, boot a 180s, Maestro a 240s e job a 25min. Falha ou timeout
  devem manter check vermelho e logs/timing disponíveis, sem continue-on-error.
- Separar prebuild/build e medir tempos no resumo. Usar --profile/--stacktrace
  sem o --info que produziu megabytes de transforms. Nenhum cache de APK para
  evitar executar build/testes. Caches nunca substituem validação de inputs.
- Testar o runner de processos com sucesso, erro, stderr, executável ausente,
  timeout real e configuração inválida; verificar que nenhum caso vira sucesso.

## Aceite

Instalação/Doctor/validate preservados, YAML e shell válidos, teste do runner no
CI, execução E2E aprovada e medição fria/aquecida quando disponível. Builds frios
continuam mais caros; ganho deve ser observado, sem meta numérica inventada.

## Verificação local antes do envio

Doctor 20/20. Validate aprovado: catálogo, oito testes Python de notícias,
cinco testes Python novos do runner, lint/TypeScript e 140 Jest/24 suítes.
Os testes demonstram preservação de exit code 42/127, stderr nos logs e timeout
real 124 em 1s; configuração inválida falha antes de executar o comando.
YAML parseado e todos os trechos run conferidos por bash -n; diff sem erros.
Não foi executado APK local (SDK Android ausente); desempenho/integração das
Actions serão conferidos no GitHub. Sem dependências npm novas ou alteração
do lockfile. Limites, cache e script são mudanças do CI, sem alteração de regras
de notícias, quiz, leituras, lembretes ou notificações.
