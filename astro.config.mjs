import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwind from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const modeArgument = process.argv.indexOf('--mode');
const mode =
  modeArgument >= 0
    ? process.argv[modeArgument + 1]
    : process.argv.includes('dev')
      ? 'development'
      : 'production';
const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
const origin = new URL(env.PUBLIC_SITE_URL || 'https://example.com');
if (
  !['https:', 'http:'].includes(origin.protocol) ||
  origin.username ||
  origin.password ||
  origin.href !== origin.origin + '/'
) {
  throw new Error('PUBLIC_SITE_URL must be an HTTP(S) origin without a path.');
}

export default defineConfig({
  site: origin.origin,
  output: 'static',
  trailingSlash: 'never',
  integrations: [mdx()],
  vite: {
    plugins: [tailwind()],
    define: {
      'import.meta.env.VERCEL_ENV': JSON.stringify(env.VERCEL_ENV || ''),
    },
    build: { assetsInlineLimit: 0 },
  },
  build: { inlineStylesheets: 'never' },
  markdown: {
    shikiConfig: { theme: 'github-dark', fallbackLanguage: 'text' },
  },
});
