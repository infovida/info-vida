# Preparação para publicação — validação de 31/12/2026

Branch local: `fix/preparacao-publicacao-play-store`, criada a partir de
`main`/`origin/main` em `d1d6279`. Envio da branch com as correções e o guia
autorizado posteriormente por Ana. Testes manuais em aparelho continuam pendentes;
nenhum merge ou publicação na loja faz parte deste envio. Alterações antigas da
usuária permanecem no backup/stash registrado na sincronização anterior.

## Entregue

- Gatilhos diários e semanais tipados com `channelId` no gatilho Android, usando
  o formato aceito pelo Expo Notifications instalado. Removidas coerções de tipo
  que escondiam o fallback incompatível.
- Criação do canal antes de pedir permissão; falha de canal chega ao estado
  recuperável. Cancelamento dos dias já agendados quando uma agenda parcial falha.
  Mensagens externas genéricas preservadas.
- Rota `/privacy`, acessível na Entrada e no Perfil, legível offline, retorno à
  origem e saída segura por link direto. Contato e URL opcionais em desenvolvimento,
  obrigatórios em produção; falha na abertura externa mantém o texto disponível.
- `content/privacy/policy.json` compartilhado pela tela e pelo exportador HTML.
  Descritos registros locais, AsyncStorage sem criptografia adicional, notificações,
  catálogo público, navegação externa, retenção, exclusão e limitações.
- `app.config.js` preserva o projeto EAS e aplica identificador/dados de privacidade
  por ambiente. Produção rejeita ausência dos dados ou identificador de exemplo.
- Perfil EAS `production` seleciona explicitamente o ambiente e ativa a checagem;
  desenvolvimento não exige dados institucionais. Identificador iOS não alterado.
- Backup Android automático desabilitado; plugin de notificações registrado, com
  notificações remotas desabilitadas no iOS, mantendo o uso de alertas locais.
- Smoke Maestro ampliado para navegar até a política e voltar. Guia de passagem
  para publicação em `docs/PUBLICACAO-ANDROID.md`.

## Executado

| Verificação | Resultado |
| --- | --- |
| `npm run validate` | Aprovado: catálogo, 8 testes Python do importador, 5 do CI, lint, TypeScript e 182 testes Jest em 32 suítes, com cobertura mínima preservada |
| `npm run doctor` | 20/20 aprovado |
| Exportação Metro Android | Aprovada em `/tmp/infovida-release-android`; bundle Hermes gerado |
| Contrato de notificações | Gatilhos passam pelo parser real do SDK; canal, horários, dias, permissão, falha parcial/repetição e ausência de dados sensíveis cobertos |
| Fluxos da política | Entrada, Perfil, retorno por link direto, contato e erro ao abrir navegador cobertos |
| `npm run release:check` sem dados | Rejeitou os quatro campos ainda não definidos, como esperado |
| Configuração com dados sintéticos | Aceita, preservando projeto EAS e desabilitando backup; não representa dados aprovados da equipe |
| Exportação HTML com dados sintéticos | Conteúdo, contato e escape HTML conferidos; arquivo de teste mantido somente em `/tmp`, sem página fictícia pronta para publicação |
| `git diff --check` | Aprovado |

As versões/dependências do lockfile foram preservadas; não houve inclusão de
pacotes nem mudança dos checks do CI. Os dados sintéticos dos testes não são a
identidade, URL hospedada ou e-mail reais da equipe.

## Ainda necessário antes de liberar ao público

1. Definir identificador Android definitivo e confirmar nome do responsável e
   contato; configurar as quatro variáveis do guia no ambiente de produção.
2. Revisar o texto com o responsável, exportar e hospedar a política no endereço
   informado. O validador verifica formato, não disponibilidade nem aprovação da página.
3. Preencher as declarações do Play Console conforme o app e os SDKs do build final.
4. Executar E2E Android no commit das correções e no candidato à distribuição;
   gerar/instalar build nativo e conferir notificações em aparelho físico,
   permissões, bateria, reinício, acessibilidade e os fluxos básicos.

Não foi gerado/instalado APK ou AAB, executado Maestro, testado Android físico,
comprovada entrega de notificações, publicada página ou enviado artefato à loja.
Jest e exportação Metro não substituem essas evidências. Publicação pública ainda
não está liberada por esta validação.
