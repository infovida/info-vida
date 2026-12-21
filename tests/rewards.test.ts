import { describe, expect, it } from '@jest/globals';
import { summarizeRewards } from '../src/domain/rewards';
import { calculateLevelProgress } from '../src/domain/profile';
import type { QuizAttempt } from '../src/services/contracts';

function attempt(id: string, date = '2026-12-01', perfect = true): QuizAttempt {
  return { id, categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
    questionIds: ['q'], answers: { q: 0 }, correctCount: perfect ? 1 : 0, totalQuestions: 1,
    earnedXp: perfect ? 10 : 0, completedLocalDate: date, completedAt: `${date}T12:00:00Z` };
}
describe('recompensas reais', () => {
  it.each([[0, 1, 500], [499, 1, 1], [500, 2, 500], [501, 2, 499], [2150, 5, 350]])(
    'mantém XP %i coerente com Perfil', (xp, level, missing) => {
      expect(calculateLevelProgress(xp)).toMatchObject({ level, xpForNextLevel: missing });
    });
  it('inicia vazio e ignora demo, duplicatas e datas futuras', () => {
    const real = attempt('real');
    const summary = summarizeRewards([real, real, { ...attempt('demo'), contentVersion: 'demo-v1' }, attempt('future', '2026-12-12')], '2026-12-11');
    expect(summary.level.totalXp).toBe(10);
    expect(summary.earnedCount).toBe(1);
    expect(summarizeRewards([], '2026-12-11').achievements.every(a => !a.earnedDate && a.current === 0)).toBe(true);
  });
  it('usa a primeira data de obtenção, independente da ordem e de reabrir', () => {
    const attempts = Array.from({ length: 26 }, (_, index) => attempt(`a-${index}`, index < 24 ? '2026-12-01' : '2026-12-02'));
    const result = summarizeRewards(attempts.reverse(), '2026-12-11');
    expect(result.achievements.filter(a => ['iniciante', 'mestre', 'perfeccionista'].includes(a.id)).map(a => [a.current, a.earnedDate])).toEqual([
      [1, '2026-12-01'], [25, '2026-12-02'], [5, '2026-12-01'],
    ]);
    expect(summarizeRewards(attempts, '2026-12-12').achievements).toEqual(result.achievements);
    expect(result.level.totalXp).toBe(260);
  });
  it('não confunde quiz concluído com quiz perfeito', () => {
    const result = summarizeRewards(Array.from({ length: 5 }, (_, i) => attempt(`a-${i}`, '2026-12-01', false)), '2026-12-11');
    expect(result.achievements[6]).toMatchObject({ current: 0, earnedDate: undefined });
    expect(result.earnedCount).toBe(1);
  });
});

it('desbloqueia as sete medalhas com datas reais e preserva sequência conquistada após interrupção', () => {
  const categories = Array.from({ length: 6 }, (_, index) => ({ id: index === 0 ? 'vacinacao' : `tema-${index}`,
    label: `Tema ${index}`, emoji: '📘', gradientColors: ['#1565C0', '#42A5F5'], questionIds: [`tema-${index}-1`, `tema-${index}-2`] }));
  const attempts = Array.from({ length: 25 }, (_, index) => {
    const category = categories[index % 6];
    const date = `2026-12-0${Math.floor(index / 4) + 1}`;
    return { ...attempt(`full-${index}`, date), categoryId: category.id,
      questionIds: [...category.questionIds], answers: Object.fromEntries(category.questionIds.map(id => [id, 0])),
      correctCount: 2, totalQuestions: 2, earnedXp: 20 };
  });
  const reads = Array.from({ length: 5 }, (_, index) => ({ articleId: `news-${index}`, categoryId: 'nutrition' as const,
    readAt: `2026-12-0${index + 1}T12:00:00.000Z`, readLocalDate: `2026-12-0${index + 1}` }));
  const result = summarizeRewards(attempts.reverse(), '2026-12-11', reads.reverse(), categories);
  expect(result.earnedCount).toBe(7);
  expect(result.achievements.find(a => a.id === 'sequencia')?.earnedDate).toBe('2026-12-07');
  expect(result.achievements.find(a => a.id === 'hidratado')?.earnedDate).toBe('2026-12-05');
  expect(result.achievements.find(a => a.id === 'explorador')?.earnedDate).toBe('2026-12-02');
  expect(result.streak.current).toBe(0);
  expect(result.level.totalXp).toBe(500);
});

it('não aceita rodada parcial/aleatória para categoria e não soma leituras repetidas ou futuras', () => {
  const category = { id: 'vacinacao', label: 'Vacinação', emoji: '💉', gradientColors: ['#1565C0', '#42A5F5'], questionIds: ['q', 'q2'] };
  const partial = attempt('partial');
  const random = { ...partial, id: 'random', mode: 'random' as const, questionIds: ['q', 'q2'], answers: { q: 0, q2: 0 }, totalQuestions: 2, correctCount: 2 };
  const read = { articleId: 'news-1', categoryId: 'nutrition' as const, readAt: '2026-12-01T12:00:00.000Z', readLocalDate: '2026-12-01' };
  const result = summarizeRewards([partial, random], '2026-12-11', [read, read, { ...read, articleId: 'future', readLocalDate: '2026-12-12' }], [category]);
  expect(result.achievements.find(a => a.id === 'vacinado')?.current).toBe(0);
  expect(result.achievements.find(a => a.id === 'explorador')?.current).toBe(0);
  expect(result.achievements.find(a => a.id === 'hidratado')?.current).toBe(1);
});
