import { decodeNewsCatalogue, isNewsTimestamp, type NewsCatalogue, type RealNewsCategory, filterNews } from '../../domain/news';

export const NEWS_CACHE_KEY = 'infovida.news.catalogue.v1';
export interface NewsStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
export interface NewsCatalogueState {
  catalogue: NewsCatalogue;
  origin: 'snapshot' | 'cache' | 'remote';
  lastCheckedAt: string | null;
  cacheIssue: boolean;
  updateFailed: boolean;
}
const HOURS_6 = 6 * 60 * 60 * 1000;

/** Shared catalogue used by feed and detail. Storage and transport are injectable. */
export function createNewsCatalogueStore(options: {
  snapshot: unknown; storage: NewsStorage; loadRemote: () => Promise<NewsCatalogue>; now?: () => Date;
}) {
  const now = options.now ?? (() => new Date());
  let state: NewsCatalogueState = { catalogue: decodeNewsCatalogue(options.snapshot, now()),
    origin: 'snapshot', lastCheckedAt: null, cacheIssue: false, updateFailed: false };
  let initialization: Promise<void> | undefined;
  let active: Promise<NewsCatalogueState> | undefined;
  let lastAttempt: number | undefined;
  let preserveInvalidCache = false;
  const readState = (): NewsCatalogueState => ({ ...state,
    catalogue: { ...state.catalogue, items: state.catalogue.items.map(item => ({ ...item })), withdrawnIds: [...state.catalogue.withdrawnIds] } });
  function initialize(): Promise<void> {
    initialization ??= (async () => {
      try {
        const raw = await options.storage.getItem(NEWS_CACHE_KEY);
        if (raw === null) return;
        const envelope = JSON.parse(raw) as Record<string, unknown>;
        if (!envelope || envelope.version !== 1 || !isNewsTimestamp(envelope.lastCheckedAt)
          || Date.parse(envelope.lastCheckedAt) > now().getTime()) throw new Error('Cache inválido');
        const cached = decodeNewsCatalogue(envelope.catalogue, now());
        const snapshotLosesWithdrawal = cached.withdrawnIds.some(id => !state.catalogue.withdrawnIds.includes(id));
        if (cached.revision >= state.catalogue.revision || snapshotLosesWithdrawal) {
          // A newer bundled snapshot must not resurrect an ID previously withdrawn online.
          state = { ...state, catalogue: cached, origin: 'cache', lastCheckedAt: envelope.lastCheckedAt,
            cacheIssue: snapshotLosesWithdrawal && cached.revision < state.catalogue.revision };
        }
      } catch {
        preserveInvalidCache = true;
        state = { ...state, cacheIssue: true };
      }
    })();
    return initialization;
  }
  async function refresh(force = false): Promise<NewsCatalogueState> {
    await initialize();
    if (active) return active;
    const clock = now().getTime();
    if ((lastAttempt !== undefined && clock >= lastAttempt && clock - lastAttempt < 30000)
      || (!force && state.lastCheckedAt && clock >= Date.parse(state.lastCheckedAt)
        && clock - Date.parse(state.lastCheckedAt) < HOURS_6)) return readState();
    lastAttempt = clock;
    active = (async () => {
      try {
        const incoming = decodeNewsCatalogue(await options.loadRemote(), now());
        const current = state.catalogue;
        if (incoming.revision < current.revision) throw new Error('Revisão antiga');
        if (incoming.revision === current.revision && JSON.stringify(incoming) !== JSON.stringify(current)) {
          throw new Error('Conteúdo alterado sem nova revisão');
        }
        // Tombstones are permanent during MVP: newer revisions cannot revive a withdrawn ID.
        if (current.withdrawnIds.some(id => !incoming.withdrawnIds.includes(id))) throw new Error('Retirada perdida');
        state = { ...state, catalogue: incoming, origin: 'remote', lastCheckedAt: now().toISOString(), updateFailed: false };
        if (preserveInvalidCache && force) {
          // Explicit refresh may repair cache only after preserving unreadable bytes separately.
          try {
            const raw = await options.storage.getItem(NEWS_CACHE_KEY);
            if (raw !== null) {
              const backupKey = `${NEWS_CACHE_KEY}.invalid.${now().getTime()}`;
              if (await options.storage.getItem(backupKey) !== null) throw new Error('Backup já existe');
              await options.storage.setItem(backupKey, raw);
            }
            preserveInvalidCache = false;
          } catch { state = { ...state, cacheIssue: true }; }
        }
        if (!preserveInvalidCache) {
          try {
            await options.storage.setItem(NEWS_CACHE_KEY, JSON.stringify({ version: 1, catalogue: incoming, lastCheckedAt: state.lastCheckedAt }));
            state = { ...state, cacheIssue: false };
          } catch { state = { ...state, cacheIssue: true }; }
        }
      } catch { state = { ...state, updateFailed: true }; }
      return readState();
    })();
    try { return await active; } finally { active = undefined; }
  }
  return {
    async read() { await initialize(); return readState(); },
    refresh,
    async list(categoryId?: RealNewsCategory | 'all') { await initialize(); return filterNews(state.catalogue, categoryId); },
    async getById(id: string) {
      await initialize();
      if (state.catalogue.withdrawnIds.includes(id)) return { status: 'withdrawn' as const };
      let found = state.catalogue.items.find(item => item.id === id);
      if (!found) { await refresh(); found = state.catalogue.items.find(item => item.id === id); }
      if (state.catalogue.withdrawnIds.includes(id)) return { status: 'withdrawn' as const };
      if (found) return { status: 'ready' as const, item: { ...found } };
      return { status: state.updateFailed || !state.lastCheckedAt ? 'unavailable' as const : 'not-found' as const };
    },
  };
}

export type NewsCatalogueStore = ReturnType<typeof createNewsCatalogueStore>;
