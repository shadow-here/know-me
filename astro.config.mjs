import { defineConfig } from 'astro/config';

// PREVIEW=1 builds one self-contained page (for a private preview link).
const preview = process.env.PREVIEW === '1';

// The site's own address, used for the picture shown with shared links. Vercel fills it in, so a new address needs no change here.
const address = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'know-me-silk.vercel.app';

export default defineConfig({
  site: `https://${address}`,
  devToolbar: { enabled: false },
  markdown: { syntaxHighlight: false },
  build: { inlineStylesheets: preview ? 'always' : 'auto' },
  outDir: preview ? './dist-preview' : './dist',
  vite: { build: { assetsInlineLimit: preview ? 5_000_000 : 4096 } },
});
