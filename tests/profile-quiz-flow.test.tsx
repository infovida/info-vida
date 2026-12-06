import AsyncStorage from '@react-native-async-storage/async-storage';
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library';

import { PROFILE_STORAGE_KEY, PROGRESS_STORAGE_KEY } from '../src/domain/profile';
import { literacyQuizCategories, literacyQuizQuestions } from '../src/features/quiz/data/literacyQuiz';
import { appRoutes } from './helpers/appRoutes';

const vaccinationCategory = literacyQuizCategories[0];
const vaccinationQuestions = vaccinationCategory.questionIds.map(
  id => literacyQuizQuestions.find(question => question.id === id)!,
);

describe('perfil local, entrada sem senha e pontuação do quiz', () => {
  it('permite identificar perfil local já na Entrada, alternar para visitante e reentrar sem senha', async () => {
    await renderRouter(appRoutes, { initialUrl: '/' });

    const identifyButton = await screen.findByRole('button', { name: 'Identificar perfil no aparelho' });
    await fireEvent.press(identifyButton);

    await screen.findByRole('header', { name: 'Identificar perfil no aparelho' });
    await fireEvent.changeText(screen.getByLabelText('Nome ou apelido'), 'A');
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar e entrar' }));
    expect(screen.getByText('Informe um nome ou apelido com pelo menos 2 caracteres.')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Nome ou apelido'), '  Beatriz  ');
    await fireEvent.press(screen.getByRole('button', { name: 'Avatar Estrela' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar e entrar' }));

    await screen.findByText('Notícias de saúde');
    await fireEvent.press(screen.getByRole('tab', { name: 'Perfil' }));

    await screen.findByRole('header', { name: 'Beatriz' });
    expect(screen.getByText('Perfil local ativo • Progresso salvo apenas neste celular')).toBeTruthy();
    expect(screen.queryByText('Maria Silva')).toBeNull();

    // Alterna para visitante sem apagar os dados locais
    await fireEvent.press(screen.getByRole('button', { name: 'Modo visitante' }));
    await screen.findByRole('header', { name: 'Bem-vindo, visitante' });
    expect(screen.getByRole('button', { name: 'Entrar como Beatriz' })).toBeTruthy();

    // Na tela de entrada o perfil salvo também aparece para login local com um toque
    await testRouter.replace('/');
    await screen.findByRole('button', { name: 'Entrar como Beatriz' });
    await fireEvent.press(screen.getByRole('button', { name: 'Entrar como Beatriz' }));
    await screen.findByText('Notícias de saúde');
    await fireEvent.press(screen.getByRole('tab', { name: 'Perfil' }));
    await screen.findByRole('header', { name: 'Beatriz' });
  });

  it('conclui quiz educativo, soma XP/métricas no Perfil, não duplica ao reabrir resultado e permite zerar histórico', async () => {
    const app = await renderRouter(appRoutes, { initialUrl: '/profile' });

    await screen.findByRole('header', { name: 'Bem-vindo, visitante' });
    await screen.findByText('0 XP');
    expect(screen.getByText('Nível 1')).toBeTruthy();

    // Cria perfil local diretamente na aba Perfil
    await fireEvent.press(screen.getByRole('button', { name: 'Identificar meu perfil' }));
    await fireEvent.changeText(screen.getByLabelText('Nome ou apelido'), 'Rafael');
    await fireEvent.press(screen.getByRole('button', { name: 'Avatar Leitura' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar perfil' }));
    await screen.findByRole('header', { name: 'Rafael' });

    // Navega para o Quiz pela ação do estado inicial
    await fireEvent.press(screen.getByRole('button', { name: 'Começar um Quiz' }));
    await screen.findByRole('button', { name: `Quiz de ${vaccinationCategory.label}` });
    expect(screen.getByText('0 dias seguidos')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: `Quiz de ${vaccinationCategory.label}` }));
    await screen.findByText(vaccinationQuestions[0].question);

    for (let index = 0; index < vaccinationQuestions.length; index++) {
      const q = vaccinationQuestions[index];
      await fireEvent.press(screen.getByRole('button', { name: q.options[q.correctAnswer] }));
      await fireEvent.press(
        screen.getByRole('button', { name: index < vaccinationQuestions.length - 1 ? 'Próxima pergunta' : 'Ver resultado' }),
      );
    }

    await screen.findByText('+30 XP');
    expect(screen.getByText('3 de 3 acertos • 100%')).toBeTruthy();
    await screen.findByText('Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil.');
    const completedAttemptId = app.getSearchParams().attemptId as string;

    await fireEvent.press(screen.getByRole('button', { name: 'Ver meu perfil' }));
    await screen.findByRole('header', { name: 'Rafael' });
    await screen.findByText('30 XP');
    expect(screen.getByText('Faltam 470 XP para o nível 2')).toBeTruthy();
    expect(screen.getByText('1 com 100%')).toBeTruthy();
    expect(screen.getByText('1 quiz feito • +30 XP')).toBeTruthy();

    // Reabrir o mesmo resultado não duplica XP nem contagem
    await testRouter.push(`/quiz/result/${completedAttemptId}`);
    await screen.findByText('+30 XP');
    await fireEvent.press(screen.getByRole('button', { name: 'Ver meu perfil' }));
    await screen.findByText('30 XP');
    expect(screen.getByText('1 quiz feito • +30 XP')).toBeTruthy();

    // Limpar histórico exige confirmação explícita e mantém o perfil local
    await fireEvent.press(screen.getByRole('button', { name: 'Zerar histórico de quizzes' }));
    await screen.findByText('Zerar histórico de quizzes?');
    await fireEvent.press(screen.getByRole('button', { name: 'Zerar histórico' }));
    await waitFor(() => {
      expect(screen.getByText('0 XP')).toBeTruthy();
    });
    expect(screen.getByRole('header', { name: 'Rafael' })).toBeTruthy();
  });

  it('exibe erro recuperável de armazenamento sem esconder a seção institucional Sobre o InfoVida', async () => {
    await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, '{json-corrompido');

    await renderRouter(appRoutes, { initialUrl: '/profile' });
    await screen.findByText('Não foi possível carregar seu progresso');
    expect(screen.getByRole('header', { name: 'Sobre o InfoVida' })).toBeTruthy();
    expect(screen.getByText('UNIFAL-MG — Universidade Federal de Alfenas')).toBeTruthy();

    // Após reparar o armazenamento externo, Tentar novamente recupera a visualização
    await AsyncStorage.removeItem(PROGRESS_STORAGE_KEY);
    await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
    await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
    await screen.findByText('0 XP');
  });

  it('permite salvar novamente a pontuação no resultado caso o armazenamento falhe na primeira tentativa', async () => {
    await renderRouter(appRoutes, { initialUrl: '/quiz' });
    await fireEvent.press(await screen.findByRole('button', { name: `Quiz de ${vaccinationCategory.label}` }));
    await screen.findByText(vaccinationQuestions[0].question);

    const setItemSpy = jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('Storage cheio'));

    for (let index = 0; index < vaccinationQuestions.length; index++) {
      const q = vaccinationQuestions[index];
      await fireEvent.press(screen.getByRole('button', { name: q.options[q.correctAnswer] }));
      await fireEvent.press(
        screen.getByRole('button', { name: index < vaccinationQuestions.length - 1 ? 'Próxima pergunta' : 'Ver resultado' }),
      );
    }

    await screen.findByRole('button', { name: 'Salvar pontuação novamente' });
    setItemSpy.mockRestore();

    await fireEvent.press(screen.getByRole('button', { name: 'Salvar pontuação novamente' }));
    await screen.findByText('Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil.');
  });
  it.each(['salva', 'falha'] as const)('aguarda gravação lenta antes de confirmar: %s', async outcome => {
    await renderRouter(appRoutes, { initialUrl: '/quiz' });
    await fireEvent.press(await screen.findByRole('button', { name: `Quiz de ${vaccinationCategory.label}` }));
    await screen.findByText(vaccinationQuestions[0].question);
    let resolveWrite!: () => void;
    let rejectWrite!: (error: Error) => void;
    const pending = new Promise<void>((resolve, reject) => {
      resolveWrite = resolve;
      rejectWrite = reject;
    });
    const spy = jest.spyOn(AsyncStorage, 'setItem').mockImplementationOnce(() => pending);
    try {
      for (let index = 0; index < vaccinationQuestions.length; index++) {
        const q = vaccinationQuestions[index];
        await fireEvent.press(screen.getByRole('button', { name: q.options[q.correctAnswer] }));
        await fireEvent.press(screen.getByRole('button', {
          name: index < vaccinationQuestions.length - 1 ? 'Próxima pergunta' : 'Ver resultado',
        }));
      }
      await screen.findByText('Salvando pontuação neste aparelho. Aguarde antes de fechar o aplicativo.');
      expect(screen.queryByText('Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil.')).toBeNull();
      await act(async () => {
        if (outcome === 'salva') resolveWrite();
        else rejectWrite(new Error('Falha tardia'));
      });
      if (outcome === 'salva') {
        await screen.findByText('Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil.');
      } else {
        await screen.findByRole('button', { name: 'Salvar pontuação novamente' });
        expect(screen.queryByText('Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil.')).toBeNull();
        spy.mockRestore();
        await fireEvent.press(screen.getByRole('button', { name: 'Salvar pontuação novamente' }));
        await screen.findByText('Pontuação salva neste aparelho. Confira suas estatísticas na aba Perfil.');
      }
    } finally {
      resolveWrite();
      spy.mockRestore();
    }
  });

});
