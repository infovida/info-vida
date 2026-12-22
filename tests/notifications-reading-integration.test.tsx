import AsyncStorage from '@react-native-async-storage/async-storage';
import { expect, it } from '@jest/globals';
import { fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';

import catalogue from '../content/news/catalogue.json';
import { NOTIFICATIONS_STORAGE_KEY, decodeNotificationReceipts } from '../src/domain/notifications';
import { PROGRESS_STORAGE_KEY, decodeProgressDocument, encodeProgressDocument } from '../src/domain/profile';
import { appRoutes } from './helpers/appRoutes';

it('mantém leituras, avisos e XP independentes após reiniciar e limpar apenas quizzes', async () => {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({ readArticleIds: [], attempts: [{
    id: 'quiz-integracao', categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
    questionIds: ['vacinacao-lit-1'], answers: { 'vacinacao-lit-1': 1 }, correctCount: 1, totalQuestions: 1,
    earnedXp: 10, completedAt: '2026-12-06T12:00:00.000Z', completedLocalDate: '2026-12-06',
  }] }));
  const article = catalogue.items[0];
  const view = await renderRouter(appRoutes, { initialUrl: `/articles/${article.id}` });
  await fireEvent.press(await screen.findByRole('button', { name: 'Marcar como lida' }));
  await screen.findByText('Notícia marcada como lida neste aparelho.');
  await testRouter.replace('/home');
  await fireEvent.press(await screen.findByRole('button', { name: 'Abrir notificações, 1 não lidas' }));
  await screen.findByText('1 não lidas');
  await fireEvent.press(screen.getByRole('button', { name: 'Marcar todas como lidas' }));
  await screen.findByText('0 não lidas');
  const progress = decodeProgressDocument(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY));
  expect(progress.readArticleIds).toEqual([article.id]);
  expect(progress.attempts).toHaveLength(1);
  expect(progress.attempts[0].earnedXp).toBe(10);
  expect(Object.keys(decodeNotificationReceipts(await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY)))).toEqual(['quiz:quiz-integracao']);
  await view.unmount();

  await renderRouter(appRoutes, { initialUrl: '/profile' });
  await screen.findByText('1 notícia lida');
  expect(screen.getByText('10 XP')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Zerar histórico de quizzes' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Zerar histórico' }));
  await screen.findByText('0 XP');
  expect(screen.getByText('1 notícia lida')).toBeTruthy();
  await testRouter.replace('/home');
  await fireEvent.press(await screen.findByRole('button', { name: 'Abrir notificações, 0 não lidas' }));
  await screen.findByText('Nenhuma notificação por enquanto');
  expect(decodeProgressDocument(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY))).toMatchObject({
    attempts: [], readArticleIds: [article.id],
  });
});
