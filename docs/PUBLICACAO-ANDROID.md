# Preparação da publicação Android

As correções de código não equivalem à autorização ou conclusão da publicação.
O responsável pela Play Store precisa concluir os itens abaixo no commit que será distribuído.

## 1. Definir os dados da equipe

O identificador Android ainda não foi definido. `com.example.infovida` continua
sendo o padrão **somente de desenvolvimento**. Não substituir por um domínio ou
identidade institucional sem alinhamento com a equipe. Se já houver aplicativo
cadastrado ou distribuído, preservar o identificador aprovado para ele.

Configurar estas variáveis no ambiente `production` do EAS. Para validação local,
usar as mesmas variáveis no terminal ou em `.env` (ignorado pelo Git):

| Variável | Conteúdo |
| --- | --- |
| `INFOVIDA_ANDROID_PACKAGE` | Identificador Android definitivo, alinhado com o Play Console |
| `EXPO_PUBLIC_PRIVACY_POLICY_URL` | URL HTTPS da página pública de privacidade |
| `EXPO_PUBLIC_PRIVACY_CONTROLLER` | Nome do responsável pelo aplicativo e pelos dados, confirmado pela equipe |
| `EXPO_PUBLIC_PRIVACY_CONTACT_EMAIL` | E-mail real e acompanhado pela equipe para atendimento de privacidade |

São dados públicos de configuração. Não colocar credenciais ou chaves nessas
variáveis. O projeto EAS já vinculado é preservado.

`app.config.js` aplica o identificador e os dados ao app. A configuração de produção
rejeita campos ausentes e identificadores de exemplo. A validação da URL verifica
o formato; **não comprova que a página existe, está acessível ou foi revisada**.
O bloqueio é ativado pelo perfil EAS `production` e pelo comando abaixo:

```bash
npm run release:check
```

Sem os dados, esse comando deve falhar com uma lista do que falta. Desenvolvimento,
CI e testes locais continuam disponíveis. Esta preparação trata de Android; o
identificador iOS ainda precisa ser definido antes de uma distribuição iOS.

## 2. Publicar e revisar a política

O texto único está em `content/privacy/policy.json`; o app o mostra offline pela
Entrada e pelo Perfil. Depois de preencher as variáveis:

```bash
npm run privacy:export
```

O comando gera `dist/privacy/index.html`, fora do Git. Hospedar essa página na URL
configurada, conferir sem login e no celular e usar a mesma URL no Play Console.
Não usar um documento editável ou PDF. O contato e o responsável aparecem tanto
na tela quanto na página exportada. Reexportar e republicar quando o texto mudar.

O responsável deve revisar o texto e as declarações de saúde e Segurança dos dados
com base no aplicativo e nos SDKs efetivamente distribuídos. A política descreve
AsyncStorage sem criptografia adicional, registros locais, solicitações ao catálogo
público do GitHub e navegação externa. O backup automático Android está desabilitado;
não prometer recuperação dos dados. O app não tem conta remota ou servidor próprio
para recuperar/apagar os registros do aparelho.

Referências consultadas em 31/12/2026:
[privacidade e apps de saúde](https://support.google.com/googleplay/android-developer/answer/18977446?rd=1),
[declaração de saúde](https://support.google.com/googleplay/android-developer/answer/14738291?hl=en),
[Segurança dos dados](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en).

## 3. Validar o candidato à distribuição

```bash
npm ci
npm run validate
npm run doctor
npm run release:check
```

Executar também o workflow manual E2E Android na branch/commit das correções,
conforme `docs/CI.md`. Ele usa o identificador de desenvolvimento quando a variável
de identificador não está definida. Para um APK/AAB com outro identificador, ajustar
o `appId` das jornadas para o pacote instalado, sem atribuir o teste de outro pacote
ao candidato de produção.

No build de produção instalado em Android físico, registrar aparelho, versão do
Android, commit e resultados:

- Instalação e abertura sem servidor Metro ou Expo Go; navegação básica.
- Lembretes: criar um próximo horário; receber os avisos antes e na hora; testar
  tela bloqueada, segundo plano, fechamento normal, reinício e economia de bateria.
  Forçar parada pelas configurações pode impedir alertas até reabrir o app; não
  prometer funcionamento nessa condição.
- Negar permissão, conceder depois, pausar, editar e excluir: conferir mensagens
  de erro e ausência de alertas duplicados/antigos. Mensagem externa genérica,
  sem medicamento, dose ou observação.
- Política: abrir pela Entrada e Perfil, ler com fonte ampliada/TalkBack, voltar,
  abrir a página pública e conferir contato.
- Perfil/quiz/recompensas: persistência ao reabrir e ausência de pontuação duplicada.
- Notícias com e sem conexão; abertura de fontes externas; discador sem efetuar
  chamadas de teste para serviços de emergência.

Jest/Doctor/exportação Metro não comprovam entrega de notificações nem instalação
do AAB. Revisão editorial humana dos conteúdos pendentes e direitos de uso das
marcas/informações institucionais continuam sob responsabilidade da equipe.
