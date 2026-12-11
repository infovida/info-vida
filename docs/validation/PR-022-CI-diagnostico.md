# PR #22 — diagnóstico e correção de CI — 11/12/2026

Head analisado `9ead6395c64712bff182852a0aa58fe8dea37f38`, main `a2c2535`.
Ana pediu investigar os dois checks e corrigir a causa. Manutenção na própria
branch do PR, sem incorporar a branch independente de Recompensas.

## Evidências e plano antes dos ajustes

[CI 48797465243](https://github.com/infovida/info-vida/actions/runs/48797465243):
instalação npm ci aprovada; Doctor 19/20, erro de compatibilidade. Não chegou a
lint/TypeScript/Jest. Pacotes esperados/encontrados no log:

| Pacote | Esperado | Encontrado |
| --- | --- | --- |
| expo | ~58.1.2 | 58.1.1 |
| expo-router | ~58.0.35 | 58.0.34 |
| expo-status-bar | ~58.0.6 | 58.0.5 |
| react-native | 0.88.2 | 0.88.1 |
| react-native-screens | ~4.31.0 | 4.30.1 |

É manutenção de dependências reais, sem evidência de falha nas regras de
notificações/leituras. O Doctor consulta versões recomendadas atualizadas; uma
execução antiga verde não garante a mesma recomendação hoje. Não ignorar checks.
Atualizar manifesto e lock juntos pelo gerenciador de pacotes; nunca inventar
integrity, editar lock por troca de texto ou excluir pacotes do Doctor.

[E2E 48797465237](https://github.com/infovida/info-vida/actions/runs/48797465237):
build release, boot, instalação do APK e execução Maestro ocorreram. Falhou em
`Element not found: Text matching regex: Ver meu perfil`. Os avisos anteriores
de devices.xml/ADB não impediram o boot e não são a falha final do job.

Na primeira visita ao resultado, o fluxo já rola até o botão. Ao reabrir resultado
pela central, o fluxo tenta tocar o mesmo botão sem rolagem. Botão existe na tela
(`QuizResultScreen`), abaixo de cards/calendário/ações, podendo ficar fora do
viewport. Corrigir a segunda visita com rolagem/asserção visível, preservando
verificação de resultado salvo, navegação e recibos. Preparar IDs semânticos
somente se o texto acessível não bastar; não adicionar sleep fixo ou ignorar erros.

## Verificação planejada

Executar validate, Doctor e conferir diff/YAML. O E2E remoto do novo head é
necessário para confirmar a correção; não tratar análise do YAML como execução
Android aprovada. Ambiente local sem DNS para registry.npmjs.org e sem acesso
Git por SSH; dependências novas não estão em cache. Nenhum check desativado.

## Ajustes locais e resultados

A segunda visita ao resultado agora rola até a confirmação de pontuação salva
e até Ver meu perfil antes do toque, como já fazia a primeira visita. Nenhuma
asserção foi retirada. Esta é uma correção da jornada de teste; não houve
necessidade de alterar as regras de notificações/leituras.

O CI ganhou condições explícitas nos cinco checks de catálogo/importador/lint/
TypeScript/Jest: executar se npm ci teve sucesso e o job não foi cancelado,
mesmo quando Doctor falhar. Doctor continua obrigatório, falha continua vermelha
e não há continue-on-error. Isso evita que manutenção de dependências esconda
o resultado dos testes de aplicação e exige menos rodadas de diagnóstico.

Validate sobre as dependências anteriores passou novamente: 140 Jest/24 suítes,
oito Python, lint/TypeScript e cobertura global acima de 70%. Não equivale a
validar os cinco pacotes novos. O comando de atualização coordenada foi enviado
a Ana porque shell sem DNS e pacotes ausentes do cache impedem gerar/instalar
o lockfile real aqui. Atualização de dependências permanece pendente até essa
execução, seguida de Doctor/validate e E2E remoto.

## Atualização após instalação de Ana

Ana instalou os cinco pacotes indicados. Doctor passou 20/20 no terminal dela e
foi confirmado novamente pelo agente com rede. Manifesto e lockfile foram
atualizados juntos; React Native foi fixado exatamente em 0.88.2, conservando
a política Expo anterior (npm inicialmente tinha salvo ^0.88.2).

Uma instalação limpa `npm ci --no-audit --no-fund` também passou: 1317 pacotes,
sem links de dependências compartilhadas nesta cópia. O ENOTDIR da tentativa
anterior veio do setup local com links criado pelo agente; node_modules foi
preservado em /tmp e substituído por instalação normal. Não era falha do app.

Validate com pacotes novos passou: 140 Jest/24 suítes, oito Python, lint e
TypeScript. Cobertura global: 87,12% statements, 82,63% branches, 86,96%
functions, 90,81% lines. YAML de CI/Android/smoke parseado e diff sem erros.
As mensagens de depreciação/auditoria do npm não foram a causa dos dois jobs;
não foi aplicado audit fix --force nem feita uma atualização de segurança em lote.

Esta seção substitui a pendência de atualização local descrita acima. O resultado
Android do novo head deve ser conferido após o push; correção do YAML não prova
Maestro aprovado. Nenhum merge/publicação foi executado.
