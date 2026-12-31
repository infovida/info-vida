# PRD-017 — Preparação para publicação

Estado: parcialmente implementado em 31/12/2026. Código entregue e validado localmente;
dados da equipe, hospedagem e aceite físico pendentes. Publicação não autorizada por esta tarefa.
[Resultados](../../validation/PRD-017-publicacao-2026-12-31.md).

## Escopo

- Corrigir gatilhos diários/semanais do Expo Notifications, encaminhando o canal Android no gatilho, sem fallback inválido; propagar erros e cancelar agendamentos parciais.
- Criar o canal antes de solicitar permissão Android. Falha na criação não pode ser tratada como agendamento bem-sucedido.
- Política de privacidade legível offline, acessível no Perfil e na Entrada, com navegação de retorno, fonte ampliada e estados de erro na abertura de links externos.
- Uma única fonte de conteúdo para a tela e a página HTML exportável, descrevendo dados locais, rede/terceiros, retenção, exclusão, proteção e limites dos lembretes.
- Preparar identificador Android e dados de privacidade por configuração. Bloquear configuração de produção com identificador de exemplo ou dados obrigatórios ausentes. Não inventar responsável, contato, domínio ou URL hospedada.
- Desabilitar backup Android automático dos dados pessoais locais.

## Aceite e testes

1. Gatilhos tipados aceitos pelo parser do SDK instalado; canal correto em Android; nenhuma exposição de nome/dose/observações nas mensagens.
2. Falhas de canal e agenda chegam ao fluxo recuperável existente. Agendamentos parciais são cancelados; não tentar um gatilho inválido.
3. Política abre sem rede a partir da Entrada e do Perfil e permite voltar à origem, inclusive por link direto sem histórico.
4. Produção exige identificador definitivo, URL HTTPS pública, nome do responsável e e-mail de contato. Configurações de desenvolvimento continuam utilizáveis.
5. Exportação HTML escapa dados de configuração e reproduz o texto do app.
6. Jest cobre integração com parser real do SDK, falhas, navegação e configuração de produção. Atualizar Maestro para acesso à política.
7. Executar validate, Doctor e exportação Metro Android. E2E/build físico e revisão dos dados institucionais devem ser registrados separadamente; não são comprovados por Jest/Metro.

## Pendências externas

Equipe ainda não definiu identificador, responsável, contato ou URL. Hospedagem da política, declarações no Play Console, assinatura/build de produção, validação em aparelho e publicação exigem os dados e ações da equipe.
