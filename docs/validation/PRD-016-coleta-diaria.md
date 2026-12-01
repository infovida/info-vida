# Notícias — coleta diária para revisão

Data: 30/11/2026. Pedido de Ana: coleta uma vez ao dia e implementação do trabalho que não depende de revisão humana; Android será validado pela equipe.

## Entrega local

- `scripts/news/collect.py`: descoberta de metadados RSS 2.0, RSS 1.0/RDF e Atom, com timeout, tamanho máximo de 2 MiB, validação de domínio/caminho/data, rejeição de pastas/XML inválido/declarações, normalização de URL, IDs estáveis e relatório de falhas por fonte. Descrições/corpo/fotos não são importados.
- Feeds: Agência Brasil Saúde e Ministério (pastas do mês atual e anterior, calculadas em Brasília e com virada de ano). O RSS geral do Ministério retornou pastas. Os feeds mensais retornaram matérias, mas têm janela limitada e não comprovam cobertura completa.
- Novidades e diferenças de título/data são candidatas pendentes; não são consideradas conteúdo aprovado. Sem notícia no feed não se presume retirada. IDs retirados gerados pelo coletor são ignorados; IDs antigos manuais exigem conferir também URL/histórico na revisão.
- `.github/workflows/news-daily.yml`: cron diário 09h17 UTC / 06h17 Brasília e execução manual, apenas leitura; relatório disponível em artefato por 30 dias. Falha parcial preserva o relatório e faz o job terminar com erro. Não há escrita em branch, publicação ou mensagem para terceiros.
- `news:collect` e `news:test-importer`; os testes do coletor integram validate/CI, com Python 3.12 no workflow. Python não é dependência do app. Localmente foi usado Python 3.14.4.
- Dependências alinhadas por `npx expo install --fix --npm`, dentro do SDK 58, atualizando package.json/lockfile juntos: Expo ~58.1.0, dev-client ~58.0.22, notifications ~58.1.10, router ~58.0.33 e jest-expo ~58.0.16.
- Processo operacional e [roteiro Android](PRD-016-android-checklist.md) documentados. Alterações locais anteriores preservadas.

## Evidências executadas

- Consulta HTTPS com rede autorizada: RSS Saúde da Agência Brasil e RSS mensal do Ministério responderam HTTP 200. RSS geral do Ministério foi inspecionado e rejeitado como fonte de matérias porque contém pastas. Parâmetros de ordenação não deram garantia de cobertura; a implementação não depende deles.
- Coleta completa `python3 scripts/news/collect.py --output /tmp/infovida-daily-live/candidates.json`: saída 0. Agência retornou 10 itens válidos; Ministério retornou 15 no mês atual e 15 no anterior. Após comparar com o catálogo local, 39 candidatas novas (9 Agência e 30 Ministério), todas pendentes de revisão. Relatório preservado em [JSON da execução](PRD-016-coleta-2026-11-30.json). Não houve promoção para catálogo nem nova conferência individual dos 39 destinos.
- `npm run validate`: catálogo r1 válido, lint e TypeScript aprovados, sete testes iniciais do coletor e 92 testes Jest em 16 suítes aprovados; cobertura global 87,34% statements, 83,51% branches, 85,10% functions e 91,05% lines.
- Após acrescentar caso de duplicatas/tombstone e rejeição de XML UTF-16 com declaração, `npm run news:test-importer` passou novamente com **oito testes**. Cobrem RSS/RDF/Atom, isolamento de falhas, metadados sem corpo, pastas, URL externa, data futura, duplicatas, ID estável, diferenças do catálogo, tombstones e virada de ano.
- `npm run validate` repetido ao final: aprovado com os oito testes do coletor, 92 testes Jest, lint, TypeScript e catálogo; sem redução de cobertura ou exclusão de checks.
- `npm run doctor` com rede: **20/20 checks aprovados**. Supera a pendência de compatibilidade registrada na [auditoria anterior](PRD-016-auditoria-2026-11-30.md), sem alterar seu resultado histórico.
- Exportação Metro `CI=1 EXPO_OFFLINE=1 npx expo export --platform android --platform web --output-dir /tmp/infovida-daily-bundles --max-workers 2`: aprovada, bundle Hermes Android e bundles web gerados fora do Git.
- Workflows CI/diário parseados com `js-yaml` e estrutura on/jobs presente. Primeira tentativa usou pacote `yaml` indisponível; repetição com `js-yaml` já instalado passou. Isso valida sintaxe local, não execução do Actions remoto.
- `git diff --check`: aprovado. Instalação informou 27 vulnerabilidades moderadas; não houve auditoria individual nem `audit fix --force`.

## Limites e próximos aceites

**Rotina preparada localmente, não ativa no GitHub:** schedule exige workflow na branch padrão e Actions habilitado; não foi autorizado/executado commit, push, PR, merge ou acionamento remoto. O agendamento pode atrasar conforme [documentação do GitHub](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

A rotina descobre candidatas; a atualização do catálogo público continua dependendo de revisão e publicação pelo responsável. Não há aprovação automática, texto clínico gerado, coleta integral garantida, fila histórica permanente ou remoção automática quando um item deixa o feed. A retenção do artefato é 30 dias. O app continua consultando o catálogo a cada seis horas após sucesso, com atualização manual disponível.

Não executados: build APK, instalação Android, Maestro, TalkBack, fontScale nativo, jornada manual no navegador Android, CI remoto e ensaio de revisão/publicação pela equipe. Exportação Metro não comprova esses itens. A seleção inicial e as novas candidatas continuam sem aprovação humana. O PRD-016 permanece parcialmente implementado.
