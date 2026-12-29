import { defineConfig } from 'astro/config';

// PREVIEW=1 builds one self-contained page (for a private preview link).
const preview = process.env.PREVIEW === '1';

export default defineConfig({
  devToolbar: { enabled: false },
  markdown: { syntaxHighlight: false },
  build: { inlineStylesheets: preview ? 'always' : 'auto' },
  outDir: preview ? './dist-preview' : './dist',
  vite: { build: { assetsInlineLimit: preview ? 5_000_000 : 4096 } },
});
