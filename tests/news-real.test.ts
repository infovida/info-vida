import { describe, expect, it, jest } from '@jest/globals';

import { decodeNewsCatalogue, filterNews, newsCivilDate, validateNewsUrl, type NewsCatalogue } from '../src/domain/news';
import { createNewsTransport, NEWS_MAX_BYTES, type NewsFetch } from '../src/services/news/catalogueTransport';
import { createNewsCatalogueStore, NEWS_CACHE_KEY, type NewsStorage } from '../src/services/news/newsCatalogueStore';

const date = new Date('2026-11-26T12:00:00Z');
const now = () => date;
function sample(revision = 1): NewsCatalogue {
  return { schemaVersion: 1, revision, generatedAt: date.toISOString(), withdrawnIds: [], items: [{
    kind: 'real-news', id: 'news-a', categoryId: 'prevention', title: 'Título de teste do contrato',
    summary: 'Descrição sintética usada somente em teste.', sourceId: 'agencia-brasil',
    sourceUrl: 'https://agenciabrasil.ebc.com.br/saude/noticia/2026-11/teste',
    publishedDate: '2026-11-25', reviewedAt: date.toISOString(), attribution: 'Agência Brasil',
  }] };
}
function memory(raw?: string) {
  let saved = raw ?? null;
  const storage: NewsStorage = { getItem: jest.fn(async () => saved), setItem: jest.fn(async (_key: string, value: string) => { saved = value; }) };
  return { storage, raw: () => saved };
}
function response(value: unknown, headers: Record<string, string> = { 'content-type': 'application/json' }, ok = true) {
  return { ok, headers: { get: (name: string) => headers[name] ?? null }, text: async () => JSON.stringify(value) } as Response;
}

describe('catálogo real: contrato e origem', () => {
  it('ordena, filtra e devolve cópias sem interpretar data civil como horário', () => {
    const a = sample();
    a.items.push({ ...a.items[0], id: 'news-b', sourceUrl: `${a.items[0].sourceUrl}-b`, publishedDate: '2026-11-26', categoryId: 'general-health' });
    const catalogue = decodeNewsCatalogue(a, date);
    expect(catalogue.items.map(item => item.id)).toEqual(['news-b', 'news-a']);
    expect(filterNews(catalogue, 'prevention')).toHaveLength(1);
    expect(filterNews(catalogue, 'nutrition')).toEqual([]);
    filterNews(catalogue, 'all')[0].title = 'mutação';
    expect(catalogue.items[0].title).not.toBe('mutação');
    expect(newsCivilDate(new Date('2026-11-27T01:00:00Z'))).toBe('2026-11-26');
  });
  it('rejeita origens semelhantes, protocolos, credenciais e caminhos não aprovados', () => {
    for (const url of ['http://agenciabrasil.ebc.com.br/saude/noticia/a',
      'https://agenciabrasil.ebc.com.br.evil.test/saude/noticia/a', 'javascript:alert(1)',
      'https://user@agenciabrasil.ebc.com.br/saude/noticia/a',
      'https://agenciabrasil.ebc.com.br:8443/saude/noticia/a',
      'https://agenciabrasil.ebc.com.br/economia/noticia/a',
      'https://agenciabrasil.ebc.com.br/saude/noticia/%2foutro',
      'https://agenciabrasil.ebc.com.br/saude/noticia/a#fragmento',
      'https://www.gov.br/outro/pt-br/assuntos/noticias/a']) {
      expect(() => validateNewsUrl(url, 'agencia-brasil')).toThrow();
    }
    expect(validateNewsUrl('https://www.gov.br/saude/pt-br/assuntos/noticias/2026/a', 'ministerio-saude')).toContain('/saude/');
  });
  it('rejeita documento incompleto, fixtures, datas falsas e duplicatas integralmente', () => {
    const c = sample(); const a = c.items[0];
    for (const value of [null, [], {}, { ...c, schemaVersion: 2 }, { ...c, revision: 0 },
      { ...c, generatedAt: 'ontem' }, { ...c, items: [a, a] },
      { ...c, items: [a, { ...a, id: 'news-b' }] },
      { ...c, withdrawnIds: ['news-a'] }, { ...c, withdrawnIds: ['x', 'x'] },
      ...[{ kind: 'demo' }, { title: '<b>texto</b>' }, { summary: ' ' }, { author: '' },
        { categoryId: 'all' }, { sourceId: '__proto__' }, { publishedDate: '2026-02-30' },
        { publishedDate: '2026-11-27' }, { reviewedAt: '2026-02-30T00:00:00Z' },
        { title: 'a'.repeat(241) }].map(patch => ({ ...c, items: [{ ...a, ...patch }] }))]) {
      expect(() => decodeNewsCatalogue(value, date)).toThrow();
    }
    expect(decodeNewsCatalogue({ ...c, items: [] }, date).items).toEqual([]);
  });
});

describe('catálogo remoto: transporte limitado', () => {
  it('envia requisição sem credenciais e valida JSON, HTTP, MIME e tamanho', async () => {
    const fetcher = jest.fn<NewsFetch>().mockResolvedValue(response(sample()));
    expect(await createNewsTransport('https://example.org/news.json', { fetch: fetcher, now })()).toEqual(sample());
    expect(fetcher).toHaveBeenCalledWith('https://example.org/news.json', expect.objectContaining({ credentials: 'omit', signal: expect.any(AbortSignal) }));
    for (const result of [response(sample(), {}, false), response(sample(), { 'content-type': 'text/html' }),
      response(sample(), { 'content-type': 'application/json', 'content-length': String(NEWS_MAX_BYTES + 1) }),
      response({ ...sample(), items: null }), response('á'.repeat(NEWS_MAX_BYTES))]) {
      await expect(createNewsTransport('https://example.org/news.json', { fetch: jest.fn<NewsFetch>().mockResolvedValue(result), now })()).rejects.toThrow();
    }
    expect(() => createNewsTransport('http://example.org/news.json')).toThrow();
    await expect(createNewsTransport('https://example.org/news.json', {
      fetch: jest.fn<NewsFetch>().mockResolvedValue(response(sample(), { 'content-type': 'text/plain' })), now,
    })()).rejects.toThrow('Formato');
    expect(await createNewsTransport('https://raw.githubusercontent.com/infovida/info-vida/news-catalogue/catalogue.json', {
      fetch: jest.fn<NewsFetch>().mockResolvedValue(response(sample(), { 'content-type': 'text/plain; charset=utf-8' })), now,
    })()).toEqual(sample());
  });
  it('limita espera mesmo quando o transporte ignora cancelamento', async () => {
    jest.useFakeTimers();
    try {
      const fetcher = jest.fn<NewsFetch>().mockImplementation(() => new Promise(() => undefined));
      const request = createNewsTransport('https://example.org/news.json', { fetch: fetcher, timeoutMs: 100 })();
      const assertion = expect(request).rejects.toThrow('Tempo de consulta excedido');
      await jest.advanceTimersByTimeAsync(101);
      await assertion;
      expect((fetcher.mock.calls[0][1]?.signal as AbortSignal).aborted).toBe(true);
    } finally { jest.useRealTimers(); }
  });
});

describe('seleção real: cache, atualização e retiradas', () => {
  it('persiste nova revisão e recupera offline após reiniciar sem consultar remoto por filtro', async () => {
    const { storage, raw } = memory();
    const remote = jest.fn(async () => sample(2));
    const store = createNewsCatalogueStore({ snapshot: sample(), storage, loadRemote: remote, now });
    expect((await store.read()).origin).toBe('snapshot');
    expect((await store.refresh()).catalogue.revision).toBe(2);
    expect(JSON.parse(raw()!).version).toBe(1);
    expect(storage.setItem).toHaveBeenCalledWith(NEWS_CACHE_KEY, expect.any(String));
    const restarted = createNewsCatalogueStore({ snapshot: sample(), storage, loadRemote: remote, now });
    expect((await restarted.read()).origin).toBe('cache');
    expect((await restarted.refresh()).lastCheckedAt).toBe(date.toISOString());
    expect(await restarted.list('nutrition')).toEqual([]);
    expect(await restarted.list('prevention')).toHaveLength(1);
    expect(remote).toHaveBeenCalledTimes(1);
    const state = await restarted.read(); state.catalogue.items[0].title = 'mutação';
    expect((await restarted.read()).catalogue.items[0].title).not.toBe('mutação');
  });
  it('preserva cache corrompido e permite dados remotos em memória com aviso', async () => {
    const { storage, raw } = memory('{broken');
    const store = createNewsCatalogueStore({ snapshot: sample(), storage, loadRemote: async () => sample(2), now });
    expect((await store.read()).cacheIssue).toBe(true);
    const result = await store.refresh();
    expect(result.catalogue.revision).toBe(2);
    expect(result.cacheIssue).toBe(true);
    expect(raw()).toBe('{broken');
    expect(storage.setItem).not.toHaveBeenCalled();
  });
  it('recupera cache inválido por atualização manual preservando os bytes em backup', async () => {
    const values = new Map([[NEWS_CACHE_KEY, '{broken']]);
    const storage: NewsStorage = { getItem: async key => values.get(key) ?? null,
      setItem: async (key, value) => { values.set(key, value); } };
    const store = createNewsCatalogueStore({ snapshot: sample(), storage, loadRemote: async () => sample(2), now });
    expect((await store.read()).cacheIssue).toBe(true);
    expect((await store.refresh(true)).cacheIssue).toBe(false);
    expect(values.get(`${NEWS_CACHE_KEY}.invalid.${date.getTime()}`)).toBe('{broken');
    expect(JSON.parse(values.get(NEWS_CACHE_KEY)!).catalogue.revision).toBe(2);
  });
  it('não apresenta falha de gravação como falha de rede nem perde dados carregados', async () => {
    const { storage } = memory(); storage.setItem = async () => { throw new Error('Disk'); };
    const store = createNewsCatalogueStore({ snapshot: sample(), storage, loadRemote: async () => sample(2), now });
    expect(await store.refresh()).toMatchObject({ origin: 'remote', cacheIssue: true, updateFailed: false });
  });
  it('mantém último catálogo em HTTP inválido, revisão antiga ou conteúdo alterado sem revisão', async () => {
    for (const remote of [async () => { throw new Error('HTTP'); }, async () => sample(),
      async () => ({ ...sample(2), items: [] })]) {
      const store = createNewsCatalogueStore({ snapshot: sample(2), storage: memory().storage, loadRemote: remote, now });
      expect(await store.refresh()).toMatchObject({ updateFailed: true, lastCheckedAt: null, catalogue: { revision: 2 } });
      expect((await store.list()).length).toBe(1);
    }
  });
  it('deduplica atualizações concorrentes e limita repetição manual por 30 segundos', async () => {
    let tick = date.getTime();
    const remote = jest.fn(async () => sample(2));
    const store = createNewsCatalogueStore({ snapshot: sample(), storage: memory().storage, loadRemote: remote, now: () => new Date(tick) });
    await Promise.all([store.refresh(true), store.refresh(true)]);
    await store.refresh(true);
    expect(remote).toHaveBeenCalledTimes(1);
    tick += 30001;
    await store.refresh(true);
    expect(remote).toHaveBeenCalledTimes(2);
    tick += 6 * 3600000;
    await store.refresh();
    expect(remote).toHaveBeenCalledTimes(3);
  });
  it('retirada não ressuscita no snapshot e revisões seguintes devem preservar tombstones', async () => {
    const withdrawn: NewsCatalogue = { ...sample(2), items: [], withdrawnIds: ['news-a'] };
    const backing = memory();
    let remoteValue = withdrawn;
    let tick = date.getTime();
    const store = createNewsCatalogueStore({ snapshot: sample(), storage: backing.storage, loadRemote: async () => remoteValue, now: () => new Date(tick) });
    await store.refresh();
    expect(await store.getById('news-a')).toEqual({ status: 'withdrawn' });
    const restarted = createNewsCatalogueStore({ snapshot: sample(3), storage: backing.storage, loadRemote: async () => sample(3), now });
    expect(await restarted.getById('news-a')).toEqual({ status: 'withdrawn' });
    tick += 30001; remoteValue = sample(3);
    expect((await store.refresh(true)).updateFailed).toBe(true);
    expect(await store.getById('news-a')).toEqual({ status: 'withdrawn' });
  });
  it('distingue ausência confirmada, indisponibilidade e item local', async () => {
    const store = createNewsCatalogueStore({ snapshot: sample(), storage: memory().storage, loadRemote: async () => sample(), now });
    expect((await store.getById('news-a')).status).toBe('ready');
    expect(await store.getById('missing')).toEqual({ status: 'not-found' });
    const offline = createNewsCatalogueStore({ snapshot: sample(), storage: memory().storage, loadRemote: async () => { throw new Error('offline'); }, now });
    expect(await offline.getById('missing')).toEqual({ status: 'unavailable' });
    expect((await offline.getById('news-a')).status).toBe('ready');
  });
});
