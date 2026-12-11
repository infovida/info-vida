import AsyncStorage from '@react-native-async-storage/async-storage';

import { decodeNotificationReceipts, encodeNotificationReceipts, NOTIFICATIONS_STORAGE_KEY, quizNotifications } from '../../domain/notifications';
import type { NotificationRepository, QuizAttempt } from '../../services/contracts';
import { defaultProgressRepository } from '../profile/localProfileRepository';
import type { KeyValueStorage } from '../reminders/localReminderRepository';

export function createLocalNotificationRepository({
  storage = AsyncStorage,
  loadAttempts = () => defaultProgressRepository.attempts(),
  now = () => new Date(),
}: {
  storage?: KeyValueStorage;
  loadAttempts?: () => Promise<readonly QuizAttempt[]>;
  now?: () => Date;
} = {}): NotificationRepository {
  let queue: Promise<unknown> = Promise.resolve();
  const enqueue = <T,>(operation: () => Promise<T>) => {
    const result = queue.then(operation, operation);
    queue = result.then(() => undefined, () => undefined);
    return result;
  };
  const read = async () => {
    let raw: string | null;
    try { raw = await storage.getItem(NOTIFICATIONS_STORAGE_KEY); }
    catch { throw new Error('Não foi possível acessar o armazenamento das notificações.'); }
    try { return decodeNotificationReceipts(raw); }
    catch { throw new Error('Os dados salvos de notificações estão inválidos e foram preservados.'); }
  };
  return {
    list: () => enqueue(async () => {
      const [attempts, receipts] = await Promise.all([loadAttempts(), read()]);
      return quizNotifications(attempts, receipts);
    }),
    markRead: ids => enqueue(async () => {
      const [attempts, receipts] = await Promise.all([loadAttempts(), read()]);
      const items = quizNotifications(attempts, receipts);
      const requested = new Set(ids);
      const eligible = items.filter(item => requested.has(item.id) && !item.readAt);
      if (!eligible.length) return;
      const currentIds = new Set(items.map(item => item.id));
      const updated = Object.fromEntries(Object.entries(receipts).filter(([id]) => currentIds.has(id)));
      const timestamp = now().toISOString();
      for (const item of eligible) updated[item.id] = timestamp;
      await storage.setItem(NOTIFICATIONS_STORAGE_KEY, encodeNotificationReceipts(updated));
    }),
  };
}
