import AsyncStorage from '@react-native-async-storage/async-storage';
import { expect, it, jest } from '@jest/globals';
import { decodeProgressDocument, encodeProgressDocument, PROGRESS_STORAGE_KEY } from '../src/domain/profile';
import { createLocalProgressRepository } from '../src/features/profile/localProfileRepository';

it('preserva v1 legado sem fabricar metadados e mantém categoria/data de novas leituras', async () => {
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ version: 1, attempts: [], readArticleIds: ['old-news'] }));
  const repo = createLocalProgressRepository();
  expect((await repo.load()).articleReads).toBeUndefined();
  await repo.markArticleRead('old-news', 'nutrition');
  expect((await repo.load()).articleReads).toBeUndefined();
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 11, 11, 10));
  try {
    await repo.markArticleRead('new-news', 'nutrition');
    const first = await repo.load();
    expect(first.articleReads).toEqual([{ articleId: 'new-news', categoryId: 'nutrition',
      readAt: new Date().toISOString(), readLocalDate: '2026-12-11' }]);
    jest.setSystemTime(new Date(2026, 11, 12, 10));
    await repo.markArticleRead('new-news', 'prevention');
    await repo.complete({ id: 'quiz-after-reading', categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
      questionIds: ['q'], answers: { q: 0 }, correctCount: 1, totalQuestions: 1, earnedXp: 10,
      completedAt: new Date().toISOString(), completedLocalDate: '2026-12-12' });
    expect((await repo.load()).articleReads).toEqual(first.articleReads);
    await repo.clearAttempts();
    const restored = await createLocalProgressRepository().load();
    expect(restored.articleReads).toEqual(first.articleReads);
    expect(restored.readArticleIds).toEqual(['old-news', 'new-news']);
  } finally { jest.useRealTimers(); }
});

it('recusa metadados inválidos/duplicados sem sobrescrever bytes salvos', async () => {
  const record = { articleId: 'news-1', categoryId: 'nutrition' as const, readAt: '2026-12-11T12:00:00.000Z', readLocalDate: '2026-12-11' };
  for (const articleReads of [[{ ...record, readLocalDate: '2026-02-30' }], [record, record], [{ ...record, categoryId: 'inventada' }], [{ ...record, articleId: 'unlisted' }]]) {
    const raw = JSON.stringify({ version: 1, attempts: [], readArticleIds: ['news-1'], articleReads });
    expect(() => decodeProgressDocument(raw)).toThrow();
    await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, raw);
    await expect(createLocalProgressRepository().markArticleRead('news-2', 'nutrition')).rejects.toThrow();
    expect(await AsyncStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(raw);
  }
  expect(() => encodeProgressDocument({ attempts: [], readArticleIds: [], articleReads: [record] })).toThrow();
});
