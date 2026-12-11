import AsyncStorage from '@react-native-async-storage/async-storage';
import { expect, it, jest } from '@jest/globals';
import { act, fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library';

import { NOTIFICATIONS_STORAGE_KEY, decodeNotificationReceipts } from '../src/domain/notifications';
import { encodeProgressDocument, PROGRESS_STORAGE_KEY } from '../src/domain/profile';
import { appRoutes } from './helpers/appRoutes';

async function seed(count = 1) {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({ readArticleIds: [], attempts: Array.from({ length: count }, (_, index) => ({
    id: `quiz-notification-${index}`, categoryId: 'vacinacao', mode: 'category' as const, contentVersion: 'literacy-v1',
    questionIds: ['vacinacao-lit-1'], answers: { 'vacinacao-lit-1': 1 }, correctCount: 1, totalQuestions: 1, earnedXp: 10,
    completedAt: '2026-12-06T12:00:00.000Z', completedLocalDate: '2026-12-06',
  })) }));
}
it('abre sem marcar, salva leitura, abre resultado sem duplicar XP e conserva recibo após reinício', async () => {
  await seed();
  const progress = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
  const view = await renderRouter(appRoutes, { initialUrl: '/home' });
  await fireEvent.press(await screen.findByRole('button', { name: 'Abrir notificações, 1 não lidas' }));
  const item = await screen.findByRole('button', { name: /Quiz concluído.*Não lida/ });
  expect(await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY)).toBeNull();
  await fireEvent.press(item);
  await waitFor(() => expect(screen).toHavePathname('/quiz/result/quiz-notification-0'));
  expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(progress);
  await view.unmount();
  await renderRouter(appRoutes, { initialUrl: '/notifications' });
  await screen.findByText('0 não lidas');
  expect(screen.getByRole('button', { name: /Quiz concluído.*Lida/ })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Fechar notificações' }));
  await waitFor(() => expect(screen).toHavePathname('/home'));
});
it('marca todas, atualiza o sino e recupera falha de gravação sem confirmação otimista', async () => {
  await seed(2);
  await renderRouter(appRoutes, { initialUrl: '/notifications' });
  await screen.findByText('2 não lidas');
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('storage full'));
  await fireEvent.press(screen.getByRole('button', { name: 'Marcar todas como lidas' }));
  await screen.findByText('Não foi possível salvar a leitura das notificações. Tente novamente.');
  expect(screen.getByText('2 não lidas')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Marcar todas como lidas' }));
  await screen.findByText('0 não lidas');
  expect(Object.keys(decodeNotificationReceipts(await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY)))).toHaveLength(2);
  await fireEvent.press(screen.getByRole('button', { name: 'Fechar notificações' }));
  await screen.findByRole('button', { name: 'Abrir notificações, 0 não lidas' });
});
it('preserva corrupção, oferece recuperação e distingue erro de vazio válido', async () => {
  await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, '{');
  await renderRouter(appRoutes, { initialUrl: '/notifications' });
  await screen.findByText('Os dados salvos de notificações estão inválidos e foram preservados.');
  expect(screen.queryByText('Nenhuma notificação por enquanto')).toBeNull();
  expect(await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY)).toBe('{');
  await AsyncStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  await screen.findByText('Nenhuma notificação por enquanto');
  await testRouter.replace('/home');
  await screen.findByRole('button', { name: 'Abrir notificações, 0 não lidas' });
});
it('bloqueia toques durante gravação e não navega após fechar a central', async () => {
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
  expect(screen.getByRole('button', { name: /Quiz concluído.*Não lida/ })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Fechar notificações' }));
  await act(async () => { finish(); });
  await screen.findByRole('button', { name: 'Abrir notificações, 0 não lidas' });
  expect(screen).toHavePathname('/home');
});
