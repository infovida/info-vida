import { decodeNewsCatalogue, type NewsCatalogue } from '../../domain/news';

export type NewsFetch = (url: string, init: RequestInit) => Promise<Response>;
export const NEWS_MAX_BYTES = 512 * 1024;
/** Public static JSON only. No credentials, third-party news key or XML in the app. */
export function createNewsTransport(endpoint: string, options: {
  fetch?: NewsFetch; now?: () => Date; timeoutMs?: number;
} = {}): () => Promise<NewsCatalogue> {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) {
    throw new Error('Endereço do catálogo inválido');
  }
  return async () => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Race also bounds transports that do not honour AbortSignal (some native adapters).
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { controller.abort(); reject(new Error('Tempo de consulta excedido')); }, options.timeoutMs ?? 10000);
    });
    try {
      const request = (async () => {
        const response = await (options.fetch ?? fetch)(url.href, {
          signal: controller.signal, credentials: 'omit', headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Não foi possível consultar o catálogo');
        const contentType = response.headers.get('content-type')?.split(';')[0].trim();
        const rawCatalogue = url.hostname === 'raw.githubusercontent.com'
          && url.pathname === '/infovida/info-vida/news-catalogue/catalogue.json';
        if (contentType !== 'application/json' && !(rawCatalogue && contentType === 'text/plain')) throw new Error('Formato de catálogo inválido');
        const advertised = response.headers.get('content-length');
        if (advertised && Number(advertised) > NEWS_MAX_BYTES) throw new Error('Catálogo excede o limite');
        const body = await response.text();
        // Count UTF-8 bytes without requiring a TextEncoder polyfill on React Native.
        if (body.length > NEWS_MAX_BYTES || unescape(encodeURIComponent(body)).length > NEWS_MAX_BYTES) {
          throw new Error('Catálogo excede o limite');
        }
        return decodeNewsCatalogue(JSON.parse(body), (options.now ?? (() => new Date()))());
      })();
      return await Promise.race([request, timeout]);
    } finally { if (timer) clearTimeout(timer); }
  };
}
