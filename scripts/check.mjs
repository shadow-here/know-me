// Checks the built preview: every internal link and #anchor resolves, ids are unique, nothing private is in the text.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';

const root = 'dist-preview';
const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));
const strip = (h) => h.replace(/<(style|script)[\s\S]*?<\/\1>/g, '');
const pages = new Map(files.map((f) => [normalize(join(root, f)), strip(readFileSync(join(root, f), 'utf8'))]));
const ids = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const outside = new Set();
let links = 0, bad = 0;
// Optional, never committed: one pattern of words that must not appear on the site.
const list = '.local/private-words.txt';
const hidden = existsSync(list) ? new RegExp(readFileSync(list, 'utf8').trim(), 'gi') : null;
const fail = (...m) => (bad++, console.log('FAIL', ...m));

for (const [path, html] of pages) {
  const own = ids(html);
  if (new Set(own).size !== own.length) fail(path, 'repeats an id');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(path, 'needs exactly one h1');
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(href)) { if (href.startsWith('http')) outside.add(href); continue; }
    links++;
    const [to, hash] = href.split('#');
    const target = to ? normalize(join(dirname(path), to)) : path;
    if (!existsSync(target)) fail(path, 'links to missing', href);
    else if (hash && !ids(pages.get(target)).includes(hash)) fail(path, 'links to missing anchor', href);
  }
  const secret = hidden && html.replace(/<[^>]+>/g, ' ').match(hidden);
  if (secret) fail(path, 'private detail:', secret);
}
console.log(`${pages.size} pages, ${links} internal links, ${bad} problems`);
if (process.argv.includes('--web'))
  await Promise.all([...outside].map(async (u) => console.log((await fetch(u, { signal: AbortSignal.timeout(15000) }).catch((e) => ({ status: e.name }))).status, u)));
process.exit(bad ? 1 : 0);
