# CI e validação Android

## Automático em PRs e pushes para main

O workflow CI tem dois jobs independentes, ambos devem passar na revisão:

- `Quality, types, and tests`: npm ci + npm run validate (catálogo, oito testes
  Python do coletor, testes do runner de CI, lint, TypeScript e Jest com cobertura
  mínima global de 70%). O comando para no primeiro erro; o log identifica a etapa.
- `Expo SDK compatibility`: instalação própria pelo mesmo lockfile e npm run doctor.
  Falha de compatibilidade não impede o outro job de executar; o workflow permanece
  vermelho se qualquer um falhar. Doctor consulta serviços externos e requer rede.

Não há continue-on-error, exclusões do Doctor ou redução de cobertura. Separar os
jobs repete a instalação, mas dá diagnóstico independente e evita compilar Android
em toda alteração. Cache npm reaproveita os downloads, não pula npm ci.
Proteções de branch não são alteradas por este código; se forem configuradas, os
checks recomendados são `Quality, types, and tests` e `Expo SDK compatibility`.
Um check antigo `maestro` exigido por ruleset precisaria ser tratado pelo mantenedor
antes de adotar execução manual. Não declarar que proteção remota foi configurada.

## Android manual durante a estabilização

Actions → E2E Android → Run workflow → selecionar a branch do PR. A execução
usa o commit dessa branch no momento do disparo. Registrar SHA e resultado no PR.
Aguardar o resultado final; se outro commit mudar navegação ou dependências nativas,
reexecutar no commit novo. A execução manual usa a mesma compilação APK x86_64,
Maestro, asserções, limites de tempo, JUnit, logcat e artefatos do fluxo anterior.

Executar antes de integrar mudanças de navegação, permissões, notificações,
integrações/dependências nativas, e antes de distribuir uma versão. Isso deixa de
ser uma garantia automática por PR e passa a ser responsabilidade explícita da
revisão. Mudanças apenas documentais não precisam compilar APK.
Workflow_dispatch precisa existir na branch padrão para aparecer na interface;
E2E Android já tem esse evento na main. Selecionar a branch do PR, não main.

## Ferramentas fixadas

CI, E2E Android e Build EAS usam Ubuntu 24.04 e Node definido em .nvmrc
(22.13.0). Python de qualidade permanece na linha 3.12. Maestro fica em 2.14.0
via MAESTRO_VERSION e registra --version. Doctor fica em 1.21.9 via script npm,
com execução não interativa. Atualizações dessas referências exigem revisão.
As versões principais das Actions existentes permanecem preservadas.

## Dependências Expo pendentes

No head 34a2587 do PR #30, Doctor exige expo ~58.1.4, expo-router ~58.1.1,
expo-dev-client ~58.0.23 e expo-notifications ~58.1.12. Só jest-expo foi atualizado.
Essa falha não é resolvida pela separação dos jobs. Não atualizar pacote/lock à
mão nem desligar o check. Com rede disponível, na branch do PR:

```bash
npm install 'expo@~58.1.4' 'expo-router@~58.1.1' 'expo-dev-client@~58.0.23' 'expo-notifications@~58.1.12'
npm run doctor
npm run validate
```

Revisar package.json e package-lock.json e enviar juntos somente após validação.
Nenhuma migração para SDK 59 está incluída.

## Build de distribuição

Build EAS continua manual e depende de configuração Expo/EAS e EXPO_TOKEN.
Ele solicita o build remoto sem aguardar sua conclusão; sucesso do workflow não
comprova build remoto concluído, instalação física ou publicação nas lojas.
