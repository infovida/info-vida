import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import {
  NOTIFICATIONS_STORAGE_KEY,
  encodeNotificationReceipts,
} from '../src/domain/notifications';
import { PROGRESS_STORAGE_KEY, encodeProgressDocument } from '../src/domain/profile';
import { appRoutes } from './helpers/appRoutes';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});
afterEach(() => {
  jest.restoreAllMocks();
});

async function seed(): Promise<void> {
  await AsyncStorage.setItem(
    PROGRESS_STORAGE_KEY,
    encodeProgressDocument({
      attempts: [
        {
          id: 'attempt-1',
          categoryId: 'vacinacao',
          mode: 'category',
          questionIds: ['q1', 'q2', 'q3'],
          contentVersion: 'literacy-v1',
          answers: { q1: 0, q2: 0, q3: 0 },
          correctCount: 3,
          totalQuestions: 3,
          earnedXp: 30,
          completedAt: '2026-12-06T10:00:00.000Z',
          completedLocalDate: '2026-12-06',
        },
      ],
      readArticleIds: [],
    }),
  );
  await AsyncStorage.setItem(
    NOTIFICATIONS_STORAGE_KEY,
    encodeNotificationReceipts({}),
  );
}

describe('integração da central de notificações com rotas e navegação', () => {
  it('exibe total não lido no sino e permite abrir/fechar a central sem alterar a rota atual', async () => {
    await seed();
    await renderRouter(appRoutes, { initialUrl: '/home' });

    await screen.findByRole('button', { name: 'Abrir notificações, 1 não lidas' });
    await fireEvent.press(screen.getByRole('button', { name: 'Abrir notificações, 1 não lidas' }));

    await screen.findByText('Notificações');
    expect(screen.getByText(/Quiz concluído/i)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Fechar notificações' }));
    await screen.findByRole('button', { name: 'Abrir notificações, 1 não lidas' });
    expect(screen).toHavePathname('/home');
  });

  it('marca notificação individual como lida ao tocar sobre ela e atualiza o recibo local', async () => {
    await seed();
    await renderRouter(appRoutes, { initialUrl: '/home' });

    await fireEvent.press(await screen.findByRole('button', { name: 'Abrir notificações, 1 não lidas' }));
    const item = await screen.findByRole('button', { name: /Quiz concluído.*Não lida/ });

    const original = jest.mocked(AsyncStorage.setItem).getMockImplementation()!;
    let finish!: () => void;
    jest.mocked(AsyncStorage.setItem).mockImplementationOnce(async (key, value) => {
      await new Promise<void>(resolve => { finish = resolve; });
      await original(key, value);
    });

    await fireEvent.press(item);
    await waitFor(() => expect(finish).toBeDefined());
    expect(screen.getByRole('button', { name: /Quiz concluído.*Não lida/ }).props.accessibilityState?.disabled).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: 'Fechar notificações' }));
    await act(async () => { finish(); });

    await screen.findByRole('button', { name: 'Abrir notificações, 0 não lidas' });
    expect(screen).toHavePathname('/home');
  });

  it('permite marcar todas como lidas de uma vez', async () => {
    await seed();
    await renderRouter(appRoutes, { initialUrl: '/home' });

    await fireEvent.press(await screen.findByRole('button', { name: 'Abrir notificações, 1 não lidas' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar todas como lidas' }));

    await fireEvent.press(screen.getByRole('button', { name: 'Fechar notificações' }));
    await screen.findByRole('button', { name: 'Abrir notificações, 0 não lidas' });
  });
});
