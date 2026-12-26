import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter } from 'expo-router/testing-library';
import { screen } from '@testing-library/react-native';

import {
  NOTIFICATIONS_STORAGE_KEY,
  decodeNotificationReceipts,
  encodeNotificationReceipts,
} from '../src/domain/notifications';
import {
  PROGRESS_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  decodeProgressDocument,
  encodeProgressDocument,
} from '../src/domain/profile';
import {
  STORAGE_KEY as REMINDERS_STORAGE_KEY,
  decodeReminders,
  encodeReminders,
} from '../src/domain/reminders';
import { appRoutes } from './helpers/appRoutes';

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Regressão, Resiliência e Integridade de Dados (Última Frente)', () => {
  describe('1. Operação Offline e Falhas de Rede', () => {
    it('carrega o catálogo de notícias salvo em cache e navega pelas abas em modo 100% offline', async () => {
      const fetchSpy = jest.spyOn(globalThis as unknown as { fetch: typeof fetch }, 'fetch').mockRejectedValue(new Error('Sem conexão de rede'));

      await renderRouter(appRoutes, { initialUrl: '/home' });

      await screen.findByRole('header', { name: 'Notícias de saúde' });
      expect(screen.getAllByText(/Não foi possível verificar atualizações/i).length).toBeGreaterThanOrEqual(1);

      await fireEvent.press(screen.getByRole('tab', { name: 'Quiz' }));
      await screen.findByRole('header', { name: 'Quiz InfoVida' });

      await fireEvent.press(screen.getByRole('tab', { name: 'Emergência' }));
      await screen.findByRole('header', { name: 'Contatos de Emergência' });

      await fireEvent.press(screen.getByRole('tab', { name: 'Lembretes' }));
      await screen.findByRole('header', { name: 'Lembretes de Medicamentos' });

      await fireEvent.press(screen.getByRole('tab', { name: 'Perfil' }));
      await screen.findByRole('header', { name: 'Bem-vindo, visitante' });

      fetchSpy.mockRestore();
    });

    it('permite responder quiz local e calcular XP em modo totalmente offline', async () => {
      const fetchSpy = jest.spyOn(globalThis as unknown as { fetch: typeof fetch }, 'fetch').mockRejectedValue(new Error('Rede indisponível'));

      await renderRouter(appRoutes, { initialUrl: '/quiz' });

      await screen.findByRole('header', { name: 'Quiz InfoVida' });
      await fireEvent.press(screen.getByRole('button', { name: 'Quiz de Vacinação' }));

      await screen.findByText('Questão 1 de 3');
      await fireEvent.press(screen.getByRole('button', { name: 'Nos canais oficiais do Ministério da Saúde e das secretarias de saúde' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Próxima pergunta' }));

      await screen.findByText('Questão 2 de 3');
      await fireEvent.press(screen.getByRole('button', { name: 'O crédito da fonte e a data de publicação' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Próxima pergunta' }));

      await screen.findByText('Questão 3 de 3');
      await fireEvent.press(screen.getByRole('button', { name: 'Não; a orientação individual deve ser feita por profissionais de saúde' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Ver resultado' }));

      await screen.findByRole('header', { name: 'Excelente!' });
      expect(screen.getByText(/30/i)).toBeTruthy();

      fetchSpy.mockRestore();
    });
  });

  describe('2. Resiliência de Dados e Armazenamento em Lembretes', () => {
    it('preserva lembretes salvos e os reexibe na tela ao reabrir a rota', async () => {
      await AsyncStorage.setItem(
        REMINDERS_STORAGE_KEY,
        encodeReminders([
          {
            id: 'rem-1',
            name: 'Dipirona',
            dose: '500mg',
            time: '08:00',
            days: [0, 1, 2, 3, 4, 5, 6],
            active: true,
          },
        ]),
      );

      await renderRouter(appRoutes, { initialUrl: '/reminders' });
      await screen.findByText('Dipirona');

      expect(screen.getByText('Dipirona')).toBeTruthy();
      expect(screen.getByText('08:00')).toBeTruthy();
    });
  });

  describe('3. Corrupção e Tolerância a Dados Legados / Antigos', () => {
    it('tolera JSON corrompido em Lembretes sem travar a aplicação', async () => {
      await AsyncStorage.setItem(REMINDERS_STORAGE_KEY, '{corrupted-json');

      await renderRouter(appRoutes, { initialUrl: '/reminders' });

      await screen.findByText('Dados locais precisam de atenção');
      expect(screen.getByRole('button', { name: 'Adicionar lembrete' })).toBeDisabled();
      expect(await AsyncStorage.getItem(REMINDERS_STORAGE_KEY)).toBe('{corrupted-json');
    });

    it('tolera JSON corrompido em Perfil sem travar a aplicação', async () => {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, '{corrupted-profile');

      await renderRouter(appRoutes, { initialUrl: '/profile' });

      await screen.findByText('Não foi possível carregar seu progresso');
      expect(await AsyncStorage.getItem(PROFILE_STORAGE_KEY)).toBe('{corrupted-profile');
    });

    it('tolera JSON corrompido na Central de Notificações sem travar a aplicação', async () => {
      await AsyncStorage.setItem(NOTIFICATIONS_STORAGE_KEY, '{corrupted-notifs');

      await renderRouter(appRoutes, { initialUrl: '/notifications' });

      await screen.findByText('Notificações');
      expect(await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY)).toBe('{corrupted-notifs');
    });
  });

  describe('4. Isolamento e Limpeza Seletiva entre Módulos', () => {
    it('garante que a limpeza de Lembretes não afeta o Progresso do Quiz ou as Notificações', async () => {
      const isoTime = '2026-12-25T10:00:00.000Z';

      await AsyncStorage.setItem(
        REMINDERS_STORAGE_KEY,
        encodeReminders([
          {
            id: 'rem-clean',
            name: 'Paracetamol',
            dose: '750mg',
            time: '12:00',
            days: [1, 2],
            active: true,
          },
        ]),
      );
      await AsyncStorage.setItem(
        PROGRESS_STORAGE_KEY,
        encodeProgressDocument({
          attempts: [
            {
              id: 'att-1',
              categoryId: 'vacinacao',
              mode: 'category',
              questionIds: ['vacinacao-lit-1', 'vacinacao-lit-2', 'vacinacao-lit-3'],
              contentVersion: 'literacy-v1',
              answers: { 'vacinacao-lit-1': 1, 'vacinacao-lit-2': 0, 'vacinacao-lit-3': 1 },
              correctCount: 3,
              totalQuestions: 3,
              earnedXp: 30,
              completedAt: isoTime,
              completedLocalDate: '2026-12-25',
            },
          ],
          readArticleIds: ['art-1'],
        }),
      );
      await AsyncStorage.setItem(
        NOTIFICATIONS_STORAGE_KEY,
        encodeNotificationReceipts({
          'quiz:att-1': isoTime,
        }),
      );

      await AsyncStorage.removeItem(REMINDERS_STORAGE_KEY);

      const remindersRaw = await AsyncStorage.getItem(REMINDERS_STORAGE_KEY);
      const progressRaw = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
      const notifsRaw = await AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY);

      expect(remindersRaw).toBeNull();
      expect(decodeReminders(remindersRaw)).toEqual([]);
      expect(decodeProgressDocument(progressRaw).attempts.length).toBe(1);
      expect(decodeNotificationReceipts(notifsRaw)['quiz:att-1']).toBe(isoTime);
    });
  });
});
