import { describe, expect, it, jest } from '@jest/globals';

import { decodeNotificationReceipts, encodeNotificationReceipts, NOTIFICATIONS_STORAGE_KEY, quizNotifications } from '../src/domain/notifications';
import { createLocalNotificationRepository } from '../src/features/notifications/localNotificationRepository';
import type { QuizAttempt } from '../src/services/contracts';

export const notificationAttempt: QuizAttempt = {
  id: 'quiz-notification', categoryId: 'vacinacao', mode: 'category', contentVersion: 'literacy-v1',
  questionIds: ['vacinacao-lit-1'], answers: { 'vacinacao-lit-1': 1 }, correctCount: 1,
  totalQuestions: 1, earnedXp: 10, completedAt: '2026-12-06T12:00:00.000Z', completedLocalDate: '2026-12-06',
};
function fixture() {
  const data = new Map<string, string>();
  const storage = {
    getItem: jest.fn(async (key: string) => data.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => { data.set(key, value); }),
    removeItem: jest.fn(async (key: string) => { data.delete(key); }),
  };
  let attempts = [notificationAttempt];
  const repo = createLocalNotificationRepository({ storage, loadAttempts: async () => attempts, now: () => new Date('2026-12-06T15:00:00.000Z') });
  return { data, storage, repo, setAttempts: (next: QuizAttempt[]) => { attempts = next; } };
}
describe('avisos de atividades reais', () => {
  it('deduplica, ordena pela data original e rejeita demonstrações', () => {
    const newer = { ...notificationAttempt, id: 'quiz-new', completedAt: '2026-12-06T13:00:00.000Z' };
    const items = quizNotifications([notificationAttempt, notificationAttempt, newer, { ...notificationAttempt, id: 'demo-1', contentVersion: 'demo-v1' }], {});
    expect(items.map(item => item.id)).toEqual(['quiz:quiz-new', 'quiz:quiz-notification']);
    expect(items[1]).toMatchObject({ createdAt: notificationAttempt.completedAt, isDemo: false, target: { kind: 'quiz', id: notificationAttempt.id } });
  });
  it('persiste apenas IDs existentes, conserva primeira leitura e serializa ações', async () => {
    const { repo, storage, data } = fixture();
    await Promise.all([repo.markRead(['quiz:quiz-notification', 'quiz:unknown']), repo.markRead(['quiz:quiz-notification'])]);
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(decodeNotificationReceipts(data.get(NOTIFICATIONS_STORAGE_KEY)!)).toEqual({ 'quiz:quiz-notification': '2026-12-06T15:00:00.000Z' });
    expect((await repo.list())[0].readAt).toBe('2026-12-06T15:00:00.000Z');
  });
  it.each(['{', '{"version":2,"readAtById":{}}', '{"version":1,"readAtById":{"bad":"today"}}'])('preserva documento inválido: %s', async raw => {
    const { repo, data, storage } = fixture(); data.set(NOTIFICATIONS_STORAGE_KEY, raw);
    await expect(repo.list()).rejects.toThrow('preservados');
    await expect(repo.markRead(['quiz:quiz-notification'])).rejects.toThrow('preservados');
    expect(storage.setItem).not.toHaveBeenCalled(); expect(data.get(NOTIFICATIONS_STORAGE_KEY)).toBe(raw);
  });
  it('recupera fila após falha de gravação, sem confirmar leitura antes de salvar', async () => {
    const { repo, storage } = fixture(); storage.setItem.mockRejectedValueOnce(new Error('full'));
    await expect(repo.markRead(['quiz:quiz-notification'])).rejects.toThrow();
    expect((await repo.list())[0].readAt).toBeUndefined();
    await repo.markRead(['quiz:quiz-notification']); expect((await repo.list())[0].readAt).toBeDefined();
  });
  it('lote capturado não lê itens novos e recibos não recriam histórico apagado', async () => {
    const { repo, setAttempts, data } = fixture();
    const captured = (await repo.list()).map(item => item.id);
    setAttempts([notificationAttempt, { ...notificationAttempt, id: 'quiz-next' }]);
    await repo.markRead(captured);
    expect((await repo.list()).find(item => item.id === 'quiz:quiz-next')?.readAt).toBeUndefined();
    setAttempts([]); expect(await repo.list()).toEqual([]);
    expect(data.has(NOTIFICATIONS_STORAGE_KEY)).toBe(true);
    setAttempts([{ ...notificationAttempt, id: 'quiz-third' }]); await repo.markRead(['quiz:quiz-third']);
    expect(Object.keys(decodeNotificationReceipts(data.get(NOTIFICATIONS_STORAGE_KEY)!))).toEqual(['quiz:quiz-third']);
  });
  it('valida timestamps canônicos e versão no encode', () => {
    expect(() => encodeNotificationReceipts({ 'quiz:a': 'yesterday' })).toThrow();
    expect(decodeNotificationReceipts(null)).toEqual({});
  });
});
