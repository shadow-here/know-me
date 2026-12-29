// Builds dist-preview: the whole site with relative links and nothing loaded from outside,
// so it also works as a private preview or opened straight from a folder.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

process.env.PREVIEW = '1';
const { build } = await import('astro');
await build({ logLevel: 'warn' });

const files = (await readdir('dist-preview', { recursive: true })).filter((f) => f.endsWith('.html'));
for (const file of files) {
  const up = '../'.repeat(file.split(/[\\/]/).length - 1) || './';
  const path = join('dist-preview', file);
  const html = await readFile(path, 'utf8');
  await writeFile(path, html.replace(/href="\/(?!\/)([^"#]*)(#[^"]*)?"/g, (_, to, hash = '') => `href="${up}${to}${/\.\w+$/.test(to) ? '' : 'index.html'}${hash}"`));
}
console.log(files.map((f) => f.replaceAll('\\', '/')).join('\n'));
