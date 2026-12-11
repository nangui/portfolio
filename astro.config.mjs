// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { posterCodeTheme } from './src/design/shikiTheme.mjs';

/**
 * @param {URL} dir
 * @param {string} file
 * @returns {string | undefined}
 */
const readSlug = (dir, file) =>
  readFileSync(new URL(file, dir), 'utf8').match(/^slug:\s*["']?([^"'\n]+?)["']?\s*$/m)?.[1];

// Legacy unprefixed project URLs (/projects/<slug>-<locale>) point to the localized pages.
// Declared as config redirects so Vercel serves real 301s instead of an HTML "Redirecting..." page.
const projectsDir = new URL('./src/content/projects/', import.meta.url);
const legacyProjectRedirects = Object.fromEntries(
  readdirSync(projectsDir)
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const slug = readSlug(projectsDir, file);
      const match = slug?.match(/^(.+)-(fr|en)$/);
      return match ? [[`/projects/${slug}`, `/${match[2]}/projects/${match[1]}`]] : [];
    })
);

// Articles exist in French, in English or in both (<slug>.md or <slug>.fr.md, <slug>.en.md).
const blogDir = new URL('./src/content/blog/', import.meta.url);
/** @type {Map<string, Set<string>>} slug -> languages */
const blogLocales = new Map();
for (const file of readdirSync(blogDir).filter((name) => name.endsWith('.md'))) {
  const slug = readSlug(blogDir, file) ?? file.replace(/\.md$/, '').replace(/\.(fr|en)$/, '');
  const locale = readFileSync(new URL(file, blogDir), 'utf8').match(/^locale:\s*["']?(fr|en)["']?\s*$/m)?.[1] ?? 'fr';
  blogLocales.set(slug, (blogLocales.get(slug) ?? new Set()).add(locale));
}
// Legacy unprefixed blog URLs point to the French version, else the English one
const legacyBlogRedirects = Object.fromEntries(
  [...blogLocales].map(([slug, langs]) => [`/blog/${slug}`, `/${langs.has('fr') ? 'fr' : 'en'}/blog/${slug}`])
);
// An article missing in one language: its URL in that language leads to the existing version
const missingLanguageRedirects = Object.fromEntries(
  [...blogLocales].flatMap(([slug, langs]) =>
    ['fr', 'en'].filter((lang) => !langs.has(lang)).map((lang) => [`/${lang}/blog/${slug}`, `/${lang === 'fr' ? 'en' : 'fr'}/blog/${slug}`])
  )
);

// https://astro.build/config
export default defineConfig({
  site: 'https://adonainangui.dev',
  // Canonical URLs have no trailing slash. With 'never', the Vercel adapter redirects
  // "/page/" to "/page" and lets config redirects match both forms.
  trailingSlash: 'never',
  image: { layout: 'constrained' },
  // Fonts served from the site: no render-blocking third-party stylesheet. Instrument Sans and
  // DM Mono are downloaded from Google Fonts at build time, Archivo is a local file.
  // display 'optional': with 'swap', text painted in the fallback font jumped when the web fonts
  // arrived on slower connections (CLS up to 0.24) despite the metric-adjusted fallbacks. The
  // preloaded fonts are used when they arrive in time, and from cache on the next pages otherwise.
  fonts: [
    {
      // Archivo (SIL Open Font License), latin subset, kept in src/assets/fonts. Each file is
      // variable in width (wdth 62-125): the width axis is what makes the poster titles
      // condensed, without it every font-stretch in the CSS is a no-op. The single file variable
      // in width and weight is 90 KB, and preloading it cost Lighthouse performance on the home
      // page. So: one file at weight 900, which also answers 800 (a separate 800 file was one
      // more request before the first paint, and arrived after the titles), and one at 700 for
      // the headings of the article pages.
      name: 'Archivo',
      cssVariable: '--font-display',
      provider: fontProviders.local(),
      options: {
        variants: [
          { src: ['./src/assets/fonts/archivo-latin-wdth-700.woff2'], weight: 700, style: 'normal', stretch: '62% 125%', display: 'optional' },
          { src: ['./src/assets/fonts/archivo-latin-wdth-900.woff2'], weight: '800 900', style: 'normal', stretch: '62% 125%', display: 'optional' },
        ],
      },
      // "Archivo Fallback" is declared in global.css: a bold system face scaled down so that a
      // title is never wider in the fallback than in condensed Archivo
      fallbacks: ['Archivo Fallback', 'system-ui', 'sans-serif'],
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
      display: 'optional',
    },
    {
      // Labels only (eyebrows, chips, diagram text): never preloaded
      name: 'DM Mono',
      cssVariable: '--font-mono',
      provider: fontProviders.google(),
      weights: [500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'Menlo', 'monospace'],
      display: 'optional',
    },
  ],
  adapter: vercel({
    imageService: true,
  }),
  redirects: {
    '/': '/fr',
    '/blog': '/fr/blog',
    // The offer page: /fr/offre and /en/offer
    '/offre': '/fr/offre',
    '/en/offre': '/en/offer',
    ...legacyProjectRedirects,
    ...legacyBlogRedirects,
    ...missingLanguageRedirects,
  },
  markdown: {
    shikiConfig: {
      // One theme, in the poster's inks: every token reaches 4.5:1 on cream
      theme: posterCodeTheme,
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
