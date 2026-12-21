> Continuação de 11/12/2026: Recompensas agora compartilha sete critérios com
> Perfil. Novas marcações de notícias conservam categoria/data para conquistas;
> leituras legadas não recebem metadados inventados. Nenhum bônus de XP.
> [Validação](../../validation/PRD-014-recompensas-completo-validacao.md).

> 11/12/2026: leituras e central combinadas em `feature/integracao-notificacoes-leituras`.
> [Contrato e validação conjunta](../../validation/INTEGRACAO-NOTIFICACOES-LEITURAS-2026-12-11.md).

# PRD-016 — Notícias reais gratuitas, curadoria e leitura na fonte

**Incremento de 06/12/2026 — registro explícito de leitura:** implementado na
branch `feature/leitura-noticias` dentro da evolução do Perfil. Abrir o detalhe
ou o navegador não registra leitura. O usuário pode declarar a leitura pelo botão
`Marcar como lida`; o ID da notícia real é salvo uma única vez e o Perfil mostra
o total local. Sem XP, sequência ou conquistas. Catálogo demo, notícia ausente ou
retirada não oferecem marcação. Revisão editorial de saúde permanece pendente.
As exclusões de histórico/progresso nos registros anteriores descrevem o escopo
original. Veja [contrato e evidências do novo incremento](../../validation/PRD-013-016-leituras.md).

**Versão:** 1.1 — 26/11/2026. **Estado:** parcialmente implementado; fluxo real entregue localmente e catálogo publicado. Revisão editorial humana e validação nativa pendentes.
**Responsável pela área:** Ana. **Prazo de entrega:** 15/12/2026.
**Atualização em 30/11/2026:** coleta diária de candidatas implementada localmente, dependências alinhadas e Doctor 20/20. Aceites editorial/nativo e ativação remota da rotina permanecem pendentes. Ver [incremento atual](../../validation/PRD-016-coleta-diaria.md) e [auditoria anterior](../../validation/PRD-016-auditoria-2026-11-30.md).
**Prioridade:** P0 para o fluxo abaixo; automação de coleta fora do caminho crítico.
**Decisão adotada:** catálogo editorial JSON, distribuído por HTTPS, com notícias reais selecionadas e leitura integral no site da fonte. RSS auxilia a descoberta; não é dependência do aplicativo nesta entrega.
**Dependências:** [PRD-003](../implementados/PRD-003-sistema-visual.md), [PRD-005](../implementados/PRD-005-inicio.md), [PRD-006](../implementados/PRD-006-artigo.md).
**Base analisada:** `main`, commit `4efae9751404b9e6450261c36445efaec1f2d40c`.

## 1. Problema e resultado esperado

O app possui seis exemplos fictícios, nove filtros e detalhe de artigo. Não possui integração remota de notícias. O modelo admite campos futuros, mas cards e detalhe ainda mostram avisos e metadados fixos de demonstração. Trocar somente o adapter produziria uma apresentação incorreta.

Até 15 de dezembro, uma pessoa deve conseguir abrir o Início, encontrar notícias reais de saúde em português, identificar quem publicou e quando, filtrar os assuntos, consultar uma apresentação curta e abrir o texto integral na fonte. O retorno deve preservar a navegação. Sem internet, deve conseguir consultar os metadados salvos, com indicação clara de que a leitura externa exige conexão.

O objetivo é acesso transparente a informação de fontes selecionadas. Não prometer atualização em tempo real, verificação clínica individual ou aconselhamento médico. Fonte institucional e veículo jornalístico têm papéis distintos; nenhum item recebe selo de “clinicamente validado” por estar no catálogo.

## 2. Pesquisa e decisão de fornecimento

Pesquisa em fontes primárias em 26/11/2026; condições devem ser reconferidas antes da distribuição. Gratuidade de acesso não é autorização irrestrita de reprodução.

| Alternativa | Evidência consultada | Avaliação para 15/12 |
| --- | --- | --- |
| NewsAPI | [Preço e FAQ](https://newsapi.org/pricing): plano Developer restrito a desenvolvimento/testes, sem staging/produção; não oferece texto integral. | Descartada para o MVP distribuído. Gratuidade de protótipo não atende ao fluxo real. |
| GNews | [Preço](https://gnews.io/pricing) e [termos](https://gnews.io/legal/terms-of-service): limites/restrições de uso gratuito e conteúdo truncado. | Descartada para esta entrega; não depender de interpretação favorável de elegibilidade acadêmica. |
| RSS direto no app | A [Agência Brasil publica canais por editoria](https://agenciabrasil.ebc.com.br/feed/), incluindo Saúde. O [gov.br documenta RSS](https://www.gov.br/gestaodeconteudo/pt-br/manuais-e-tutoriais/configuracoes-do-ambiente/habilitando-rss). | Sem chave, mas exige comprovar endpoints, formatos, classificação, direitos e acesso web/nativo. Não escolhido como transporte P0. |
| RSS → normalização automática → JSON | Separa XML da UI e centraliza atualização. | Boa evolução; publicação automática sem revisão, scheduler e parser não são necessários para cumprir a entrega. |
| Curadoria → JSON público → app | Usa fontes reais, contrato pequeno, cache e revisão humana; não exige API paga nem servidor próprio. | **Escolhida.** Menor dependência externa, mesma experiência de leitura e atualização independente do binário. |
| Catálogo real embarcado | Funciona sem hospedagem, mas exige nova distribuição para atualizar. | Base inicial e contingência, rotulada como seleção salva; não substitui o aceite da atualização remota. |

### Fontes candidatas e limites comprovados

- **Agência Brasil / Saúde:** fonte jornalística inicial recomendada. A página de feeds aponta para `https://agenciabrasil.ebc.com.br/rss/saude/feed.xml`. A ferramenta web apresentou timeout, mas uma consulta HTTP posterior retornou 200, XML RSS 2.0 parseável e `Access-Control-Allow-Origin: *` (ver registro de pesquisa). Isso comprova uma resposta nesta data, não disponibilidade contínua nem integração no app. A [editoria Saúde](https://agenciabrasil.ebc.com.br/saude) estava acessível.
- **Ministério da Saúde:** fonte institucional complementar, com seleção manual a partir de páginas oficiais. `https://www.gov.br/saude/pt-br/assuntos/noticias/RSS` foi identificado como `application/atom+xml` pela ferramenta, que não leu seu conteúdo. Isso não comprova schema, atualização ou integração.
- **Fiocruz:** candidata complementar para ciência e saúde pública. Não foi comprovado nesta etapa um feed geral atual e utilizável; não faz parte de dependência técnica obrigatória.
- Os [termos atuais da EBC](https://www.ebc.com.br/termos-de-uso-e-condicoes-gerais-do-portal-da-ebc) informam acesso gratuito e reprodução com fonte, mas também trazem restrições e proteção de conteúdo de terceiros. Não generalizar antigas referências Creative Commons para toda matéria ou fotografia atual. Reproduzir corpo integral e imagens permanece fora do escopo.

**Consequência:** usar referências editoriais curtas, atribuição e link canônico. Cada item registra a base de uso verificada. Sem condição clara para reutilizar trecho, usar descrição original breve, factual, revisada e sem reproduzir o texto. Imagens de terceiros ficam fora do MVP. Se houver impedimento de uma fonte, removê-la sem alterar o contrato ou contratar serviço pago automaticamente.

## 3. Escopo e prioridades

### P0 — obrigatório

1. Catálogo inicial de pelo menos 12 notícias reais, links verificados e ao menos duas fontes/editorias institucionais ou jornalísticas identificadas, sujeito à revisão dos direitos por item. Preferir Agência Brasil e Ministério da Saúde; Fiocruz é alternativa complementar.
2. Feed remoto JSON público, validado antes do uso; snapshot real embarcado e último catálogo válido em cache.
3. Feed com filtros, metadados reais, ordenação, atualização manual, estados de erro/vazio e data da última verificação.
4. Detalhe próprio com título, descrição curta, fonte, autoria quando disponível, data, atribuição e CTA explícito de leitura externa.
5. Navegação externa segura por `Linking.openURL`; erros recuperáveis e preservação da origem.
6. Processo editorial documentado, ferramenta local de validação do catálogo e procedimento de atualização/retirada.
7. Testes de domínio, dados e telas; Doctor e validação; revisão Android, acessibilidade e evidência de navegação externa.

### P1 — somente depois do aceite P0

Importador RSS executado manualmente que gera candidatos para revisão; não publica sozinho. Adicionar fonte somente após demonstrar estabilidade, permissão e valor editorial. Nenhum item P1 justifica adiar correções P0.

### Fora da entrega

Texto integral republicado, scraping de páginas, WebView, proxy público de CORS, APIs pagas, chaves no app, CMS, servidor com banco, login, favoritos, busca textual, push, recomendação por perfil, tradução/resumo por IA, comentários, XP e histórico de leitura. Abrir notícia real também não gera progresso neste incremento; depende de contrato próprio aprovado.

## 4. Jornada e apresentação

1. Início apresenta “Notícias de saúde”, apoio “Seleção de fontes públicas e jornalísticas” e data da última verificação. Mantém cores, cards, gradientes, visitante e cinco abas do PRD-003.
2. Exibir catálogo disponível imediatamente; buscar atualização em segundo plano conforme política da seção 8. No primeiro acesso sem catálogo remoto, a seleção real embarcada permanece utilizável.
3. Cards sem fotografia: categoria, título completo, descrição curta, nome da fonte e data real. Uma única ação acessível: “Ver notícia: [título]”. Não usar ilustrações demo como se representassem a matéria.
4. Selecionar categoria filtra localmente, sem request por chip. Manter os oito temas existentes. Adicionar `general-health` / “Saúde geral” para itens sem tema específico; `all` continua filtro e não categoria editorial. Classificação manual, uma categoria principal por item. Não classificar por palavra-chave automaticamente nesta entrega.
5. Detalhe abre em `app/articles/[id].tsx`, sem barra inferior. Mostra “Sobre esta notícia”, a descrição e “Leia o texto completo no site de [fonte]”. Nunca apresentar descrição como artigo completo.
6. CTA “Ler na fonte — [domínio]”, acompanhado de “Abre no navegador”. Abrir somente após toque. Se falhar, manter detalhe, mostrar mensagem e permitir nova tentativa. No retorno ao app, manter detalhe; Voltar devolve filtro e posição do feed. Sem histórico, voltar ao Início.
7. Fonte e data continuam visíveis com fonte ampliada. Aviso discreto: “Conteúdo informativo. Não substitui atendimento profissional.” Não acrescentar intersticial obrigatório para cada abertura.

O destaque do Quiz permanece no estado demo já existente, sem bônus ou promessa de desafio diário. Não há banner “notícias fictícias” na experiência real. Fixtures continuam isoladas em testes; erro de rede nunca troca para conteúdo fictício.

## 5. Política editorial e direitos

### Aprovação de uma notícia

Ana mantém o catálogo; um integrante da equipe revisa origem, metadados e descrição antes de disponibilizar a atualização. O segundo revisor deve ser identificado pela equipe até 28/11; não pressupõe profissional clínico nem substitui revisão técnica quando necessária.

Checklist por item:

- Abrir a URL canônica e conferir domínio, título, autoria e publicação. Notícias devem estar em português e tratar saúde com interesse público.
- Priorizar educação em saúde, prevenção, vacinação, SUS, ciência e combate à desinformação. Excluir propaganda de produto, promessa de cura, prescrição, relato pessoal sensível e matéria sem origem verificável.
- Preservar localidade, público-alvo, datas e condicionais quando relevantes. Não transformar pesquisa preliminar em recomendação ou campanha local em oferta nacional.
- Escrever descrição curta factual sem acrescentar orientação clínica. Sem resumos gerados automaticamente. Quando não for seguro resumir, apresentar somente referência descritiva e link.
- Registrar data da verificação, responsável, base de uso/termos consultados e crédito necessário. Não copiar imagens, logos ou material de parceiros por inferência da licença geral.
- Na revisão final em 14/12, pelo menos seis itens devem ter publicação nos 30 dias anteriores, se houver oferta pertinente nas fontes selecionadas. Falta de oferta é registrada e a apresentação vira “Seleção de notícias”; nunca inventar atualidade ou preencher quota com matéria inadequada.

### Correção e retirada

Item incorreto ou com link comprometido deve ser retirado na próxima atualização revisada, com prioridade no mesmo dia útil em que a equipe tomar conhecimento. IDs não são reutilizados. Catálogo inclui `withdrawnIds`; retirada prevalece sobre cache, snapshot e detalhe já aberto na próxima sincronização. Manter tombstones pelo ciclo do MVP. Offline não permite retirada imediata: a UI informa a idade da seleção, e esta limitação consta da entrega.

Registrar alterações editoriais no Git. A data `reviewedAt` significa conferência de origem/contexto, não validação clínica. O app não coleta queixas ou dados de saúde para personalizar notícias.

## 6. Contrato de dados proposto

Separar notícia real e fixture por união discriminada; `isDemo: false` isoladamente é insuficiente. Preservar o adapter demo e seus testes; não flexibilizar sua validação para aceitar dados reais.

```ts
type RealNewsItem = {
  kind: 'real-news';
  id: string;                 // UUID criado na curadoria, imutável
  categoryId: string;         // enum editorial, nunca all
  title: string;              // 1..240 caracteres
  summary: string;            // 1..600, descrição de referência
  sourceId: string;           // registro de fontes conhecido
  sourceUrl: string;          // HTTPS canônica permitida
  author?: string;            // somente se publicado pela fonte
  publishedDate: string;      // YYYY-MM-DD real; não inventar horário
  reviewedAt: string;         // ISO UTC, conferência editorial
  attribution: string;        // crédito exibido no detalhe
};
type NewsCatalogue = {
  schemaVersion: 1;
  revision: number;           // inteiro positivo e monotônico
  generatedAt: string;       // ISO UTC da publicação do catálogo
  items: RealNewsItem[];      // até 100 ativos
  withdrawnIds: string[];
};
```

Registro editorial separado, não necessário ao runtime: `id`, revisor, URL dos termos/base de uso, data da consulta, tipo da descrição (original ou trecho autorizado), observação sobre restrições e histórico de correção. Ferramenta de publicação verifica correspondência entre esse registro e todos os itens ativos.

Registro de fontes em código: ID, nome de exibição, tipo institucional/jornalístico, hosts exatos e prefixos de caminho aceitos. Nome da fonte vem desse registro, não de texto remoto arbitrário. Não aceitar qualquer subdomínio de `gov.br`: Ministério da Saúde deve usar host/caminho explicitamente autorizado, como `www.gov.br/saude/`.

### Validação e ordenação

- Validar schema, limites, strings sem HTML, IDs únicos, categorias/fontes, URLs, datas civis existentes e revisões. Datas de publicação futuras são rejeitadas segundo data civil de São Paulo; relógio é injetável nos testes.
- Não converter data sem horário em timestamp fictício. Exibir `dd/MM/aaaa`; “Data não informada” não é necessária no P0 porque publicação verificável é obrigatória.
- URL usa parser, exige HTTPS, host exato e caminho permitido; rejeita credenciais, portas não padrão e protocolos alternativos. Remover parâmetros de rastreamento na curadoria, preservando parâmetros semânticos necessários. Revalidar antes de abrir. Redirecionamentos posteriores do navegador são controlados pela fonte, sem garantia do app sobre o destino final.
- Deduplicar por URL canônica durante preparação; duplicatas no artefato final invalidam a publicação. `withdrawnIds` não pode intersectar itens ativos.
- Catálogo inválido é rejeitado integralmente; não substituir dado bom por atualização parcial ou silenciosamente vazia. Catálogo vazio é válido somente se gerado e revisado como retirada editorial intencional.
- Ordenar por publicação decrescente e ID como desempate. Sem ranking pago, aleatoriedade ou prioridade oculta.

## 7. Arquitetura e hospedagem

Fluxo: **fonte → seleção/revisão → JSON validado → hospedagem estática HTTPS → adapter remoto/cache → UI nativa → navegador da fonte**.

Proposta de artefatos, a ajustar ao código na implementação:

| Local | Responsabilidade |
| --- | --- |
| `src/domain/news.ts` | tipos, validação, ordenação e filtros |
| `src/services/news/` | registro de fontes, fetch do catálogo, cache versionado e composição dos adapters |
| `src/features/news/` | evolução de feed, card e detalhe preservando componentes/tokens |
| `content/news/catalogue.json` | catálogo revisável e snapshot real embarcado |
| `content/news/editorial.json` | rastreabilidade editorial e base de uso |
| `scripts/validate-news-catalogue.*` | validar ambos os documentos antes de publicação |
| `tests/news-*` e `.maestro/` | provas do contrato e jornadas |

Evoluir `ArticlesRepository` sem quebrar fixtures: retornar o tipo discriminado nas leituras e oferecer estado de catálogo/atualização em serviço/provider próprio. `getById` usa o mesmo snapshot normalizado do feed. Evitar detalhes resolvidos por um adapter diferente do utilizado na lista. A rota continua recebendo somente ID.

**Hospedagem proposta:** GitHub Pages no repositório público existente, somente artefato JSON. A [documentação oficial](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages) descreve hospedagem estática e disponibilidade em repositórios públicos no plano gratuito. Publicar somente catálogo público e metadados necessários; não a aplicação Expo nem o registro editorial inteiro por padrão. Fonte do app não contém token de GitHub.

**Gate obrigatório até 28/11:** confirmar disponibilidade/permissão de Pages para a conta e validar URL final, HTTPS e CORS real. Endpoint será configurado por `EXPO_PUBLIC_NEWS_CATALOGUE_URL`, sem usar `api.example.com`. Não hardcode de URL presumida. A documentação do [limite de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) deve ser reconferida; gratuidade não é SLA nem capacidade ilimitada.

Se Pages não estiver disponível, usar hospedagem estática gratuita já autorizada pela equipe, com o mesmo contrato e teste de CORS. Sem transporte remoto comprovado até 30/11, reportar bloqueio do aceite remoto e manter catálogo embarcado real como contingência explícita. Não declarar atualização remota entregue nem contratar serviço. Commit/push/PR/publicação continuam sujeitos à autorização do contexto; criar os arquivos locais não publica nada.

Sem parser XML no app, sem backend, sem cron obrigatório. Publicação manual inicial é suficiente. CI de qualidade valida catálogo, mas não publica a cada PR; eventual publicação exige branch/fluxo autorizado e somente após checks aprovados.

## 8. Rede, atualização e cache

- Ler cache local e snapshot embarcado; escolher maior revisão válida, respeitando tombstones. No primeiro acesso, exibir snapshot com “Seleção salva em [data]”.
- Verificar remoto na entrada/retorno ao foreground se a última verificação bem-sucedida tiver mais de 6 horas. Sem polling, agendamento em background ou permissão de notificações.
- Gesto de atualização permite nova verificação, com intervalo mínimo de 30 segundos e somente uma solicitação ativa. Atualizar não promete que haverá notícia nova.
- Timeout de 10 segundos; orçamento de resposta de 512 KiB; no máximo 100 itens. Usar cancelamento e validação também após download. Não realizar retry infinito: uma tentativa por evento, repetição manual em caso de erro.
- Resposta 200 válida: aceitar revisão superior; revisão igual preserva dados e atualiza `lastCheckedAt`; revisão inferior é erro de publicação e não regride dados. Falha não atualiza `lastCheckedAt`. Separar `generatedAt`, última verificação e publicação da notícia.
- Cache em AsyncStorage, chave própria `infovida.news.catalogue.v1`, isolada de lembretes. Guardar revisão, catálogo e `lastCheckedAt`; fila de escrita e envelope validado. Falha ao salvar não esconde dados de rede válidos: aviso de indisponibilidade offline. Não apagar cache inválido automaticamente nem tratar erro como seleção vazia; usar snapshot válido e oferecer recuperação na próxima busca.
- Depois de 48 horas sem verificação bem-sucedida: “Não foi possível verificar atualizações desde [data]”. Não afirmar falta de internet somente por timeout/HTTP. Notícia antiga não é automaticamente falsa; manter publicação visível.
- Atualizações não substituem lista enquanto detalhe está aberto: aplicar ao voltar ao feed. Exceção: tombstone invalida imediatamente o detalhe após sincronização. Preservar filtro e ancorar retorno pelo ID; se saiu da lista, preservar categoria e limitar offset à lista disponível.
- Deep link resolve em cache/snapshot e, se ausente, tenta atualização uma vez. Offline/erro sem ID local mostra indisponibilidade com repetir; apenas catálogo válido sem ID confirma “Notícia não encontrada”. Retirada confirmada mostra “Notícia indisponível”.
- JSON sem cookies de sessão, credenciais ou dados pessoais enviados pelo app. O provedor de hospedagem recebe metadados de conexão; GitHub Pages informa que registra IP para segurança. Não prometer ausência de tratamento de dados por terceiros. A abertura externa informa o domínio; o site de destino tem sua própria política de privacidade. Não adicionar analytics.

## 9. Estados observáveis

| Situação | Apresentação e recuperação |
| --- | --- |
| Snapshot/cache disponível e busca em andamento | Conteúdo visível, indicador discreto de atualização |
| Nenhum catálogo válido | Carregamento limitado; depois erro com repetir, sem fixtures |
| Categoria sem itens | “Nenhuma notícia nesta categoria” + “Ver todas” |
| Falha de atualização | Preservar seleção e informar falha; repetir |
| Catálogo antigo | Mostrar data e aviso da seção 8 |
| Cache não gravável | Exibir notícias e informar que não serão salvas para acesso offline |
| Detalhe disponível offline | Metadados visíveis; aviso de conexão necessária para texto externo |
| URL inválida/retirada | Não abrir; estado indisponível e saída para Início |
| Falha do navegador | Mensagem no detalhe e nova tentativa, sem crash |

Manter foco/ordem TalkBack, alvos de 48 dp, reflow a 200%, sem cortar título e fonte, e contraste do PRD-003. Nenhum estado usa sucesso fictício ou valor de progresso.

## 10. Critérios de aceite rastreáveis

| ID | Resultado verificável | Prova mínima |
| --- | --- | --- |
| NR01 | 12 itens reais revisados; fontes e links rastreáveis; nenhuma fixture no fluxo real | Validador + revisão editorial |
| NR02 | App recebe revisão maior do JSON remoto sem reinstalar | HTTP controlado + prova no endpoint final |
| NR03 | Schema, revisão, URL, duplicata e datas inválidas não substituem último catálogo bom | Unidade/serviço |
| NR04 | Filtro, ordem e vazio corretos, sem request por categoria | Unidade + RNTL |
| NR05 | Detalhe tem metadados corretos, crédito e CTA externo explícito | RNTL + Android |
| NR06 | Abrir e voltar do navegador preserva detalhe; Voltar mantém filtro/posição | RNTL + inspeção Android |
| NR07 | Falhas HTTP, timeout, cache e navegador oferecem recuperação sem demo | Serviço + RNTL |
| NR08 | Reiniciar offline recupera seleção real e indica idade/limites | Serviço + aparelho em modo avião |
| NR09 | Retirada prevalece sobre cache/snapshot e link não pode ser reaberto após sincronização | Serviço + RNTL |
| NR10 | Acesso direto distingue falha de consulta de ausência confirmada | RNTL com Router real |
| NR11 | Fonte ampliada/TalkBack e 360/390/412 dp não impedem leitura/ações | Registro manual com capturas |
| NR12 | Doctor e validate passam; cobertura global >=70%; catálogos validados no CI | Comandos/resultados datados |
| NR13 | Nenhum XP/evento de leitura, segredo, HTML remoto ou dados pessoais novos | Testes de integração + revisão de diff |
| NR14 | Hospedagem HTTPS/CORS comprovada e procedimento de atualização executável por outra pessoa | Teste web/nativo + roteiro de operação |

Não depender da internet pública nos testes Jest. Usar amostras pequenas de contrato e transporte controlado, relógio injetável, falhas de storage e navegador mockado. E2E não deve depender de título volátil da fonte; verificar papel/ID estável de item controlado. Jornada com navegador real é evidência manual separada quando automação não puder comprová-la.

## 11. Plano até 15 de dezembro

Estimativa de planejamento: 6–8 dias úteis de desenvolvimento/validação, mais revisão editorial e configuração. Não é garantia de disponibilidade de Ana/equipe.

| Data limite | Marco | Condição de saída |
| --- | --- | --- |
| 27/11 | Revisar este PRD e recorte P0 | Decisão de fontes, leitura externa e responsáveis registrada |
| 28/11 | Prova de fornecimento/hospedagem | JSON mínimo via HTTPS/CORS, links e termos conferidos; nenhuma dependência RSS obrigatória |
| 30/11–02/12 | Domínio, catálogo e adapters | Validador, snapshot real, cache e falhas testados |
| 03–06/12 | Fluxo visual completo | Feed → detalhe → fonte → retorno, filtros e acessibilidade básica |
| 07–09/12 | Integração e qualidade | Doctor/validate, revisão de conteúdo, atualização e retirada demonstradas |
| 10/12 | Congelar funcionalidades | P0 fechado; RSS/P1 adiado se incompleto |
| 11–13/12 | Android e correções | Aparelho/build, offline, navegador, fonte ampliada/TalkBack; corrigir bloqueadores |
| 14/12 | Ensaio final e revisão editorial | Links/datas reconferidos, pacote de evidências e roteiro da apresentação |
| 15/12 | Entrega | Fluxo aprovado e limitações documentadas |

O prazo significa entrega funcional do projeto; loja pública não foi definida como requisito. Caso APK seja necessário, confirmar conta Expo, identificador, credenciais e responsável até 28/11. Expo Go/Metro não provam APK ou E2E. Build de distribuição/publicação exige autorização e planejamento próprio; não esperar 14/12 para descobrir essa necessidade.

## 12. Riscos, cortes e operação

| Risco | Resposta objetiva |
| --- | --- |
| Feed ou página muda | App não consome HTML/XML; curadoria mantém JSON e contrato |
| Hospedagem indisponível | Cache/snapshot reais; aviso; corrigir transporte sem ocultar pendência |
| Termos ou crédito insuficientes | Bloquear item/fonte; usar referência original curta ou outra fonte revisada |
| Curadoria não é mantida | Mostrar data, reduzir promessa de atualização e designar substituto; não simular novidades |
| Categoria vazia | Estado explícito; sem conteúdo inadequado só para preencher tema |
| Prazo estoura | Cortar P1, imagens e automação; preservar fonte, cache, navegação e erros |
| Fonte publica correção | Atualizar descrição/revisão ou retirar ID e publicar tombstone |

Até 15/12, Ana confere fontes pelo menos duas vezes por semana e no dia anterior à entrega. Após a entrega, frequência e substituto devem constar do README operacional; sem compromisso de operação, informar que a seleção tem atualização editorial periódica sem prometer SLA.

Roteiro de atualização: selecionar → registrar evidência/termos → revisar com segundo integrante → validar catálogo/registro → elevar revisão → executar checks → publicar somente no fluxo autorizado → buscar URL pública → confirmar revisão no app → registrar resultado. Rollback mantém revisão monotônica: publicar revisão nova com conjunto anterior corrigido, nunca reduzir o número. Retirada não deve ser revertida sem revisão explícita.

## 13. Definição de pronto e pendências do planejamento original

Pronto exige NR01–NR14 com evidência ou exceção de aceite explicitamente registrada pela equipe; pendência não vira check verde. Atualizar README, continuidade, índice, PRDs 005/006 e validação ao implementar. Preservar os registros históricos da demonstração.

Decisões propostas neste PRD, ainda sem implementação: JSON curado remoto, leitura externa, snapshot/cache e ausência de imagens. Não há autorização implícita para publicar hospedagem, criar PR ou distribuir build.

Pendências de execução:

- [ ] Revisão do PRD e confirmação do recorte com Ana.
- [ ] Nomear segundo revisor editorial e responsável/substituto pela atualização.
- [ ] Confirmar hospedagem autorizada, URL final e CORS.
- [ ] Selecionar itens reais e registrar base de uso por item.
- [ ] Confirmar formato de entrega (Expo Go, APK ou outro) e aparelho de validação.
- [ ] Implementar e comprovar critérios de aceite.

Nenhum endpoint de catálogo, cache, importador ou tela real foi implementado por este documento.

## 14. Incremento 1 — domínio e serviços, 26/11/2026

Branch `feature/noticias-reais`. Tipos de notícias reais separados do contrato demo, catálogo validado, fontes restritas, ordenação/filtros puros, transporte JSON com timeout e limite de tamanho, store injetável com cache versionado, concorrência e tombstones. Testes usam metadados sintéticos exclusivamente de teste, não notícias publicáveis.

O store ainda não está conectado às telas nem ao AsyncStorage de produção; recebe storage, snapshot e transporte por injeção. O snapshot real, catálogo editorial, ferramenta de publicação, URL hospedada, UI real e navegador continuam pendentes. O PRD permanece na pasta de não implementados porque o fluxo de produto ainda não foi entregue.

IDs são opacos e estáveis (UUID recomendado na curadoria); validador permite também IDs alfanuméricos com hífen/underscore para compatibilidade e testes. Cache inválido é preservado e impede novas gravações nesse store; dados remotos válidos podem funcionar em memória com aviso. Recuperação explícita do cache requer etapa posterior. Sem Content-Length confiável, o limite de resposta é conferido após leitura do corpo: não representa limite de memória do transporte nativo.

Validação do incremento: lint, TypeScript e 86 testes passaram; Doctor 19/20 com desalinhamento preexistente de nove pacotes Expo. Detalhes e limites em [registro do incremento 1](../../validation/PRD-016-incremento-1.md). Nenhum check foi desativado.

## 15. Incremento 2 — fluxo real e publicação, 26/11/2026

Autorização de Ana: prosseguir, deixar a tela pronta, documentar o histórico e realizar o necessário, pedindo autorização somente em casos sensíveis. O fluxo real passou a ser padrão: `NewsProvider` no layout raiz, feed e detalhe com dados reais, filtros, crédito/data, abertura externa, cache e atualização manual/foreground. As telas demo antigas permanecem por injeção explícita para regressão, sem fallback fictício em produção.

### Decisões refinadas após implementação

- Hospedagem via **GitHub Raw**, branch pública exclusiva `news-catalogue`, no lugar de Pages. O conector não pôde criar a branch (403); Git/SSH existente publicou somente `catalogue.json`, commit `3afaa91`. Não houve mudança de main, publicação do aplicativo ou configuração administrativa. URL confirmada: https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json . Respondeu HTTP 200, CORS `*`, 9.382 bytes e JSON idêntico ao snapshot r1. Sem SLA; publicação manual, sem scheduler.
- O transporte aceita `text/plain` somente nesse caminho conhecido de GitHub Raw; qualquer endpoint próprio continua exigindo JSON. Todo conteúdo passa pela mesma validação estrutural. A escolha evita chave, API comercial e privilégios de Pages.
- Seleção inicial: 12 referências, duas fontes, datas 23–25/11/2026; todos os links responderam HTTP 200. As descrições são referências neutras padronizadas, sem resumo do corpo nem orientações clínicas geradas. Os registros indicam conferência de origem/metadados por Codex e `humanReview: pending`; aprovação humana não foi inventada. A revisão por Ana/equipe é gate editorial da entrega final, não uma condição para implementar/testar a tela local.
- Manutenção via `content/news/README.md`; `npm run news:validate` faz parte de validate e CI. A opção `--require-human-review` impede considerar a seleção aprovada enquanto pendente. A regra de quantidade mínima aplica-se ao catálogo inicial; retiradas posteriores podem reduzir o conjunto.
- Cache inválido: carga automática preserva os bytes. Atualização manual válida pode reparar somente depois de gravar backup em chave `.invalid.<timestamp>`; falha de backup mantém uso em memória com aviso.
- Chips mantêm seleção nativa e passam a usar `aria-pressed` na web. A inspeção mostrou que `aria-selected` não era emitido para botão; o filtro estava preservado visualmente. O check do navegador foi corrigido para o papel/estado apropriado.
- Correções de compatibilidade Expo feitas no mesmo SDK 58, seguindo `expo install --check` e `--fix`, com package.json/lockfile juntos. React e RN não foram migrados de major. Doctor passou 20/20 sem exclusões.

### Situação dos critérios

NR01: 12 referências e origem verificadas, com aprovação editorial humana pendente. NR02/NR03/NR07/NR08/NR09/NR10: serviços e UI testados, endpoint público e leitura do catálogo comprovados na web; cache/revisões/retirada/reinício têm testes controlados. NR04/NR05/NR06/NR13: fluxo real e regressões automatizadas aprovados; retorno/filtro e navegação externa também conferidos na web. NR11: três larguras e texto web ampliado conferidos, faltam TalkBack e fontScale nativo. NR12: Doctor 20/20, validate com 92 testes/16 suítes, cobertura acima de 70%; CI remoto do código ainda não executado. NR14: JSON HTTPS/CORS e roteiro de operação entregues; manutenção por pessoa da equipe ainda precisa do ensaio de revisão/publicação.

Portanto o PRD foi movido para `parcialmente-implementados`, sem declarar aceite clínico ou Android concluído. A exportação Metro Android/web passou, sem equivaler a APK ou E2E. ADB não listou dispositivos e Maestro não estava disponível.

Evidências: [incremento 2](../../validation/PRD-016-incremento-2.md), [links HTTP](../../validation/PRD-016-links-2026-11-26.json) e [operação](../../../content/news/README.md). Os registros anteriores e pendências do planejamento foram preservados como histórico.

## 16. Coleta diária para revisão — 30/11/2026

Ana definiu periodicidade diária e solicitou implementar o trabalho independente de revisão humana. P1 foi antecipado nesse recorte explícito: coletor Python sem dependências externas, executável localmente, com workflow diário às 06h17 de Brasília e execução manual. A rotina apenas gera artefatos de candidatas, com `humanReview: pending`; não produz aprovação, commit, PR ou catálogo público. Ativação depende de envio autorizado do workflow à branch padrão. A leitura no app continua pelo JSON existente.

Agência Brasil: RSS Saúde. Ministério: RSS 1.0/RDF das pastas do mês atual e anterior; feed geral retorna pastas e não é usado como notícia. Feeds oferecem janelas limitadas; não se promete coleta integral nem detecção de todas as alterações/retiradas. Candidatas têm título/data/link originais, sem corpo/resumo clínico ou fotos. Duplicatas são normalizadas por URL; diferenças de título/data são indicadas para revisão e IDs estáveis são preservados. Falha de fonte gera resultado parcial e saída de erro visível, sem mexer no catálogo do app.

Dependências Expo alinhadas dentro do SDK 58. Processo editorial/publicação continua o existente. Critérios humano/nativo permanecem abertos; [validação deste incremento](../../validation/PRD-016-coleta-diaria.md) e [roteiro Android](../../validation/PRD-016-android-checklist.md).

## 17. Entrega do código — 01/12/2026

Ana autorizou commit/envio ao GitHub com descrição detalhada. Validate (92 testes Jest e oito do coletor), Doctor 20/20 e diff-check passaram novamente. Retorno inicial positivo sobre abertura pelo QR code, sem presumir execução completa do roteiro Android ou aprovação editorial. A [descrição detalhada da entrega](../../validation/PRD-016-entrega-github.md) reúne arquitetura, operação, decisões, evidências e pendências. O envio ocorre em `feature/noticias-reais`; não implica merge ou ativação do cron na branch padrão.

## Alinhamento com a main — 01/12/2026

Fluxo de notícias e coletor diário já integrados à main `f0c9b51`. O envio à branch padrão deixou de ser pendência; execução efetiva do cron não foi comprovada nesta revisão. Revisão editorial humana e aceite Android continuam pendentes. [Validação atual](../../validation/MAIN-2026-12-01-alinhamento.md).
