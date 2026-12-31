import { mkdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import release from '../config/release.cjs';

const settings = release.getReleaseSettings(process.env, true);
const policy = JSON.parse(readFileSync(new URL('../content/privacy/policy.json', import.meta.url), 'utf8'));
const escape = text => String(text).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(policy.title)}</title>
<style>body{font:1.1rem/1.6 system-ui,sans-serif;max-width:48rem;margin:auto;padding:1.5rem;color:#1f2937}a{overflow-wrap:anywhere}h1,h2{line-height:1.3}</style></head>
<body><main><h1>${escape(policy.title)}</h1><p>Atualizada em ${escape(policy.updatedAt)}</p>
${policy.sections.map(section => `<section><h2>${escape(section.title)}</h2>${section.paragraphs.map(p => `<p>${escape(p)}</p>`).join('\n')}</section>`).join('\n')}
<section><h2>Responsável e contato</h2><p>${escape(settings.controller)}</p>
<p><a href="mailto:${escape(settings.contactEmail)}">${escape(settings.contactEmail)}</a></p></section>
</main></body></html>\n`;
const output = new URL('../dist/privacy/index.html', import.meta.url);
await mkdir(new URL('.', output), { recursive: true });
await writeFile(output, html);
console.log(`Política gerada em ${fileURLToPath(output)}. Publique em ${settings.policyUrl} e confira o acesso público antes do build.`);
