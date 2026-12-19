// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';
import vercel from '@astrojs/vercel';
import { siteCodeTheme } from './src/design/shikiTheme.mjs';
import { legacyRedirects } from './src/data/redirects.mjs';

/**
 * @param {URL} dir
 * @param {string} file
 * @returns {string}
 */
const readSlug = (dir, file) =>
  readFileSync(new URL(file, dir), 'utf8').match(/^slug:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1] ?? file.replace(/\.md$/, '');

// The articles are still written in French and keep their address under /fr/blog. Their older
// addresses (/blog/<slug>, /en/blog/<slug>) point there.
const blogDir = new URL('./src/content/blog/', import.meta.url);
const articleRedirects = Object.fromEntries(
  readdirSync(blogDir)
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const slug = readSlug(blogDir, file);
      return [
        [`/blog/${slug}`, `/fr/blog/${slug}`],
        [`/en/blog/${slug}`, `/fr/blog/${slug}`],
      ];
    })
);

// https://astro.build/config
export default defineConfig({
  site: 'https://adonainangui.dev',
  // Canonical URLs have no trailing slash. With 'never', the Vercel adapter redirects
  // "/page/" to "/page" and lets config redirects match both forms.
  trailingSlash: 'never',
  image: { layout: 'constrained' },
  // Fonts served from the site: no render-blocking third-party stylesheet.
  fonts: [
    {
      // Anybody (SIL Open Font License), latin subset, one file variable in weight. Used at 800
      // and 900, in capitals, for every title.
      name: 'Anybody',
      cssVariable: '--font-display',
      provider: fontProviders.local(),
      options: {
        variants: [
          { src: ['./src/assets/fonts/anybody-latin.woff2'], weight: '100 900', style: 'normal', display: 'swap' },
        ],
      },
      fallbacks: ['Arial Narrow', 'system-ui', 'sans-serif'],
      optimizedFallbacks: false,
    },
    {
      name: 'Instrument Sans',
      cssVariable: '--font-text',
      provider: fontProviders.google(),
      weights: [400, 500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
      display: 'swap',
    },
    {
      // Code blocks of the articles only: never preloaded
      name: 'DM Mono',
      cssVariable: '--font-mono',
      provider: fontProviders.google(),
      weights: [500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'Menlo', 'monospace'],
      display: 'swap',
    },
  ],
  adapter: vercel({
    imageService: true,
  }),
  redirects: {
    ...legacyRedirects,
    ...articleRedirects,
  },
  markdown: {
    shikiConfig: {
      theme: siteCodeTheme,
      wrap: true,
    },
  },
});
