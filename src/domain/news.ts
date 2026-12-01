/** PRD-016: public editorial metadata; deliberately separate from demo articles. */
export const realNewsCategories = [
  'vaccination', 'prevention', 'mental-health', 'misinformation', 'nutrition',
  'exercise', 'emergency', 'childhood', 'general-health',
] as const;
export type RealNewsCategory = typeof realNewsCategories[number];
export const newsSources = {
  'agencia-brasil': { label: 'Agência Brasil', host: 'agenciabrasil.ebc.com.br', path: '/saude/noticia/' },
  'ministerio-saude': { label: 'Ministério da Saúde', host: 'www.gov.br', path: '/saude/pt-br/assuntos/noticias/' },
} as const;
export type NewsSourceId = keyof typeof newsSources;
export interface RealNewsItem {
  kind: 'real-news'; id: string; categoryId: RealNewsCategory; title: string; summary: string;
  sourceId: NewsSourceId; sourceUrl: string; author?: string; publishedDate: string;
  reviewedAt: string; attribution: string;
}
export interface NewsCatalogue {
  schemaVersion: 1; revision: number; generatedAt: string;
  items: RealNewsItem[]; withdrawnIds: string[];
}
export class InvalidNewsCatalogueError extends Error {
  constructor() { super('Catálogo de notícias inválido'); this.name = 'InvalidNewsCatalogueError'; }
}
const fail = (): never => { throw new InvalidNewsCatalogueError(); };
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail();
  return value as Record<string, unknown>;
}
function text(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value)) return fail();
  return value.trim();
}
function id(value: unknown): string {
  const result = text(value, 100);
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(result)) return fail();
  return result;
}
export function isNewsTimestamp(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().replace('.000Z', 'Z') === value.replace('.000Z', 'Z');
}
export function newsCivilDate(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (name: string) => parts.find(item => item.type === name)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
function publicationDate(value: unknown, today: string): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return fail();
  const parsed = new Date(`${value}T12:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value || value > today) return fail();
  return value;
}
/** Same validation is required immediately before handing a URL to the browser. */
export function validateNewsUrl(value: unknown, sourceId: NewsSourceId): string {
  const raw = text(value, 2048);
  const source = newsSources[sourceId];
  if (!source || /[\\\s]/u.test(raw)) return fail();
  let url: URL;
  try { url = new URL(raw); } catch { return fail(); }
  if (url.protocol !== 'https:' || url.hostname !== source.host || url.port || url.username || url.password
    || !url.pathname.startsWith(source.path) || url.pathname.length <= source.path.length || url.hash
    || /%2f|%5c|%2e/i.test(url.pathname)) return fail();
  return url.href;
}
export function decodeNewsCatalogue(input: unknown, now = new Date()): NewsCatalogue {
  const root = record(input);
  if (root.schemaVersion !== 1 || !Number.isSafeInteger(root.revision) || (root.revision as number) < 1
    || !isNewsTimestamp(root.generatedAt) || !Array.isArray(root.items) || root.items.length > 100
    || !Array.isArray(root.withdrawnIds) || root.withdrawnIds.length > 10000) return fail();
  const withdrawnIds = root.withdrawnIds.map(id);
  if (new Set(withdrawnIds).size !== withdrawnIds.length) return fail();
  const ids = new Set(withdrawnIds);
  const urls = new Set<string>();
  const today = newsCivilDate(now);
  const items = root.items.map((value: unknown): RealNewsItem => {
    const a = record(value);
    const itemId = id(a.id);
    if (a.kind !== 'real-news' || ids.has(itemId) || typeof a.categoryId !== 'string'
      || !(realNewsCategories as readonly string[]).includes(a.categoryId)
      || typeof a.sourceId !== 'string' || !Object.hasOwn(newsSources, a.sourceId)
      || !isNewsTimestamp(a.reviewedAt)) return fail();
    const sourceId = a.sourceId as NewsSourceId;
    const sourceUrl = validateNewsUrl(a.sourceUrl, sourceId);
    if (urls.has(sourceUrl)) return fail();
    urls.add(sourceUrl); ids.add(itemId);
    return { kind: 'real-news', id: itemId, categoryId: a.categoryId as RealNewsCategory,
      title: text(a.title, 240), summary: text(a.summary, 600), sourceId, sourceUrl,
      ...(a.author === undefined ? {} : { author: text(a.author, 200) }),
      publishedDate: publicationDate(a.publishedDate, today), reviewedAt: a.reviewedAt,
      attribution: text(a.attribution, 600) };
  });
  items.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || a.id.localeCompare(b.id));
  return { schemaVersion: 1, revision: root.revision as number, generatedAt: root.generatedAt, items, withdrawnIds };
}
export function filterNews(catalogue: NewsCatalogue, categoryId?: RealNewsCategory | 'all'): RealNewsItem[] {
  return catalogue.items.filter(item => !categoryId || categoryId === 'all' || item.categoryId === categoryId)
    .map(item => ({ ...item }));
}
