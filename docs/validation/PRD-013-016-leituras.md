# Registro explícito de leituras — PRDs 013/016

Data: 06/12/2026. Branch: `feature/leitura-noticias`. Base:
`a2c253547e1f116c497f72b1305b25a0356cf8c9` (main após o merge de Emergência).
Ana pediu um incremento para adiantar a implementação e determinou sempre criar
uma branch separada. A regra foi registrada também em AGENTS.md.

## Entrega e contrato

- No detalhe de notícia real, `Sua leitura` oferece `Marcar como lida`. É uma
  declaração explícita do usuário após ler na fonte, sem monitorar o navegador.
  Abrir detalhe/fonte não registra nada automaticamente.
- Marcações persistem localmente e são idempotentes por ID; cada notícia conta
  uma vez. O Perfil mostra `Suas leituras`, total verdadeiro e acesso às notícias.
- O catálogo atual é conferido novamente antes da gravação. Uma notícia retirada
  enquanto o detalhe estava aberto não pode receber marcação. Artigos demo e
  identificadores ausentes não oferecem a ação.
- O histórico registra a ação passada do usuário. Retirada futura do catálogo
  não apaga uma leitura já declarada; não é recomendação ou validação do conteúdo.
- Leituras não concedem XP, nível, sequência, medalhas ou aprovação clínica.
  As regras do Quiz e o isolamento do catálogo demo foram preservados.
- Não há estatísticas de temas favoritos nesta entrega: faltam metadados de
  leitura que conservem categorias históricas quando o catálogo mudar.

## Persistência e estados

`LocalProgressRepository.load()` lê tentativas e IDs de leitura em um único
snapshot validado. `ProfileProvider` compartilha esses dados com notícia/Perfil.
Gravações continuam na fila serializada existente; não há novo storage/schema:
`infovida.progress.v1` mantém versão 1 e `readArticleIds` já existente.

Sucesso aparece somente após gravar e ler de volta o estado. Botão ocupado e
guarda local evitam toques duplicados. Falhas preservam os dados anteriores e
permitem nova tentativa. Corrupção não vira total zero nem sobrescrita; o artigo
e a fonte continuam disponíveis com recuperação separada do registro de leituras.
Limpar histórico de quizzes preserva as leituras, assim como alternar visitante
e perfil. Dados continuam restritos ao aparelho e não criptografados, sem conta
ou sincronização remota.

## Verificação e limites

Oito testes específicos aprovados em `tests/news-reading.test.tsx`: ausência de
registro por abertura, persistência/reabertura, não duplicação/XP, erro tardio com
repetição, corrupção e recuperação, inexistente/retirada, demo isolado e limpeza
de quizzes preservando leituras. A jornada `.maestro/smoke.yaml` foi estendida
para marcar uma notícia e conferir o total no Perfil; execução nativa pendente.

`npm run validate` aprovado: catálogo, 8 testes Python, lint sem avisos,
TypeScript e **127 testes Jest/21 suítes**. Cobertura: 86,52% statements,
82,25% branches, 85,91% functions e 90,27% lines; mínimo global preservado.
`npm run doctor` com rede: **20/20 aprovado**. YAML Maestro e links locais
conferidos; `git diff --check` aprovado.

Nenhuma dependência foi adicionada. Não foram executados APK/EAS, Maestro local,
TalkBack, comparação por screenshots ou teste físico. Não houve commit, push,
PR, merge ou publicação na etapa de validação local. Ana autorizou posteriormente
commit, push e abertura de PR; o envio deve preservar esta branch e estas evidências.

Os documentos locais anteriores foram preservados no stash
`Documentos locais preservados antes de feature/leitura-noticias`. A implementação
foi criada diretamente na branch nova; não aplicar esse stash em lote sobre a
feature, pois alguns registros descrevem versões anteriores à integração.
