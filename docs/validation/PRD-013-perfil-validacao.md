# Validação local — PRD-013 (Perfil local) e pontuação de Quiz no aparelho

Data: 04/12/2026. Alterações locais em `main`, preservando modificação pré-existente em `package.json`. Sem commit, push, PR ou publicação.

## Escopo entregue

- **Identificação local sem senha ou servidor (`src/domain/profile.ts`, `src/features/profile/localProfileRepository.ts`, `src/features/profile/ProfileProvider.tsx`, `src/features/profile/ProfileEditorModal.tsx`):**
  - Armazenamento versionado em `AsyncStorage` (`infovida.profile.v1`, privado do app, não criptografado) com fila FIFO serializada e proteção contra sobrescrita de dados corrompidos (`ProfileDataCorruptedError`).
  - Criação e edição de nome/apelido (2–40 caracteres normalizados) e escolha entre 8 avatares acessíveis (`PROFILE_AVATARS`), sem coleta de e-mail, senha ou sincronização remota.
  - Alternância explícita entre `sessionMode: 'local'` e `sessionMode: 'guest'` tanto na Entrada (`WelcomeScreen`) quanto na aba Perfil (`ProfileScreen`), mantendo todo o histórico salvo no aparelho e permitindo reentrar com um toque (`Entrar como <Nome>`).
  - Exibição do avatar ativo no botão `Abrir perfil` do cabeçalho da aba Início (`NewsHeader`).

- **Pontuação e estatísticas de Quiz no Perfil (`src/features/profile/ProfileScreen.tsx`, `app/(tabs)/profile.tsx`):**
  - Armazenamento local idempotente de `QuizAttempt` em `infovida.progress.v1` (`ProgressRepository`), recusando qualquer tentativa com `id` ou `contentVersion` de demonstração.
  - Painel **Sua atividade no Quiz**: badge de XP total (`10 XP` por acerto), nível (`1 + floor(XP / 500)`) com barra de progresso até o próximo nível, e grade adaptável 2×2 (`Quizzes feitos`, `Taxa de acertos`, `Melhor nota` com contagem de rodadas 100%, e `Dias seguidos` com recorde).
  - **Sequência de estudo** integrada ao componente compartilhado `StreakCalendar` (dias civis locais, atualização automática ao retornar ao primeiro plano).
  - **Desempenho por categoria**: quantidade de quizzes feitos, XP ganho, acertos totais, barra de aproveitamento e melhor rodada em cada categoria jogada (incluindo `Quiz Aleatório`).
  - **Últimos quizzes realizados**: até 5 tentativas mais recentes ordenadas por data de conclusão, com ação separada `Zerar histórico de quizzes` protegida por `ConfirmDialog` destrutivo (mantendo nome e avatar).
  - **Sobre o InfoVida** (`src/features/profile/data/aboutInfoVida.ts`): descrição educativa, nota de privacidade local e vínculos institucionais (`PET-TECHSUS`, `UNIFAL-MG`, `Ministério da Saúde`) mantidos visíveis inclusive em caso de erro de leitura do progresso (`PE05`).

- **Catálogo educativo de literacia em saúde e resultado pontuado (`src/features/quiz/data/literacyQuiz.ts`, `literacyQuizRepository.ts`, `QuizSessionProvider.tsx`, `QuizCategoriesScreen.tsx`, `QuizResultScreen.tsx`):**
  - 18 perguntas não-clínicas (`contentVersion: 'literacy-v1'`, `isDemo: false`) distribuídas nas 6 categorias visuais, abordando verificação de fontes públicas oficiais, datas, autoria institucional e uso seguro do aplicativo.
  - Rascunho clínico não revisado (`docs/reference/figma-make/quiz.draft.json`) permanece fora do runtime; catálogo demo (`demoQuizRepository`, `isDemo: true`) permanece isolado em memória para testes de regressão sem gerar XP.
  - Resultado exibe `+XP`, percentual, sequência compacta, botão `Ver meu perfil` e recuperação `Salvar pontuação novamente` caso `AsyncStorage` falhe na gravação inicial.

## Verificações executadas

- `npm run validate`: **aprovado**
  - `npm run news:validate`: estrutura e rastreabilidade do catálogo r1 aprovadas.
  - `npm run news:test-importer`: 8 testes Python aprovados.
  - `npm run lint` (`eslint . --max-warnings=0`): aprovado sem erros nem avisos.
  - `npm run typecheck` (`tsc --noEmit`): aprovado sem erros.
  - `npm run test:coverage` (`jest --coverage --runInBand`): **103 testes em 18 suítes aprovados** (`86,23%` statements, `81,84%` branches, `86,05%` functions e `90,09%` lines — acima do mínimo global de 70%).
- `CI=1 EXPO_OFFLINE=1 npx expo export --platform android --platform web --output-dir /tmp/infovida-validacao-bundles --max-workers 2`: **aprovado**, gerando os 16 bundles web e o bundle Android Hermes (`.hbc`) fora do repositório.
- `npm run doctor` (`npx expo-doctor`, consultado com rede em 04/12/2026): **19/20 verificações aprovadas**; o check de versões do SDK 58 apontou 9 pacotes pré-existentes da base (`expo`, `react-native-safe-area-context`, `expo-constants`, `expo-dev-client`, `expo-linking`, `expo-notifications`, `expo-router`, `expo-status-bar`, `jest-expo`) com patches/minors mais novos publicados recentemente no registro do Expo. Nenhuma dependência foi adicionada nesta entrega e `package.json`/`package-lock.json` foram preservados sem alteração de pacotes.

## Limites e pendências

- **Fora do escopo desta entrega (conforme alinhamento):** catálogo de conquistas, seção de temas favoritos por leituras de artigos e tela separada de Recompensas (`PRD-014`).
- **Conteúdo clínico do Quiz:** o catálogo ativo cobre literacia informacional não-clínica; perguntas sobre condutas clínicas/saúde continuam dependentes de revisão editorial humana antes de publicação.
- **Armazenamento:** `AsyncStorage` é privado do aplicativo no sistema operacional, porém não criptografado em repouso e restrito ao próprio aparelho (desinstalar o app ou limpar dados do sistema remove o histórico local).
- **Validação em aparelho físico e E2E:** exportação Metro não substitui build APK/EAS nem execução de `.maestro/smoke.yaml` em dispositivo/emulador Android; conferência visual comparativa, TalkBack, teclado nativo e `fontScale` 200% em aparelho permanecem pendentes.
