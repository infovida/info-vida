# Notícias reais — roteiro Android

Preparado em 30/11/2026. **Pendente de execução por Ana/equipe.** Este roteiro não é resultado de teste.

Na raiz do projeto, com dependências instaladas, executar `npx expo start --go`, abrir pelo Expo Go compatível e tocar em Começar. Para Maestro é necessário app nativo instalado com `com.example.infovida`; Expo Go não atende esse requisito.

Registrar aparelho, versão Android, Expo Go/build, data, versão/commit do código e resultados abaixo. Evitar limpar o armazenamento do app: isso também afeta lembretes.

| Cenário | Resultado esperado | Resultado observado |
| --- | --- | --- |
| Início online | Notícias reais, fonte/data, sem aviso demo; Atualizar notícias termina e mostra última verificação | Pendente |
| Filtros | Somente itens da categoria; categoria sem itens mostra vazio com recuperação | Pendente |
| Detalhe | Título, fonte, data, crédito e aviso informativo legíveis | Pendente |
| Ler na fonte | Navegador abre no domínio indicado, com a notícia correta | Pendente |
| Retorno do navegador | App continua no detalhe; Voltar mantém filtro e posição da lista | Pendente |
| Offline após uso online | Fechar/reabrir a sessão mantém metadados; atualizar exibe falha sem apagar a lista | Pendente |
| Leitura externa offline | App informa que exige conexão; navegador pode abrir e mostrar falta de rede, sem travar o app | Pendente |
| Reinício online | Notícias continuam disponíveis e atualização funciona; não há alteração dos lembretes | Pendente |
| Texto Android em 200% | Feed/detalhe/abas/botões sem corte ou sobreposição que impeça uso | Pendente |
| TalkBack | Filtros anunciam seleção, cards e CTA têm nomes, ordem de foco permite navegação e retorno | Pendente |
| Tela estreita/gestos | Safe area, rolagem e botão Voltar utilizáveis | Pendente |

O botão manual tem intervalo mínimo de 30 segundos entre consultas. O app consulta o catálogo em abertura/retorno respeitando seis horas após sucesso; não executa coleta RSS. A coleta diária só produz candidatas e não muda o catálogo antes da revisão/publicação.

Teste Maestro: `npm run test:e2e:android`. O smoke existente cobre navegação geral; a jornada real do navegador/TalkBack requer conferência manual separada. Não declarar revisão humana de conteúdo concluída por este roteiro ou por um E2E verde.

## Retorno inicial de Ana — 01/12/2026

Ana informou que deu certo abrir pelo QR code e que gostou do resultado. Avaliação inicial positiva registrada; os cenários acima continuam pendentes de resultados individuais, inclusive TalkBack, offline e fonte ampliada.
