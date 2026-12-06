import AsyncStorage from '@react-native-async-storage/async-storage';
import { expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';

import { encodeProgressDocument, PROGRESS_STORAGE_KEY } from '../src/domain/profile';
import { ProfileProvider } from '../src/features/profile/ProfileProvider';
import { ProfileScreen } from '../src/features/profile/ProfileScreen';

it('atualiza card e calendário do Perfil à meia-noite sem sair do foreground', async () => {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, encodeProgressDocument({
    readArticleIds: [],
    attempts: [{
      id: 'quiz-clock', categoryId: 'vacinacao', mode: 'category',
      contentVersion: 'literacy-v1', questionIds: ['vacinacao-lit-1'],
      answers: { 'vacinacao-lit-1': 1 }, correctCount: 1, totalQuestions: 1,
      earnedXp: 10, completedAt: new Date(2026, 9, 25, 12).toISOString(),
      completedLocalDate: '2026-10-25',
    }],
  }));
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 9, 26, 23, 59, 59));
  try {
    const view = await render(<ProfileProvider><ProfileScreen /></ProfileProvider>);
    await screen.findByLabelText('Sequência atual: 1 dias');
    expect(screen.getByText('1 dia seguido')).toBeTruthy();
    await act(() => jest.advanceTimersByTime(2000));
    expect(screen.getByLabelText('Sequência atual: 0 dias')).toBeTruthy();
    expect(screen.getByText('0 dias seguidos')).toBeTruthy();
    await view.unmount();
  } finally {
    jest.useRealTimers();
  }
});
