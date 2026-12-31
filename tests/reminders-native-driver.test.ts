import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { type Reminder } from '../src/domain/reminders';
import {
  ANDROID_CHANNEL_ID,
  SCHEDULES_STORAGE_KEY,
  createReminderNotificationService,
} from '../src/features/reminders/reminderNotifications';
import type { KeyValueStorage } from '../src/features/reminders/localReminderRepository';

function createMemoryStorage(): KeyValueStorage & { dump: () => Record<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: async key => map.get(key) ?? null,
    setItem: async (key, value) => { map.set(key, value); },
    dump: () => Object.fromEntries(map),
  };
}

// The real SDK parser catches formats that a permissive scheduler mock accepts.
const { parseTrigger } = jest.requireActual<typeof import('expo-notifications/build/scheduleNotificationAsync')>(
  'expo-notifications/build/scheduleNotificationAsync',
);
const reminder: Reminder = {
  id: 'private-reminder', name: 'Nome privado', dose: 'Dose privada', notes: 'Observação privada',
  active: true, time: '08:00', days: [1, 3, 5],
};

describe('driver nativo de lembretes e contrato do SDK instalado', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.mocked(Notifications.scheduleNotificationAsync).mockReset().mockImplementation(async request => {
      parseTrigger(request.trigger);
      return `scheduled-${JSON.stringify(request.trigger)}`;
    });
    jest.mocked(Notifications.setNotificationChannelAsync).mockClear();
    jest.mocked(Notifications.cancelScheduledNotificationAsync).mockClear();
    jest.mocked(Notifications.requestPermissionsAsync).mockClear();
  });

  it.each([
    { days: [0, 1, 2, 3, 4, 5, 6], count: 2, type: 'daily' },
    { days: [1, 3, 5], count: 6, type: 'weekly' },
  ])('agenda $type com canal no gatilho e conteúdo genérico', async ({ days, count, type }) => {
    const service = createReminderNotificationService({ storage: createMemoryStorage() });
    expect(await service.syncReminder({ ...reminder, days }, true)).toEqual({ scheduled: true });
    const requests = jest.mocked(Notifications.scheduleNotificationAsync).mock.calls.map(([request]) => request);
    expect(requests).toHaveLength(count);
    for (const request of requests) {
      expect(parseTrigger(request.trigger)).toMatchObject({ type, channelId: ANDROID_CHANNEL_ID });
      expect(request.content).not.toHaveProperty('channelId');
      expect(JSON.stringify(request.content)).not.toMatch(/Nome privado|Dose privada|Observação privada/);
    }
    expect(requests.slice(0, count / 2).map(request => parseTrigger(request.trigger))).toEqual(
      days.length === 7
        ? [expect.objectContaining({ hour: 7, minute: 30 })]
        : [2, 4, 6].map(weekday => expect.objectContaining({ weekday, hour: 7, minute: 30 })),
    );
  });

  it('cria o canal antes de pedir permissão', async () => {
    const order: string[] = [];
    jest.spyOn(Notifications, 'setNotificationChannelAsync').mockImplementationOnce(async () => {
      order.push('channel'); return null;
    });
    jest.spyOn(Notifications, 'getPermissionsAsync').mockImplementationOnce(async () => {
      order.push('permission');
      return { granted: false, status: 'undetermined' as Notifications.PermissionStatus, canAskAgain: true, expires: 'never' };
    });
    const service = createReminderNotificationService({ storage: createMemoryStorage() });
    expect(await service.requestPermission()).toBe('granted');
    expect(order).toEqual(['channel', 'permission']);
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('não agenda quando a criação do canal falha e permite tentar novamente', async () => {
    const service = createReminderNotificationService({ storage: createMemoryStorage() });
    jest.spyOn(Notifications, 'setNotificationChannelAsync').mockRejectedValueOnce(new Error('Channel failed'));
    expect(await service.syncReminder(reminder, true)).toEqual({ scheduled: false });
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(await service.syncReminder(reminder, true)).toEqual({ scheduled: true });
  });

  it('cancela a parte já agendada se um dia falha, sem fallback inválido', async () => {
    const storage = createMemoryStorage();
    const service = createReminderNotificationService({ storage });
    const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
    schedule.mockResolvedValueOnce('first-day').mockRejectedValueOnce(new Error('OS unavailable'));
    expect(await service.syncReminder(reminder, true)).toEqual({ scheduled: false });
    expect(schedule).toHaveBeenCalledTimes(2);
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('first-day');
    expect(JSON.parse(storage.dump()[SCHEDULES_STORAGE_KEY]).byReminderId).toEqual({});
    schedule.mockClear();
    expect(await service.syncReminder(reminder, true)).toEqual({ scheduled: true });
    expect(schedule).toHaveBeenCalledTimes(6);
  });

  it('usa gatilhos válidos no iOS sem canal Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const service = createReminderNotificationService({ storage: createMemoryStorage() });
    expect(await service.syncReminder(reminder, true)).toEqual({ scheduled: true });
    expect(Notifications.setNotificationChannelAsync).not.toHaveBeenCalled();
    for (const [request] of jest.mocked(Notifications.scheduleNotificationAsync).mock.calls) {
      expect(request.trigger).not.toHaveProperty('channelId');
      expect(() => parseTrigger(request.trigger)).not.toThrow();
    }
  });
});
