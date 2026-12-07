import AsyncStorage from '@react-native-async-storage/async-storage';
import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import { cleanup } from '@testing-library/react-native';
import { act, fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import snapshot from '../content/news/catalogue.json';
import { decodeNewsCatalogue, type NewsCatalogue } from '../src/domain/news';
import { decodeProgressDocument, encodeProgressDocument, PROGRESS_STORAGE_KEY } from '../src/domain/profile';
import { demoArticles } from '../src/features/news/data/demoArticles';
import { DemoArticleScreen } from '../src/features/news/DemoArticleScreen';
import { createLocalProgressRepository } from '../src/features/profile/localProfileRepository';
import { createNewsCatalogueStore } from '../src/services/news/newsCatalogueStore';
import * as production from '../src/services/news/productionNewsStore';
import { appRoutes } from './helpers/appRoutes';

const now = new Date('2026-11-26T15:00:00Z');
const catalogue = decodeNewsCatalogue(snapshot, now);
const article = catalogue.items[0];
const savedMessage = 'Notícia marcada como lida neste aparelho.';

function install(loadRemote: () => Promise<NewsCatalogue> = async () => { throw new Error('offline'); }, clock = () => now) {
  const store = createNewsCatalogueStore({ snapshot,
    storage: { getItem: async () => null, setItem: async () => undefined },
    loadRemote, now: clock,
  });
  jest.spyOn(production, 'createProductionNewsStore').mockReturnValue(store);
  return store;
}

async function openArticle() {
  await renderRouter(appRoutes, { initialUrl: `/articles/${article.id}` });
  await screen.findByRole('header', { name: 'Sua leitura' });
}

beforeEach(() => { jest.clearAllMocks(); install(); });
afterEach(() => { jest.restoreAllMocks(); });

it('abrir detalhe e fonte não registra leitura automaticamente', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await openArticle();
  await fireEvent.press(screen.getByRole('button', { name: /Ler na fonte/ }));
  expect(open).toHaveBeenCalledWith(article.sourceUrl);
  expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  await testRouter.replace('/profile');
  await screen.findByText('0 notícias lidas');
  expect(screen.getByText('0 XP')).toBeTruthy();
});

it('registra por ação explícita, persiste após remontar e conta uma vez sem alterar XP', async () => {
  await openArticle();
  await fireEvent.press(screen.getByRole('button', { name: 'Marcar como lida' }));
  await screen.findByText(savedMessage);
  expect(screen.queryByRole('button', { name: 'Marcar como lida' })).toBeNull();
  await testRouter.replace('/profile');
  await screen.findByText('1 notícia lida');
  expect(screen.getByText('0 XP')).toBeTruthy();
  expect(screen.getByText('Nível 1')).toBeTruthy();
  await cleanup();
  await openArticle();
  await screen.findByText(savedMessage);
  expect(screen.queryByRole('button', { name: 'Marcar como lida' })).toBeNull();
  const doc = decodeProgressDocument(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY));
  expect(doc.readArticleIds).toEqual([article.id]);
  expect(doc.attempts).toEqual([]);
});

it('não anuncia sucesso enquanto grava e recupera falha tardia sem perder o histórico', async () => {
  const previous = catalogue.items[1].id;
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({ attempts: [], readArticleIds: [previous] }));
  await openArticle();
  let reject!: (error: Error) => void;
  const pending = new Promise<void>((_resolve, fail) => { reject = fail; });
  const save = jest.mocked(AsyncStorage.setItem);
  const original = save.getMockImplementation()!;
  save.mockImplementationOnce(() => pending);
  try {
    const writesBefore = save.mock.calls.length;
    const button = screen.getByRole('button', { name: 'Marcar como lida' });
    await fireEvent.press(button);
    await fireEvent.press(button);
    expect(button).toBeDisabled();
    expect(save).toHaveBeenCalledTimes(writesBefore + 1);
    expect(screen.queryByText(savedMessage)).toBeNull();
    await act(async () => reject(new Error('Não foi possível salvar')));
    await screen.findByRole('alert');
    expect(screen.queryByText(savedMessage)).toBeNull();
    expect(decodeProgressDocument(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).readArticleIds).toEqual([previous]);
    save.mockImplementation(original);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como lida' }));
    await screen.findByText(savedMessage);
    await testRouter.replace('/profile');
    await screen.findByText('2 notícias lidas');
  } finally { save.mockReset().mockImplementation(original); }
});

it('preserva dados corrompidos, mantém a notícia acessível e permite recarregar leituras', async () => {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, '{corrompido');
  await renderRouter(appRoutes, { initialUrl: `/articles/${article.id}` });
  await screen.findByRole('button', { name: 'Tentar carregar leituras' });
  expect(screen.getByRole('button', { name: /Ler na fonte/ })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Marcar como lida' })).toBeNull();
  expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBe('{corrompido');
  // Simula reparo externo; a aplicação não apaga nem sobrescreve os bytes inválidos.
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({ attempts: [], readArticleIds: [article.id] }));
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar carregar leituras' }));
  await screen.findByText(savedMessage);
});

it('não oferece registro para uma notícia inexistente', async () => {
  await renderRouter(appRoutes, { initialUrl: '/articles/inexistente' });
  await screen.findByText('Não foi possível consultar esta notícia');
  expect(screen.queryByRole('button', { name: 'Marcar como lida' })).toBeNull();
  expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
});

it('leituras concorrentes são idempotentes e sobrevivem à limpeza dos quizzes', async () => {
  const repo = createLocalProgressRepository();
  await Promise.all([repo.markArticleRead(article.id), repo.markArticleRead(article.id), repo.markArticleRead(catalogue.items[1].id)]);
  await repo.clearAttempts();
  const legacyV1 = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
  expect(JSON.parse(legacyV1!).version).toBe(1);
  expect((await repo.load()).readArticleIds).toEqual([article.id, catalogue.items[1].id]);
  await expect(repo.markArticleRead('demo-artigo')).rejects.toThrow();
  await renderRouter(appRoutes, { initialUrl: '/profile' });
  await screen.findByText('2 notícias lidas');
  expect(screen.getByText('0 XP')).toBeTruthy();
});


it('recusa a marcação se a notícia for retirada enquanto o detalhe permanece aberto', async () => {
  let tick = now.getTime();
  let current = catalogue;
  const store = install(async () => current, () => new Date(tick));
  await openArticle();
  await store.refresh();
  current = { ...catalogue, revision: 2,
    items: catalogue.items.filter(item => item.id !== article.id), withdrawnIds: [article.id] };
  tick += 60000;
  await store.refresh(true);
  await fireEvent.press(screen.getByRole('button', { name: 'Marcar como lida' }));
  await screen.findByText('Notícia indisponível');
  expect(screen.queryByText(savedMessage)).toBeNull();
  expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
});

it('não oferece marcação nem cria progresso nos artigos demo', async () => {
  const demo = demoArticles[0];
  await renderRouter({ ...appRoutes,
    'articles/[id]': () => <DemoArticleScreen id={demo.id} />,
  }, { initialUrl: `/articles/${demo.id}` });
  await screen.findByText(demo.title);
  expect(screen.queryByRole('button', { name: 'Marcar como lida' })).toBeNull();
  expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
});
