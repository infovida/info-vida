import { beforeEach, describe, it, jest } from '@jest/globals';
import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';
import { cleanup } from '@testing-library/react-native';
import { AppState, Linking, type AppStateStatus } from 'react-native';

import snapshot from '../content/news/catalogue.json';
import { decodeNewsCatalogue, type NewsCatalogue } from '../src/domain/news';
import { createNewsCatalogueStore, type NewsStorage } from '../src/services/news/newsCatalogueStore';
import * as production from '../src/services/news/productionNewsStore';
import { appRoutes } from './helpers/appRoutes';

const now = new Date('2026-11-26T15:00:00Z');
const catalogue = () => decodeNewsCatalogue(snapshot, now);
const first = catalogue().items[0];
const storage: NewsStorage = { getItem: async () => null, setItem: async () => undefined };
function install(loadRemote = async (): Promise<NewsCatalogue> => { throw new Error('offline'); }, clock = () => now) {
  const store = createNewsCatalogueStore({ snapshot, storage, loadRemote, now: clock });
  jest.spyOn(production, 'createProductionNewsStore').mockReturnValue(store);
  return store;
}

beforeEach(() => { jest.clearAllMocks(); });

describe('notícias reais nas rotas de produção', () => {
  it('mostra seleção real, filtra, abre fonte e volta mantendo categoria sem progresso fictício', async () => {
    install();
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderRouter(appRoutes, { initialUrl: '/home' });
    await screen.findByText(first.title);
    expect(screen.queryByText('Demonstração — notícias fictícias')).toBeNull();
    expect(screen.getByText('Seleção de fontes públicas e jornalísticas')).toBeTruthy();
    expect(await screen.findByText('Não foi possível verificar atualizações. A seleção salva continua disponível.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Vacinação' }));
    const vaccine = catalogue().items.find(item => item.categoryId === 'vaccination')!;
    await screen.findByText(vaccine.title);
    expect(screen.queryByText(first.title)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: `Ver notícia: ${vaccine.title}` }));
    await screen.findByText('SOBRE ESTA NOTÍCIA');
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByText('Concluir leitura')).toBeNull();
    expect(screen.getByText('Publicado em 25/11/2026')).toBeTruthy();
    expect(screen.getByText(vaccine.attribution)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ler na fonte — agenciabrasil.ebc.com.br' }));
    expect(open).toHaveBeenCalledWith(vaccine.sourceUrl);
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByRole('button', { name: 'Vacinação' })).toBeSelected();
    expect(screen.getAllByRole('tab')).toHaveLength(5);
  });
  it('categoria vazia oferece Ver todas sem trocar por fixtures', async () => {
    install();
    await renderRouter(appRoutes, { initialUrl: '/home' });
    await screen.findByText(first.title);
    await fireEvent.press(screen.getByRole('button', { name: 'Saúde Mental' }));
    expect(screen.getByText('Nenhuma notícia nesta categoria')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver todas' }));
    expect(screen.getByText(first.title)).toBeTruthy();
  });
  it('falha de navegador mantém detalhe e permite nova tentativa', async () => {
    install();
    const open = jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('no browser')).mockResolvedValue(undefined);
    await renderRouter(appRoutes, { initialUrl: `/articles/${first.id}` });
    await screen.findByText(first.title);
    const button = () => screen.getByRole('button', { name: 'Ler na fonte — agenciabrasil.ebc.com.br' });
    await fireEvent.press(button());
    await screen.findByText('Não foi possível abrir o navegador. Tente novamente.');
    await fireEvent.press(button());
    expect(open).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('Não foi possível abrir o navegador. Tente novamente.')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
    await screen.findByText('Notícias de saúde');
    expect(testRouter.canGoBack()).toBe(false);
  });
  it('link ausente offline é indisponível e ausência após consulta válida é confirmada', async () => {
    let available = false;
    install(async () => { if (!available) throw new Error('offline'); return catalogue(); });
    await renderRouter(appRoutes, { initialUrl: '/articles/unknown' });
    await screen.findByText('Não foi possível consultar esta notícia');
    available = true;
    await cleanup();
    // New independent launch proves a successful consultation without overriding retry cooldown.
    install(async () => catalogue());
    await renderRouter(appRoutes, { initialUrl: '/articles/unknown' });
    await screen.findByText('Notícia não encontrada');
    expect(screen.queryByRole('button', { name: /Ler na fonte/ })).toBeNull();
  });
  it('atualiza no foreground e bloqueia imediatamente notícia retirada com detalhe aberto', async () => {
    const handlers: ((state: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, handler) => {
      handlers.push(handler); return { remove: () => undefined };
    });
    let revision = catalogue();
    let tick = now.getTime();
    install(async () => revision, () => new Date(tick));
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderRouter(appRoutes, { initialUrl: `/articles/${first.id}` });
    await screen.findByText(first.title);
    revision = { ...catalogue(), revision: 2, items: catalogue().items.filter(item => item.id !== first.id), withdrawnIds: [first.id] };
    tick += 7 * 3600000;
    await act(async () => { handlers.forEach(handler => handler('active')); });
    await screen.findByText('Notícia indisponível');
    expect(screen.queryByRole('button', { name: /Ler na fonte/ })).toBeNull();
    expect(open).not.toHaveBeenCalled();
  });
});
