import AsyncStorage from '@react-native-async-storage/async-storage';
import { expect, it, jest } from '@jest/globals';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { encodeProgressDocument, PROGRESS_STORAGE_KEY } from '../src/domain/profile';
import { ProfileProvider } from '../src/features/profile/ProfileProvider';
import { ProfileScreen } from '../src/features/profile/ProfileScreen';
import { RewardsScreen } from '../src/features/rewards/RewardsScreen';
import { appRoutes } from './helpers/appRoutes';

it('navega pelo Perfil, mostra data persistida e mantém Perfil selecionado', async () => {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({ readArticleIds: [], attempts: [{
    id: 'saved', categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
    questionIds: ['q'], answers: { q: 0 }, correctCount: 1, totalQuestions: 1, earnedXp: 10,
    completedAt: '2026-01-01T12:00:00Z', completedLocalDate: '2026-01-01',
  }] }));
  await renderRouter(appRoutes, { initialUrl: '/profile' });
  const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Ver Recompensas' }));
  await screen.findByText('10 XP Total');
  expect(screen.getByRole('tab', { name: 'Perfil', selected: true })).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Detalhes: Primeiros Passos' }));
  expect(screen.getByText('Conquistada em 01/01/2026')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Voltar ao Perfil' }));
  await screen.findByRole('button', { name: 'Ver Recompensas' });
  await user.press(screen.getByRole('button', { name: 'Ver Recompensas' }));
  await screen.findByText('10 XP Total');
});

it('mostra medalhas bloqueadas sem fabricar datas ou XP no primeiro acesso', async () => {
  await render(<ProfileProvider><RewardsScreen /></ProfileProvider>);
  await screen.findByText('0 XP Total');
  expect(screen.getByText('0 de 7 conquistas')).toBeTruthy();
  await userEvent.setup().press(screen.getByRole('button', { name: 'Detalhes: Perfeccionista' }));
  expect(screen.getByText('0 de 5')).toBeTruthy();
  expect(screen.queryByText(/Conquistada em/)).toBeNull();
});

it('mantém carregamento e erro separados de zero e permite repetir', async () => {
  let rejectLoad!: (reason: Error) => void;
  jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(() => new Promise((_, reject) => { rejectLoad = reject; }));
  await render(<ProfileProvider><RewardsScreen /></ProfileProvider>);
  expect(screen.getByLabelText('Carregando recompensas')).toBeTruthy();
  await act(async () => rejectLoad(new Error('Falha de leitura')));
  await screen.findByText('Não foi possível carregar recompensas');
  expect(screen.queryByText('0 XP Total')).toBeNull();
  await userEvent.setup().press(screen.getByRole('button', { name: 'Tentar novamente' }));
  await screen.findByText('0 XP Total');
});

it('compartilha conquistas com o Perfil e conserva a medalha de leituras ao zerar quizzes', async () => {
  const articleReads = Array.from({ length: 5 }, (_, index) => ({ articleId: `news-${index}`,
    categoryId: 'nutrition' as const, readAt: '2026-01-01T12:00:00.000Z', readLocalDate: '2026-01-01' }));
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({
    readArticleIds: articleReads.map(read => read.articleId), articleReads,
    attempts: [{ id: 'full-vaccine', categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
      questionIds: ['vacinacao-lit-1', 'vacinacao-lit-2', 'vacinacao-lit-3'],
      answers: { 'vacinacao-lit-1': 0, 'vacinacao-lit-2': 0, 'vacinacao-lit-3': 0 },
      correctCount: 3, totalQuestions: 3, earnedXp: 30, completedAt: '2026-01-01T12:00:00.000Z', completedLocalDate: '2026-01-01' }],
  }));
  const view = await renderRouter(appRoutes, { initialUrl: '/profile' });
  await screen.findByText('3 de 7 conquistas');
  const user = userEvent.setup();
  await user.press(screen.getByRole('button', { name: 'Ver Recompensas' }));
  await screen.findByText('30 XP Total');
  expect(screen.getByText('3 de 7 conquistas')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Detalhes: Bem Hidratado' }));
  expect(screen.getByText('Conquistada em 01/01/2026')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Voltar ao Perfil' }));
  await user.press(await screen.findByRole('button', { name: 'Zerar histórico de quizzes' }));
  await user.press(await screen.findByRole('button', { name: 'Zerar histórico' }));
  await screen.findByText('1 de 7 conquistas');
  expect(screen.getByText('5 notícias lidas')).toBeTruthy();
  await view.unmount();
  await render(<ProfileProvider><RewardsScreen /></ProfileProvider>);
  await screen.findByText('0 XP Total');
  expect(screen.getByText('1 de 7 conquistas')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Detalhes: Bem Hidratado' }));
  expect(screen.getByText('Conquistada em 01/01/2026')).toBeTruthy();
});


it('mantém Perfil e Recompensas consistentes ao ignorar registros futuros', async () => {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({ readArticleIds: [], attempts: [{
    id: 'future', categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
    questionIds: ['q'], answers: { q: 0 }, correctCount: 1, totalQuestions: 1, earnedXp: 10,
    completedAt: '2099-01-01T12:00:00Z', completedLocalDate: '2099-01-01',
  }] }));
  const view = await render(<ProfileProvider><ProfileScreen today="2026-12-21" /></ProfileProvider>);
  await screen.findByText('0 XP');
  expect(screen.getByText('0 de 7 conquistas')).toBeTruthy();
  await view.unmount();
  await render(<ProfileProvider><RewardsScreen /></ProfileProvider>);
  await screen.findByText('0 XP Total');
  expect(screen.getByText('0 de 7 conquistas')).toBeTruthy();
});
