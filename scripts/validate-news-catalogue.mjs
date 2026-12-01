import { readFile } from 'node:fs/promises';
import { decodeNewsCatalogue, isNewsTimestamp } from '../src/domain/news.ts';

const read = async path => JSON.parse(await readFile(path, 'utf8'));
const catalogue = decodeNewsCatalogue(await read('content/news/catalogue.json'));
const editorial = await read('content/news/editorial.json');
if (editorial.version !== 1 || !Array.isArray(editorial.entries)) throw new Error('Registro editorial inválido');
const ids = new Set();
for (const entry of editorial.entries) {
  if (ids.has(entry.id)) throw new Error('Registro editorial duplicado');
  ids.add(entry.id);
  const item = catalogue.items.find(value => value.id === entry.id);
  if (!item || item.sourceUrl !== entry.sourceUrl || !isNewsTimestamp(entry.checkedAt)
    || !entry.checkedBy || entry.descriptionType !== 'neutral-reference'
    || !['pending', 'approved'].includes(entry.humanReview)
    || !URL.canParse(entry.termsUrl) || !entry.usage) throw new Error(`Registro editorial inválido: ${entry.id}`);
}
if (ids.size !== catalogue.items.length) throw new Error('Notícia sem registro editorial');
const sources = new Set(catalogue.items.map(item => item.sourceId));
if (catalogue.revision === 1 && (catalogue.items.length < 12 || sources.size < 2)) throw new Error('Catálogo inicial exige 12 itens e duas fontes');
if (process.argv.includes('--require-human-review') && editorial.entries.some(entry => entry.humanReview !== 'approved')) {
  throw new Error('Revisão humana editorial pendente');
}
console.log(`Catálogo r${catalogue.revision}: ${catalogue.items.length} notícias, ${sources.size} fontes. Estrutura e rastreabilidade válidas.`);
const pending = editorial.entries.filter(entry => entry.humanReview === 'pending').length;
if (pending) console.log(`Revisão humana pendente: ${pending} referências. Sem validação clínica implícita.`);
