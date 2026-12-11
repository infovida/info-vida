# Integração de notificações e leituras — 11/12/2026

Branch `feature/integracao-notificacoes-leituras`, base main `a2c2535`, confirmada
pela conexão GitHub. Ana autorizou integrar, enviar e abrir PR para revisão na
main. Nenhum merge automático. Alterações originais da central preservadas em
seu worktree; Recompensas continua em branch separada.

## Escopo e aceite definidos antes dos ajustes de integração

Combinar central PRD-015 e leituras PRDs-013/016, sem alterar schemas ou conceder
XP por notícias/recibos. Uma leitura explícita atualiza o Perfil e preserva o
histórico do Quiz. Marcar aviso como lido não marca notícia como lida. Zerar o
histórico de Quiz remove os avisos derivados e conserva as leituras de notícias.
Sino e central atualizam após quiz; recibos e leituras sobrevivem ao reinício.
Falha/corrupção preserva bytes e oferece recuperação, sem fabricar total zero.

Resolver conflitos documentais preservando ambas as entregas; manter jornadas
Maestro de ambas. Adicionar teste integrado com Router real para verificar
independência dos registros, persistência e limpeza seletiva. Executar validate
e Doctor separadamente e registrar resultados/limites antes de abrir o PR.

## Resultados locais

`npm run validate` aprovado: catálogo, **8 testes Python, 140 testes Jest em 24
suítes**, lint sem avisos e TypeScript. Cobertura global: 87,12% statements,
82,63% branches, 86,96% functions, 90,81% lines. Limiares preservados.
Teste integrado aprovado: marca notícia, lê aviso em lote, remonta o app e
zera apenas quizzes; notícia permanece lida, XP zera e central fica vazia.
Jornadas Maestro de leituras e central preservadas na mesma sequência.

Dependências da main reutilizadas por links locais; sem instalação limpa nesta
cópia, novas dependências ou alteração do lockfile. `git diff --check` aprovado.

Não executados Maestro local, APK/EAS, teste físico, TalkBack, screenshots
comparativos ou fonte 200% nativa. O PR mantém CI e E2E Android obrigatórios
configurados; conferir os resultados remotos do head antes de integrar.

O envio utiliza a conexão do GitHub porque Git HTTPS no terminal falhou por DNS
e SSH pela configuração local. O GitHub recusou a criação da árvore remota com HTTP 403
(`Resource not accessible by integration`). A conexão foi inspecionada; nenhuma
alteração de permissões foi feita. Nenhum código, branch ou PR foi publicado.
O envio deve preservar a árvore validada localmente.

`npm run doctor` foi executado separadamente e falhou por indisponibilidade de
DNS (`EAI_AGAIN registry.npmjs.org`), antes de concluir a verificação. Não foi
marcado como aprovado nem substituído por resultado antigo. O check Expo do CI
continua ativo.
