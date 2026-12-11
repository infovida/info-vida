import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { notificationUnreadCount } from '../../domain/notifications';
import type { AppNotification, NotificationRepository } from '../../services/contracts';
import { useProfile } from '../profile/ProfileProvider';
import { createLocalNotificationRepository } from './localNotificationRepository';

interface NotificationsValue {
  status: 'loading' | 'ready' | 'error'; items: readonly AppNotification[];
  error?: string; actionError?: string; busy: boolean; unread: number;
  reload: () => Promise<void>;
  markRead: (ids: readonly string[]) => Promise<boolean>;
}
const Context = createContext<NotificationsValue | null>(null);

export function NotificationsProvider({ children, repository: supplied }: PropsWithChildren<{ repository?: NotificationRepository }>) {
  const profile = useProfile();
  const [repository] = useState(() => supplied ?? createLocalNotificationRepository());
  const [state, setState] = useState<{ status: NotificationsValue['status']; items: readonly AppNotification[]; error?: string }>({ status: 'loading', items: [] });
  const [actionError, setActionError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const alive = useRef(false);
  const request = useRef(0);
  const writing = useRef(false);

  const reloadItems = useCallback(async () => {
    const generation = ++request.current;
    setState(current => ({ ...current, status: 'loading', error: undefined }));
    try {
      const items = await repository.list();
      if (alive.current && generation === request.current) setState({ status: 'ready', items });
    } catch (err) {
      if (alive.current && generation === request.current) setState(current => ({ ...current, status: 'error',
        error: err instanceof Error ? err.message : 'Não foi possível carregar as notificações.' }));
    }
  }, [repository]);

  useEffect(() => {
    alive.current = true;
    const listener = AppState.addEventListener('change', state => { if (state === 'active') void reloadItems(); });
    return () => { alive.current = false; listener.remove(); };
  }, [reloadItems]);
  useEffect(() => { void reloadItems(); }, [reloadItems, profile.attempts]);

  const reload = async () => {
    if (profile.status === 'error') await profile.reload();
    await reloadItems();
  };
  const markRead = async (ids: readonly string[]): Promise<boolean> => {
    if (writing.current || state.status !== 'ready') return false;
    writing.current = true;
    setBusy(true); setActionError(undefined);
    try {
      await repository.markRead(ids);
      const generation = ++request.current;
      const items = await repository.list();
      if (alive.current && generation === request.current) setState({ status: 'ready', items });
      return true;
    } catch {
      if (alive.current) setActionError('Não foi possível salvar a leitura das notificações. Tente novamente.');
      return false;
    } finally {
      writing.current = false;
      if (alive.current) setBusy(false);
    }
  };
  return <Context.Provider value={{ ...state, actionError, busy, unread: notificationUnreadCount(state.items), reload, markRead }}>{children}</Context.Provider>;
}

export function useNotifications() {
  const context = useContext(Context);
  if (!context) throw new Error('NotificationsProvider ausente');
  return context;
}
export function useOptionalNotifications() { return useContext(Context); }
