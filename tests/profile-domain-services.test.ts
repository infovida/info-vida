import { describe, expect, it } from '@jest/globals';

import {
  PROFILE_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  calculateEarnedXp,
  calculateLevelProgress,
  decodeProfileState,
  decodeProgressDocument,
  defaultProfileState,
  encodeProfileState,
  encodeProgressDocument,
  formatCivilDatePtBr,
  getProfileAvatar,
  isQuizAttempt,
  summarizeQuizProgress,
  validateProfileName,
} from '../src/domain/profile';
import { buildCompletedQuizAttempt, createDemoQuizSession, createQuizSession, reduceQuizSession } from '../src/domain/quizSession';
import {
  ProfileDataCorruptedError,
  ProfileStorageError,
  createLocalProfileRepository,
  createLocalProgressRepository,
} from '../src/features/profile/localProfileRepository';
import { demoQuizCategories, demoQuizQuestions } from '../src/features/quiz/data/demoQuiz';
import { literacyQuizCategories, literacyQuizQuestions } from '../src/features/quiz/data/literacyQuiz';
import { createLiteracyQuizRepository, decodeQuizCatalogue } from '../src/features/quiz/literacyQuizRepository';
import type { KeyValueStorage } from '../src/features/reminders/localReminderRepository';
import type { QuizAttempt } from '../src/services/contracts';

function createMemoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { dump: () => Record<string, string> } {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    async getItem(key) { return map.get(key) ?? null; },
    async setItem(key, value) { map.set(key, value); },
    dump: () => Object.fromEntries(map.entries()),
  };
}

const sampleAttempt: QuizAttempt = {
  id: 'quiz-attempt-1',
  categoryId: 'vacinacao',
  mode: 'category',
  questionIds: ['vacinacao-lit-1', 'vacinacao-lit-2', 'vacinacao-lit-3'],
  contentVersion: 'literacy-v1',
  answers: { 'vacinacao-lit-1': 1, 'vacinacao-lit-2': 0, 'vacinacao-lit-3': 1 },
  correctCount: 3,
  totalQuestions: 3,
  earnedXp: 30,
  completedAt: '2026-12-04T14:00:00.000Z',
  completedLocalDate: '2026-12-04',
};

describe('domínio de perfil local e progresso do quiz', () => {
  it('normaliza e valida nomes locais sem exigir e-mail ou senha', () => {
    expect(validateProfileName('   ')).toEqual({
      valid: false,
      error: 'Informe um nome ou apelido com pelo menos 2 caracteres.',
    });
    expect(validateProfileName('A')).toEqual({
      valid: false,
      error: 'Informe um nome ou apelido com pelo menos 2 caracteres.',
    });
    expect(validateProfileName('A'.repeat(41))).toEqual({
      valid: false,
      error: 'Use no máximo 40 caracteres no nome ou apelido.',
    });
    expect(validateProfileName('  Ana   Maria  ')).toEqual({
      valid: true,
      normalized: 'Ana Maria',
    });
    expect(getProfileAvatar('star').emoji).toBe('🌟');
  });

  it('codifica e decodifica perfil local preservando invariantes de sessão', () => {
    expect(decodeProfileState(null)).toEqual(defaultProfileState());
    const encoded = encodeProfileState({
      sessionMode: 'local',
      profile: {
        name: 'Carlos',
        avatarId: 'book',
        createdAt: '2026-12-04T12:00:00.000Z',
        updatedAt: '2026-12-04T12:00:00.000Z',
      },
    });
    expect(decodeProfileState(encoded)).toEqual({
      sessionMode: 'local',
      profile: {
        name: 'Carlos',
        avatarId: 'book',
        createdAt: '2026-12-04T12:00:00.000Z',
        updatedAt: '2026-12-04T12:00:00.000Z',
      },
    });
    expect(() => encodeProfileState({ sessionMode: 'local', profile: null })).toThrow();
    expect(() => decodeProfileState('{invalido')).toThrow();
    expect(() => decodeProfileState(JSON.stringify({ version: 2, sessionMode: 'guest', profile: null }))).toThrow();
    expect(() => decodeProfileState(JSON.stringify({ version: 1, sessionMode: 'local', profile: null }))).toThrow();
  });

  it('calcula XP e limiares de nível exatamente como no contrato compartilhado', () => {
    expect(calculateEarnedXp(0)).toBe(0);
    expect(calculateEarnedXp(-3)).toBe(0);
    expect(calculateEarnedXp(3)).toBe(30);

    expect(calculateLevelProgress(0)).toEqual({
      level: 1,
      totalXp: 0,
      xpIntoLevel: 0,
      xpForNextLevel: 500,
      progressPercent: 0,
    });
    expect(calculateLevelProgress(499)).toEqual({
      level: 1,
      totalXp: 499,
      xpIntoLevel: 499,
      xpForNextLevel: 1,
      progressPercent: 100,
    });
    expect(calculateLevelProgress(500)).toEqual({
      level: 2,
      totalXp: 500,
      xpIntoLevel: 0,
      xpForNextLevel: 500,
      progressPercent: 0,
    });
    expect(calculateLevelProgress(2150)).toEqual({
      level: 5,
      totalXp: 2150,
      xpIntoLevel: 150,
      xpForNextLevel: 350,
      progressPercent: 30,
    });
  });

  it('rejeita tentativas demo ou inconsistentes e resume estatísticas reais por categoria', () => {
    expect(isQuizAttempt(sampleAttempt)).toBe(true);
    expect(isQuizAttempt({ ...sampleAttempt, id: 'demo-123' })).toBe(false);
    expect(isQuizAttempt({ ...sampleAttempt, contentVersion: 'demo-v1' })).toBe(false);
    expect(isQuizAttempt({ ...sampleAttempt, correctCount: 4 })).toBe(false);
    expect(isQuizAttempt({ ...sampleAttempt, completedLocalDate: '2026-02-30' })).toBe(false);
    expect(isQuizAttempt({ ...sampleAttempt, answers: { 'vacinacao-lit-1': 1 } })).toBe(false);

    const secondAttempt: QuizAttempt = {
      id: 'quiz-attempt-2',
      categoryId: 'aleatorio',
      mode: 'random',
      questionIds: ['vacinacao-lit-1', 'nutricao-lit-1', 'prevencao-lit-1', 'exercicios-lit-1', 'saude-mental-lit-1'],
      contentVersion: 'literacy-v1',
      answers: {
        'vacinacao-lit-1': 1,
        'nutricao-lit-1': 0,
        'prevencao-lit-1': 1,
        'exercicios-lit-1': 0,
        'saude-mental-lit-1': 0,
      },
      correctCount: 3,
      totalQuestions: 5,
      earnedXp: 30,
      completedAt: '2026-12-03T10:00:00.000Z',
      completedLocalDate: '2026-12-03',
    };

    const summary = summarizeQuizProgress([sampleAttempt, secondAttempt], literacyQuizCategories, '2026-12-04');
    expect(summary.totalQuizzes).toBe(2);
    expect(summary.totalQuestionsAnswered).toBe(8);
    expect(summary.totalCorrectAnswers).toBe(6);
    expect(summary.averageScorePercent).toBe(75);
    expect(summary.bestScorePercent).toBe(100);
    expect(summary.perfectQuizzes).toBe(1);
    expect(summary.level.totalXp).toBe(60);
    expect(summary.streak.current).toBe(2);
    expect(summary.streak.record).toBe(2);
    expect(summary.byCategory.map(c => c.categoryId)).toEqual(['vacinacao', 'aleatorio']);
    expect(summary.recentAttempts[0].id).toBe('quiz-attempt-1');
    expect(formatCivilDatePtBr('2026-12-04')).toBe('04/12/2026');
  });

  it('catálogo de literacia pontua sessões concluídas, enquanto sessões demo jamais geram QuizAttempt', async () => {
    const repo = createLiteracyQuizRepository();
    const categories = await repo.categories();
    const allQuestions = await repo.questions();
    expect(categories).toHaveLength(6);
    expect(allQuestions).toHaveLength(18);
    expect(allQuestions.every(q => q.isDemo === false)).toBe(true);
    expect(() => createLiteracyQuizRepository(demoQuizCategories, demoQuizQuestions).categories()).rejects.toThrow();
    expect(() => decodeQuizCatalogue(literacyQuizCategories, [...literacyQuizQuestions, demoQuizQuestions[0]])).toThrow();

    const pool = await repo.questions('vacinacao');
    let realSession = createQuizSession('quiz-real-1', categories[0], pool, 'category');
    expect(realSession.isDemo).toBe(false);
    expect(buildCompletedQuizAttempt(realSession, '2026-12-04T15:00:00.000Z', '2026-12-04')).toBeNull();

    for (const q of pool) {
      realSession = reduceQuizSession(realSession, { type: 'answer', questionId: q.id, answer: q.correctAnswer });
      realSession = reduceQuizSession(realSession, { type: 'advance', questionId: q.id });
    }
    const built = buildCompletedQuizAttempt(realSession, '2026-12-04T15:00:00.000Z', '2026-12-04');
    expect(built).toMatchObject({
      id: 'quiz-real-1',
      categoryId: 'vacinacao',
      correctCount: 3,
      totalQuestions: 3,
      earnedXp: 30,
      completedLocalDate: '2026-12-04',
    });

    const demoPool = demoQuizQuestions.filter(q => demoQuizCategories[0].questionIds.includes(q.id));
    let demoSession = createDemoQuizSession('demo-1', demoQuizCategories[0], demoPool, 'category');
    for (const q of demoPool) {
      demoSession = reduceQuizSession(demoSession, { type: 'answer', questionId: q.id, answer: q.correctAnswer });
      demoSession = reduceQuizSession(demoSession, { type: 'advance', questionId: q.id });
    }
    expect(buildCompletedQuizAttempt(demoSession, '2026-12-04T15:00:00.000Z', '2026-12-04')).toBeNull();
  });
});

describe('repositórios locais de perfil e progresso', () => {
  it('salva perfil local, alterna visitante/local sem apagar dados e preserva documento corrompido', async () => {
    const storage = createMemoryStorage();
    const profileRepo = createLocalProfileRepository(storage);

    expect(await profileRepo.load()).toEqual({ sessionMode: 'guest', profile: null });
    await expect(profileRepo.setSessionMode('local')).rejects.toThrow('Crie um perfil local antes de entrar.');

    const saved = await profileRepo.saveIdentity({ name: '  Marina  ', avatarId: 'leaf' }, '2026-12-04T10:00:00.000Z');
    expect(saved.sessionMode).toBe('local');
    expect(saved.profile?.name).toBe('Marina');

    const switchedGuest = await profileRepo.setSessionMode('guest');
    expect(switchedGuest.sessionMode).toBe('guest');
    expect(switchedGuest.profile?.name).toBe('Marina');

    const switchedBack = await profileRepo.setSessionMode('local');
    expect(switchedBack.sessionMode).toBe('local');

    const corruptedStorage = createMemoryStorage({ [PROFILE_STORAGE_KEY]: 'corrompido!' });
    const corruptedRepo = createLocalProfileRepository(corruptedStorage);
    await expect(corruptedRepo.load()).rejects.toBeInstanceOf(ProfileDataCorruptedError);
    await expect(corruptedRepo.saveIdentity({ name: 'Teste', avatarId: 'smile' })).rejects.toBeInstanceOf(ProfileDataCorruptedError);
    expect(corruptedStorage.dump()[PROFILE_STORAGE_KEY]).toBe('corrompido!');
  });

  it('grava tentativas de forma idempotente e serializada, preservando leituras ao limpar quizzes', async () => {
    const storage = createMemoryStorage();
    const progressRepo = createLocalProgressRepository(storage);

    const second: QuizAttempt = { ...sampleAttempt, id: 'quiz-attempt-2', earnedXp: 20, correctCount: 2 };
    await Promise.all([
      progressRepo.complete(sampleAttempt),
      progressRepo.complete(sampleAttempt),
      progressRepo.complete(second),
      progressRepo.markArticleRead('ms-vacinacao-1'),
      progressRepo.markArticleRead('ms-vacinacao-1'),
    ]);

    const attempts = await progressRepo.attempts();
    expect(attempts).toHaveLength(2);
    expect(await progressRepo.getById('quiz-attempt-1')).toMatchObject({ id: 'quiz-attempt-1', earnedXp: 30 });
    expect(await progressRepo.getById('inexistente')).toBeNull();

    await progressRepo.clearAttempts();
    expect(await progressRepo.attempts()).toEqual([]);
    const decodedAfterClear = decodeProgressDocument(storage.dump()[PROGRESS_STORAGE_KEY]);
    expect(decodedAfterClear.readArticleIds).toEqual(['ms-vacinacao-1']);

    const encodedDoc = encodeProgressDocument({ attempts: [sampleAttempt], readArticleIds: ['art-1'] });
    expect(decodeProgressDocument(encodedDoc).attempts).toHaveLength(1);

    const brokenIo: KeyValueStorage = {
      async getItem() { throw new Error('disk unavailable'); },
      async setItem() { throw new Error('disk full'); },
    };
    await expect(createLocalProgressRepository(brokenIo).attempts()).rejects.toBeInstanceOf(ProfileStorageError);
  });
});
