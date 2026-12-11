import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readPage } from './helpers';

// The blog in two languages: /en/blog lists the English articles, then the French-only ones with
// their language; an article has a page only in the languages it is written in.

const STATIC_DIR = join(process.cwd(), '.vercel', 'output', 'static');
const SITE = 'https://adonainangui.dev';
const FRENCH_ONLY = 'trajet-tap-react-native';
const BOTH = 'jaay-lab-framing';
const headOf = (page: string) => page.slice(0, page.indexOf('</head>'));
const alternates = (page: string) =>
  [...headOf(page).matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`);

test('the English blog is a page in English, not a redirect', () => {
  const html = readPage('en/blog/index.html');
  expect(html).toMatch(/<html lang="en"/);
  expect(html).not.toContain('Redirecting');
});

test('the English blog lists the English version first, and the French-only articles with their language', () => {
  const html = readPage('en/blog/index.html');
  expect(html).toContain(`href="/en/blog/${BOTH}"`);
  expect(html).not.toContain(`href="/fr/blog/${BOTH}"`);
  expect(html).toMatch(new RegExp(`href="/fr/blog/${FRENCH_ONLY}"[^>]*hreflang="fr"[^>]*lang="fr"`));
  expect(html).toContain('In French');
});

test('the French blog links the French version and labels nothing', () => {
  const html = readPage('fr/blog/index.html');
  expect(html).toContain(`href="/fr/blog/${BOTH}"`);
  expect(html).not.toContain(`href="/en/blog/${BOTH}"`);
  expect(html).not.toContain('En anglais');
});

test('an article in both languages pairs them in hreflang and in the language switch', () => {
  const en = readPage(`en/blog/${BOTH}/index.html`);
  const fr = readPage(`fr/blog/${BOTH}/index.html`);
  expect(en).toMatch(/<html lang="en"/);
  expect(fr).toMatch(/<html lang="fr"/);
  for (const page of [en, fr]) {
    expect(alternates(page)).toEqual(expect.arrayContaining([`fr ${SITE}/fr/blog/${BOTH}`, `en ${SITE}/en/blog/${BOTH}`]));
  }
  expect(en).toContain(`<a href="/fr/blog/${BOTH}" hreflang="fr"`);
  expect(fr).toContain(`<a href="/en/blog/${BOTH}" hreflang="en"`);
});

test('a French-only article has no English page, no English alternate, and its switch leads to the English blog', () => {
  expect(existsSync(join(STATIC_DIR, 'en', 'blog', FRENCH_ONLY, 'index.html'))).toBe(false);
  const fr = readPage(`fr/blog/${FRENCH_ONLY}/index.html`);
  expect(alternates(fr).some((line) => line.startsWith('en '))).toBe(false);
  expect(fr).toContain('<a href="/en/blog" hreflang="en"');
});

test('the sitemap lists each article under the languages it is written in', () => {
  const sitemap = readFileSync(join(STATIC_DIR, 'sitemap.xml'), 'utf8');
  for (const path of ['/en/blog', '/fr/blog', `/fr/blog/${BOTH}`, `/en/blog/${BOTH}`, `/fr/blog/${FRENCH_ONLY}`]) {
    expect(sitemap).toContain(`<loc>${SITE}${path}</loc>`);
  }
  expect(sitemap).not.toContain(`/en/blog/${FRENCH_ONLY}<`);
});
