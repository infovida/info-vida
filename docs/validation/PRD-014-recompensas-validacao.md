# PRD-014 — validação local — 11/12/2026

Branch `feature/recompensas-reais`, criada da main `a2c2535`, confirmada pela
API do GitHub. Clone original e alterações da central preservados. Nenhum
commit, push, PR, merge ou publicação. PRD atualizado antes do código.

## Entrega

Rota `/rewards`, acesso pelo Perfil e retorno, cinco abas com Perfil selecionado.
XP, nível e sequência reutilizam as regras e o provider de histórico do Perfil.
Três medalhas derivadas de tentativas persistidas: Primeiros Passos (1), Mestre
do Quiz (25), Perfeccionista (5 perfeitos). Critérios educativos já propostos
no PRD-003; sem bônus. Datas vêm do primeiro limiar no histórico ordenado,
sem gravação ao montar. Ignora demo, duplicatas e datas futuras. Catálogo
`quiz-achievements-v1`; apagar histórico remove medalhas e progresso derivados.
Detalhes expansíveis com requisito/progresso/data; uma coluna com fonte ampliada.
Loading, erro com repetição e vazio não são confundidos.

## Resultados

`npm run validate`: aprovado, catálogo de 12 referências, oito testes Python,
ESLint sem avisos, TypeScript e **130 testes Jest/22 suítes**. Cobertura global:
86,49% statements, 82,43% branches, 86,05% functions e 90,17% lines.

Testes novos: limites 0/499/500/501/2150; critérios e datas estáveis; filtros
de demo/duplicatas/futuro; zero; navegação real Perfil → Recompensas → Perfil;
aba selecionada; detalhes; loading, falha de leitura e repetição. Primeira
execução detectou import dinâmico incompatível no teste; corrigido para import
estático e suíte completa reexecutada com sucesso.

Dependências da base reutilizadas por links locais, sem instalação limpa e sem
alteração de dependências/lockfile. `git diff --check` aprovado.

`npm run doctor`: bloqueado por DNS (`EAI_AGAIN registry.npmjs.org`). Tentativa
com binário em cache também falhou ao obter JSON de `npx expo config --json --full`.
**Doctor não aprovado nesta rodada**, sem desativar checks. A main tem CI remoto
aprovado, o que não valida esta branch.

## Pendências

Maestro atualizado para visitar Recompensas após quiz real (30 XP e primeira
medalha), mas não executado. Sem APK, teste físico, TalkBack, fonte 200% nativa,
screenshots comparativos, aceite visual ou build de distribuição. Sem garantia
de fidelidade pixel a pixel ao protótipo. Incremento usa componentes/tokens
nativos existentes; a comparação visual pode exigir ajustes.

Demais medalhas (incluindo sequência e categorias), resumo de conquistas no
Perfil e avisos de conquistas na central ficam para próximos incrementos. Central
e leituras continuam em branches distintas; esta entrega não afirma integrá-las.
Plano e lacunas em `docs/PLANO-ENTREGA-DEZEMBRO-2026.md`.
