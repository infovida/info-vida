import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import type { NewsCatalogueState, NewsCatalogueStore } from '../../services/news/newsCatalogueStore';
import { createProductionNewsStore } from '../../services/news/productionNewsStore';

type ContextValue = {
  state: NewsCatalogueState | null; refreshing: boolean; failed: boolean; observedAt: number;
  refresh: (force?: boolean) => Promise<void>; store: NewsCatalogueStore; lookup: NewsCatalogueStore['getById'];
};
const NewsContext = createContext<ContextValue | null>(null);
export function NewsProvider({ children, store: injected }: { children: ReactNode; store?: NewsCatalogueStore }) {
  const [store] = useState(() => injected ?? createProductionNewsStore());
  const [state, setState] = useState<NewsCatalogueState | null>(null);
  const [observedAt, setObservedAt] = useState(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const alive = useRef(false);
  const pending = useRef<Promise<void> | null>(null);
  const refresh = useCallback((force = false): Promise<void> => {
    if (pending.current) return pending.current;
    setRefreshing(true);
    const request = store.refresh(force).then(next => { if (alive.current) { setState(next); setObservedAt(Date.now()); setFailed(false); } })
      .catch(() => { if (alive.current) setFailed(true); })
      .finally(() => { pending.current = null; if (alive.current) setRefreshing(false); });
    pending.current = request;
    return request;
  }, [store]);
  const lookup = useCallback(async (id: string) => {
    const result = await store.getById(id);
    const next = await store.read();
    if (alive.current) { setState(next); setObservedAt(Date.now()); }
    return result;
  }, [store]);
  useEffect(() => {
    alive.current = true;
    void store.read().then(next => {
      if (!alive.current) return;
      setState(next);
      void refresh();
    }).catch(() => { if (alive.current) setFailed(true); });
    const listener = AppState.addEventListener('change', value => { if (value === 'active') void refresh(); });
    return () => { alive.current = false; listener.remove(); };
  }, [store, refresh]);
  return <NewsContext.Provider value={{ state, refreshing, failed, observedAt, refresh, store, lookup }}>{children}</NewsContext.Provider>;
}
export function useNews() {
  const value = useContext(NewsContext);
  if (!value) throw new Error('NewsProvider não encontrado');
  return value;
}
