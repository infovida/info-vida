import { isQuizAttempt } from './profile';
import type { AppNotification, QuizAttempt } from '../services/contracts';

export const NOTIFICATIONS_STORAGE_KEY = 'infovida.notifications.v1';
export type NotificationReceipts = Readonly<Record<string, string>>;
const validId = (id: string) => /^quiz:[a-zA-Z0-9_-]{1,200}$/.test(id);

export function decodeNotificationReceipts(raw: string | null): NotificationReceipts {
  if (raw === null) return {};
  const doc: unknown = JSON.parse(raw);
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('Documento inválido');
  const data = doc as Record<string, unknown>;
  const receipts = data.readAtById;
  if (data.version !== 1 || !receipts || typeof receipts !== 'object' || Array.isArray(receipts)) {
    throw new Error('Formato de notificações incompatível');
  }
  for (const [id, at] of Object.entries(receipts)) {
    if (!validId(id) || typeof at !== 'string' || !Number.isFinite(Date.parse(at))
      || new Date(at).toISOString() !== at) throw new Error('Registro de leitura inválido');
  }
  return { ...receipts } as Record<string, string>;
}

export function encodeNotificationReceipts(receipts: NotificationReceipts): string {
  const raw = JSON.stringify({ version: 1, readAtById: receipts });
  decodeNotificationReceipts(raw);
  return raw;
}

export function quizNotifications(attempts: readonly QuizAttempt[], receipts: NotificationReceipts): AppNotification[] {
  const items = new Map<string, AppNotification>();
  for (const attempt of attempts) {
    const id = `quiz:${attempt.id}`;
    if (!isQuizAttempt(attempt) || !validId(id) || items.has(id)) continue;
    items.set(id, {
      id, type: 'information', title: 'Quiz concluído',
      message: `Resultado salvo: ${attempt.correctCount} de ${attempt.totalQuestions} acertos • ${attempt.earnedXp} XP.`,
      createdAt: attempt.completedAt, isDemo: false,
      ...(receipts[id] ? { readAt: receipts[id] } : {}),
      target: { kind: 'quiz', id: attempt.id },
    });
  }
  return [...items.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id));
}

export function notificationUnreadCount(items: readonly AppNotification[]): number {
  return items.filter(item => !item.readAt).length;
}
