# Notícias reais — conferência de 30/11/2026

Conferência solicitada por Ana sobre a conclusão da implementação. Alterações locais preexistentes foram preservadas; não houve mudança funcional, commit, push ou publicação nesta conferência.

O código padrão usa NewsProvider, RealNewsScreen, RealArticleScreen e store de produção com AsyncStorage. Há filtros, snapshot, atualização remota/manual/foreground, validação de catálogo, cache e abertura externa por Linking. A atualização editorial é manual; não há coleta automática de notícias.

## Verificações executadas

- `npm run validate`: aprovado; catálogo r1 com 12 itens/duas fontes, lint, TypeScript e 92 testes em 16 suítes. Cobertura global: 87,34% statements, 83,51% branches, 85,10% functions e 91,05% lines.
- Consulta HTTPS do catálogo público: HTTP 200; JSON idêntico ao snapshot local, revisão 1, 12 itens. Isso não reconfirma individualmente os links das matérias.
- `npm run doctor`: primeira tentativa impedida por DNS do sandbox; repetição com rede autorizada executou 20 checks, com 19 aprovados. Compatibilidade falhou: expo esperado ~58.1.0 (instalado 58.0.26), expo-dev-client ~58.0.22 (58.0.21), expo-notifications ~58.1.10 (58.1.9), expo-router ~58.0.33 (58.0.32) e jest-expo ~58.0.16 (58.0.15). Não foram atualizadas dependências nem desativados checks. O resultado 20/20 de 26/11 permanece evidência histórica.

## Conclusão e pendências

Implementação real disponível localmente, mas aceite final ainda incompleto. Restam revisão humana das 12 referências, definição/ensaio da manutenção editorial, validação Android (navegador/retorno, offline, TalkBack e fonte ampliada), Maestro e alinhamento das dependências apontadas pelo Doctor. O código do app apresenta mudanças locais ainda sem commit; publicação anterior do JSON não equivale à entrega do código do app no repositório remoto.

Não foram executados nesta conferência: build APK, exportação Metro, E2E, teste em aparelho, revisão visual ou clínica, consulta de CI remoto e reconferência individual das matérias. Ver o histórico no [incremento 2](PRD-016-incremento-2.md).
