import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter, testRouter } from 'expo-router/testing-library';

import {
  PROGRESS_STORAGE_KEY,
  decodeProgressDocument,
  encodeProgressDocument,
} from '../src/domain/profile';
import { appRoutes } from './helpers/appRoutes';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});
afterEach(() => {
  jest.restoreAllMocks();
});

const targetId = 'abr-202611-01';
const previous = 'abr-202611-02';
const savedMessage = 'Notícia marcada como lida neste aparelho.';

async function openArticle(): Promise<void> {
  await renderRouter(appRoutes, { initialUrl: `/articles/${targetId}` });
  await screen.findByText('Marcar como lida');
}

describe('integração da leitura de notícia com a persistência do Perfil', () => {
  it('marca notícia como lida, atualiza o Perfil e preserva o estado ao reabrir a mesma tela', async () => {
    await openArticle();
    expect(screen.queryByText(savedMessage)).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como lida' }));
    await screen.findByText(savedMessage);

    const doc = decodeProgressDocument(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY));
    expect(doc.readArticleIds).toEqual([targetId]);

    await testRouter.replace('/profile');
    await screen.findByText('1 notícia lida');

    await testRouter.replace(`/articles/${targetId}`);
    await screen.findByText('Notícia marcada como lida neste aparelho.');
  });

  it('preserva leituras anteriores e ignora acionamentos repetidos no mesmo artigo', async () => {
    await AsyncStorage.setItem(
      PROGRESS_STORAGE_KEY,
      encodeProgressDocument({ attempts: [], readArticleIds: [previous] }),
    );
    await openArticle();

    const save = jest.mocked(AsyncStorage.setItem);
    save.mockClear();

    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como lida' }));
    await screen.findByText(savedMessage);

    expect(save).toHaveBeenCalledTimes(1);
    const doc = decodeProgressDocument(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY));
    expect(doc.readArticleIds).toEqual([previous, targetId]);

    await testRouter.replace('/profile');
    await screen.findByText('2 notícias lidas');
  });

  it('trata falha de persistência sem marcar como lida e permite tentar novamente', async () => {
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
      expect(button.props.accessibilityState?.disabled).toBe(true);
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
});
