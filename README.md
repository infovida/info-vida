> Revisão de 21/12/2026: Recompensas reaplicadas sobre a main atual, com correções e 157 testes aprovados.
> [Validação atual e limites](docs/validation/PRD-014-revisao-2026-12-21.md).

> Recompensas — continuação de 11/12/2026: sete critérios educativos conectados ao
> histórico real e resumo no Perfil. [Validação](docs/validation/PRD-014-recompensas-completo-validacao.md).

> Integração de 11/12/2026: esta branch combina central interna e leituras reais.
> [Escopo, teste integrado e validação](docs/validation/INTEGRACAO-NOTIFICACOES-LEITURAS-2026-12-11.md).
> As referências abaixo a branches independentes e contagens antigas são históricas.

# InfoVida

Preparação para Play Store — 31/12/2026: correções de notificações, política de
privacidade offline e configuração de produção com campos obrigatórios.
Consulte o [guia de publicação Android](docs/PUBLICACAO-ANDROID.md) e a
[validação desta entrega](docs/validation/PRD-017-publicacao-2026-12-31.md).
Identificador definitivo, responsável, contato, hospedagem e aceite físico ainda
dependem da equipe; esta entrega não representa publicação concluída.

Consulte o [fluxo e contexto da equipe](fluxo.md) e o registro de ajustes de 06/12/2026.


Aplicativo informativo em **React Native, Expo SDK 58, TypeScript e Expo Router**.
A base da equipe foi preservada e a identidade visual do Figma Make está sendo
adaptada para o aplicativo nativo, com implementação por PRDs.

**Vai continuar a implementação?** Comece pelo
[guia de continuidade](docs/CONTINUIDADE.md), pelo
[índice de PRDs](docs/prd/README.md) e por [CONTRIBUTING.md](CONTRIBUTING.md).
As orientações para agentes estão em [AGENTS.md](AGENTS.md).

## O que já pode ser testado

| Área | Estado atual |
| --- | --- |
| Entrada e navegação | Acesso como visitante ou identificação de perfil local sem senha, identidade visual compartilhada e cinco abas |
| Notícias | 12 referências reais, filtros, detalhe, leitura na fonte, atualização remota gratuita, cache local e marcação explícita de leitura |
| Quiz | Seis categorias, 18 perguntas educativas de literacia em saúde (`literacy-v1`), aleatório com até cinco, explicações, XP e histórico local |
| Lembretes | CRUD de lembretes de medicamentos, contadores (`Total`, `Ativos`, `Tomados hoje`), marcação diária, persistência local e alertas (30 min antes e na hora) |
| Perfil | Perfil local (`AsyncStorage`, nome/apelido e avatar sem senha/servidor), alternância com modo visitante, nível/XP, métricas e histórico de Quiz, sequência civil, total de notícias marcadas como lidas e `Sobre o InfoVida` |
| Emergência | Contatos/discador e estrutura visual; alertas e primeiros socorros aguardam revisão, sem instruções clínicas não aprovadas |
| Notificações internas | Central modal com resultados reais de Quiz, contador e leitura individual/em lote persistida |
| Recompensas | Tela funcional com XP/nível/sequência, sete medalhas educativas, requisitos/progresso/datas e resumo compartilhado no Perfil |

O Quiz ativo utiliza um catálogo educativo não-clínico de literacia informacional em saúde (`literacy-v1`), salvando localmente as tentativas concluídas e o XP (`10 XP` por acerto) em `AsyncStorage` (`infovida.progress.v1`, não criptografado); o catálogo demo (`demo-v1`) permanece isolado para regressão sem gerar XP, e questões clínicas aguardam revisão humana. Abrir notícias reais não gera XP nem marcação automática. O botão `Marcar como lida` registra uma leitura declarada uma vez por notícia, sem XP, e o total aparece no Perfil.
O Perfil (`infovida.profile.v1`) permite identificar nome/apelido e avatar diretamente no celular sem login/senha ou envio a servidor, podendo alternar com o modo visitante sem apagar os dados locais. Os lembretes também são salvos localmente no aparelho (`AsyncStorage`, não criptografado) e agendam
notificações locais 30 minutos antes e no horário configurado quando ativadas; a entrega em
background com app fechado exige comprovação em build nativa Android/iOS. Autenticação remota e backend
não fazem parte desta etapa.

## Instalar e testar a branch baixada

Execute na pasta que contém `package.json`. Use Node compatível com os `engines`
do [package.json](package.json); [.nvmrc](.nvmrc) registra a referência da equipe
(22.13.0). Com nvm disponível, `nvm install` e `nvm use` selecionam essa versão.

```bash
npm ci
```

Não é necessário configurar API, copiar `.env` ou criar conta Expo para testar a
aplicação. Notícias usam um JSON público com seleção inicial embarcada e cache; o texto integral abre na fonte e exige conexão. [.env.example](.env.example) documenta a URL pública opcional, sem segredo.

### No navegador

```bash
npm run web
```

Abra o endereço mostrado no terminal se o navegador não abrir automaticamente.

### No celular com Expo Go

Instale o **Expo Go**, conecte celular e computador à mesma rede Wi-Fi e execute:

```bash
npx expo start --go
```

No Android, escaneie o QR code pelo Expo Go; no iPhone, use a câmera para abrir o
link no Expo Go. Toque em **Começar**, navegue pelo Início, abra um artigo e teste
as categorias do Quiz. As abas provisórias informam que estão em preparação.

Se a sessão/cache anterior estiver interferindo:

```bash
npx expo start --go --clear
```

O Fast Refresh pode preservar a rota atual; feche a sessão do Expo Go e reabra pelo
QR code para conferir novamente a entrada. Testar na web não substitui conferir
safe area, teclado, navegação e acessibilidade no Android.

## Onde fica cada parte

| Caminho | Responsabilidade |
| --- | --- |
| `app/` | Rotas Expo Router e layouts; manter composição enxuta |
| `src/features/` | Telas e fluxos de entrada, notícias, quiz e áreas provisórias |
| `src/components/`, `src/theme/`, `src/navigation/` | Componentes, tokens e navegação compartilhados |
| `src/domain/` | Regras puras de lembretes, quiz, sessão e atividade |
| `src/services/contracts.ts` | Contratos de repositórios; não equivalem a adapters implementados |
| `src/hooks/` | Recursos compartilhados de estado/carregamento |
| `assets/`, `scripts/` | Imagens/ícones locais, licenças e geração opcional de assets |
| `tests/`, `.maestro/` | Testes de domínio/componentes e jornadas Android |
| `docs/` | Continuidade, PRDs, referências e registros de validação |

## PRDs e sequência de trabalho

O [índice de PRDs](docs/prd/README.md) separa os documentos em:

- **Implementados:** análise inicial e entregas 003–006, no escopo descrito.
- **Parcialmente implementados:** estabilização (002), quiz de literacia com persistência local (007–009), lembretes/formulário (010–011), Emergência (012), perfil local e métricas de quiz (013) e notícias reais (016, pendente revisão editorial humana e validação nativa).
- **Parcialmente implementado:** Recompensas 014, com sete medalhas funcionais e aceite visual/nativo pendente. Central 015 e leituras estão combinadas nesta branch.

Cada PRD registra o que existe, critérios de aceite e pendências. “Implementado”
não significa produto completo ou aprovação visual final. Catálogo clínico
revisado, conquistas e sincronização continuam como trabalhos futuros. Notícias reais usam referências externas, sem API comercial.

Lembretes foi implementado com
[PRD-010](docs/prd/parcialmente-implementados/PRD-010-lembretes.md) e
[PRD-011](docs/prd/parcialmente-implementados/PRD-011-lembrete-formulario.md), restando
comprovação de alarmes em background em build nativa/aparelho e revisão visual/Maestro.
O pedido atual da equipe define a prioridade; o guia de continuidade orienta
como retomar também quiz, notícias e os demais fluxos.

## Validação e checks

```bash
npm run doctor
npm run validate
```

**São comandos diferentes:** Doctor verifica compatibilidade Expo e pode precisar
de rede; `validate` executa validação do catálogo editorial, lint, TypeScript e testes com cobertura mínima global
de 70%. O CI executa ambos em jobs independentes. Use `npm ci` para instalar o lockfile; ao mudar pacotes,
atualize `package.json` e `package-lock.json` juntos. Consulte
`npx expo install --check` antes de ajustar dependências do Expo e revise o diff.

| Comando | Finalidade |
| --- | --- |
| `npm test` | Jest, domínio e componentes |
| `npm run test:watch` | Testes durante desenvolvimento |
| `npm run test:coverage` | Testes com relatório de cobertura |
| `npm run lint` | ESLint sem avisos |
| `npm run typecheck` | TypeScript sem emissão |
| `npm run test:e2e:android` | Maestro; exige app instalado e aparelho/emulador configurado |

Os testes ficam em `tests/`, nunca em `app/`. Use Jest para regras puras, React
Native Testing Library para comportamento de telas e Maestro para jornadas
nativas. [.maestro/smoke.yaml](.maestro/smoke.yaml) depende de um app instalado com
o identificador configurado; não é um teste executado dentro do Expo Go.

Registros das entregas:

- [Fundação visual](docs/validation/PRD-003-validacao.md) e [entrada](docs/validation/PRD-004-validacao.md).
- [Notícias e artigos fictícios — histórico](docs/validation/PRD-005-006-validacao.md).
- [Notícias reais — implementação e validação](docs/validation/PRD-016-incremento-2.md).
- [Quiz de demonstração](docs/validation/PRD-007-009-demo-validacao.md).
- [Lembretes e formulário CRUD](docs/validation/PRD-010-011-validacao.md).
- [Perfil local e pontuação do Quiz](docs/validation/PRD-013-perfil-validacao.md).
- [Registro explícito de leituras e total no Perfil](docs/validation/PRD-013-016-leituras.md).
- [Diagnóstico do CI do PR #8](docs/validation/PR-008-ci-diagnostico.md).

A entrega demo documentou 58 testes e exportações Android/web aprovados. Depois,
o CI apontou patches Expo abaixo dos esperados; o commit `de9ab62` atualizou os
três pacotes e o lockfile. Isso não confirma o resultado de um novo CI: conferir
os checks do commit atual. Registros antigos são evidências datadas, não status
remoto em tempo real. Exportação Metro não equivale a APK ou E2E, e a revisão
visual/TalkBack/fonte ampliada em aparelho permanece pendente de comprovação.

## GitHub Actions e builds

- [CI](.github/workflows/ci.yml): em PRs para `main` e pushes em `main`, instala o
  lockfile e executa qualidade completa e Doctor em dois jobs independentes.
- [E2E Android](.github/workflows/e2e-android.yml): execução manual durante a
  estabilização; compila APK, inicia emulador e executa Maestro, preservando artefatos.
  Exigida pelo processo antes de integrar mudanças nativas/navegação e antes da
  distribuição. Selecionar a branch e registrar o commit testado. [Guia do CI](docs/CI.md).
- [Build EAS](.github/workflows/build.yml): workflow manual de build; depende de
  configuração Expo/EAS e do secret `EXPO_TOKEN`. Não publica nas lojas.
- [Dependabot](.github/dependabot.yml): atualizações semanais, React/react-dom
  agrupados e majors de ESLint/TypeScript adiados para migrações próprias.

[eas.json](eas.json) mantém os perfis `development`, `preview` e `production`.
A demonstração local não requer EAS. Para distribuição, ainda é preciso vincular
o projeto à conta Expo, configurar credenciais e substituir `com.example.infovida`
por identificadores definitivos; ao mudar o ID, alinhar também o fluxo Maestro.
Builds de distribuição, commits, push, PRs e publicações dependem de autorização.

## Referência Figma Make e organização Git

A raiz Git é esta pasta `InfoVida`, mesmo quando estiver dentro de outra pasta no
computador. Não é necessário mover o clone nem enviar sua pasta pai. No GitHub,
`app/`, `src/` e `docs/` aparecem diretamente na raiz do repositório.

A exportação completa `../InfoVida_FigmaMake/` fica como referência local fora
deste Git. O app instala, roda e testa sem ela. Assets utilizados, licenças e
rascunhos extraídos em [docs/reference/figma-make/](docs/reference/figma-make/README.md)
acompanham o projeto. Rascunhos de notícias/perguntas não são conteúdo editorial
aprovado. Não copiar dependências HTML/CSS, Radix ou shadcn para o runtime nativo.

## Notícias reais

O [PRD-016](docs/prd/parcialmente-implementados/PRD-016-noticias-reais-curadoria.md) evolui o fluxo demo para 12 referências de Agência Brasil e Ministério da Saúde. Feed com filtros, cache AsyncStorage próprio, atualização manual/ao retornar ao app, detalhe com crédito/data e abertura explícita no navegador. Não há reprodução do corpo integral nem imagens de terceiros. Leituras declaradas são registradas somente por ação explícita, sem XP.

O [JSON público](https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json) é servido pela branch exclusiva `news-catalogue`; não exige API paga, login ou configuração local. A seleção inicial está embarcada para o primeiro acesso offline. A atualização é editorial, sem promessa de tempo real. Veja [como manter o catálogo](content/news/README.md), [o histórico inicial](docs/validation/PRD-016-incremento-1.md) e [a validação do fluxo real](docs/validation/PRD-016-incremento-2.md).

A revisão humana da seleção está explicitamente pendente; conferência de origem não é validação clínica. A revisão em Android/TalkBack/fontScale nativo e o E2E também permanecem pendentes. Lint, TypeScript, 92 testes, Doctor 20/20 e bundles Android/web passaram em 26/11/2026; há capturas e jornada web documentadas.

A descoberta de notícias agora tem [rotina diária para revisão](content/news/README.md#coleta-diária-para-revisão--30112026), preparada para 06h17 de Brasília. Gera candidatas de RSS e não publica sem revisão. Exige Python 3.12+ apenas nas ferramentas de coleta/testes (`npm run news:test-importer`, incluído em validate); o app Android não ganha essa dependência. O workflow já está integrado à `main`; a execução efetiva do agendamento ainda precisa ser comprovada. Veja o [roteiro Android](docs/validation/PRD-016-android-checklist.md).


## Central interna — 06/12/2026

Branch local `feature/central-notificacoes`, independente da branch de leituras.
PRD-015 preparado antes do código; sino e central com resultados reais de Quiz,
leitura individual/em lote e recibos AsyncStorage implementados.
Validate aprovado: 131 Jest + oito Python; Doctor 20/20. Maestro e aceite
visual/nativo não executados neste incremento.
[Resultados e limites](docs/validation/PRD-015-central-validacao.md).
