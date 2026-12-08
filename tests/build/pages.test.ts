import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readAllCss, readPage } from './helpers';

const STATIC_DIR = join(process.cwd(), '.vercel', 'output', 'static');
const PROJECTS = ['djoubo', 'duo', 'gebeya', 'institut-pasteur-dakar', 'orange', 'socium'];
const ARTICLE = 'fr/blog/trajet-tap-react-native/index.html';

test('offer page leads with the 21-day MVP and no longer sells a generic fixed-price project', () => {
  const html = readPage('fr/offre/index.html');
  expect(html).toMatch(/MVP SaaS en 21 jours/);
  expect(html).not.toMatch(/Projet au forfait/);
  expect(html).toMatch(/Mission longue/);
});

test('project header shares its view-transition name with the home card', () => {
  expect(readPage('fr/projects/gebeya/index.html')).toContain('view-transition-name: project-gebeya');
  // The same name on the card the visitor comes from, in both languages
  for (const locale of ['fr', 'en']) {
    const home = readPage(`${locale}/index.html`);
    for (const slug of PROJECTS) {
      expect(home, slug).toContain(`href="/${locale}/projects/${slug}"`);
      expect(home.match(new RegExp(`view-transition-name: project-${slug}"`, 'g')), slug).toHaveLength(1);
      const page = readPage(`${locale}/projects/${slug}/index.html`);
      // Once per page: a name carried twice cancels the transition
      expect(page.match(new RegExp(`view-transition-name: project-${slug}`, 'g'))).toHaveLength(1);
    }
  }
});

test('cross-document view transitions are enabled', () => {
  const css = readAllCss();
  expect(css).toMatch(/@view-transition\s*\{\s*navigation:\s*auto/);
});

test('view transitions are native, and off under reduced motion', () => {
  const css = readAllCss();
  // Declared only for visitors who have not asked for less motion
  expect(css).toMatch(/@media \(prefers-reduced-motion:\s*no-preference\)\s*\{\s*@view-transition/);
  for (const page of ['fr/index.html', 'fr/projects/gebeya/index.html', ARTICLE]) {
    const html = readPage(page);
    // No <ClientRouter />: it would add a script and a meta tag to every page
    expect(html).not.toContain('astro-view-transitions');
    expect(html).not.toMatch(/ClientRouter/);
  }
});

test('project pages: one h1, no letter-by-letter effect, no script that loads GSAP', () => {
  for (const locale of ['fr', 'en'])
    for (const slug of PROJECTS) {
      const html = readPage(`${locale}/projects/${slug}/index.html`);
      expect(html.match(/<h1[\s>]/g), `${locale}/${slug}`).toHaveLength(1);
      expect(html).not.toContain('data-text-distortion');
      expect(html).not.toContain('data-char-index');
      expect(html).not.toMatch(/#00ff88/i);
      for (const [, file] of html.matchAll(/<script type="module" src="\/_astro\/([^"]+)"/g)) {
        const code = readFileSync(join(STATIC_DIR, '_astro', file), 'utf8');
        expect(code, file).not.toMatch(/gsap|registerPlugin/i);
      }
    }
});

test('pages have a single main landmark', () => {
  for (const page of ['fr/blog/index.html', ARTICLE, 'fr/projects/gebeya/index.html', '404.html']) {
    expect(readPage(page).match(/<main[\s>]/g), page).toHaveLength(1);
  }
});

test('accessible names follow the language of the page', () => {
  const article = readPage(ARTICLE);
  expect(article).not.toMatch(/Share on|Share via|aria-label="Breadcrumb"|Copy code/);
  expect(article).toContain('Partager sur LinkedIn');
  expect(article).toContain('data-copy-label="Copier le code"');
  expect(article).toContain('data-copied-label="Code copié"');
  expect(article).toMatch(/id="code-copy-status"[^>]*aria-live="polite"/);
  expect(readPage('fr/projects/gebeya/index.html')).toContain('aria-label="Fil d’Ariane"');
  expect(readPage('en/projects/gebeya/index.html')).toContain('aria-label="Breadcrumb"');
});

test('links that open a new tab say so', () => {
  for (const [page, warning] of [
    ['fr/projects/gebeya/index.html', 's’ouvre dans un nouvel onglet'],
    ['en/projects/gebeya/index.html', 'opens in a new tab'],
    [ARTICLE, 's’ouvre dans un nouvel onglet'],
  ] as const) {
    const html = readPage(page);
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const links = [...main.matchAll(/<a\b[^>]*target="_blank"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
    expect(links.length, page).toBeGreaterThan(0);
    for (const link of links) expect(link, page).toContain(warning);
  }
});

test('project screenshots are described, not named after the project', () => {
  const html = readPage('fr/projects/gebeya/index.html');
  const alts = [...html.matchAll(/<img\b[^>]*alt="([^"]*)"/g)].map((m) => m[1]);
  expect(alts.length).toBeGreaterThan(0);
  for (const alt of alts) {
    expect(alt).not.toMatch(/^Gebeya( - Image \d)?$/);
    expect(alt.length).toBeGreaterThan(20);
  }
});

test('every link to a section of the home page finds it', () => {
  const ids = (html: string) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const homes = { fr: ids(readPage('fr/index.html')), en: ids(readPage('en/index.html')) };
  for (const page of ['404.html', 'fr/blog/index.html', ARTICLE, 'fr/projects/gebeya/index.html', 'en/projects/gebeya/index.html']) {
    for (const [, locale, id] of readPage(page).matchAll(/href="\/(fr|en)\/?#([^"]+)"/g)) {
      expect(homes[locale as 'fr' | 'en'].has(id), `${page}: /${locale}#${id}`).toBe(true);
    }
  }
});

test('code blocks: tokens come from the poster palette only', () => {
  const html = readPage(ARTICLE);
  const pre = [...html.matchAll(/<pre class="astro-code[\s\S]*?<\/pre>/g)].map((m) => m[0]).join('');
  expect(pre.length).toBeGreaterThan(0);
  const colours = new Set([...pre.matchAll(/color:(#[0-9a-fA-F]{3,8})/g)].map((m) => m[1].toUpperCase()));
  // Ink, indigo and dark brick on cream: 15.6, 13.6 and 5.5 to 1
  expect(colours.size).toBeGreaterThan(1);
  for (const colour of colours) expect(['#14163F', '#1B1F5E', '#B23A22', '#FAF5E9']).toContain(colour);
});

test('the pages of this task are built', () => {
  for (const page of ['404.html', 'fr/blog/index.html', ARTICLE]) expect(existsSync(join(STATIC_DIR, page))).toBe(true);
});

test('every ASCII diagram is preceded by its text alternative', () => {
  const pages = [
    'fr/projects/gebeya/index.html',
    'en/projects/gebeya/index.html',
    'fr/blog/architecture-nextjs-couches-testabilite/index.html',
    'fr/blog/makoki-test-extension-chrome-developpeurs-africains/index.html',
    'fr/blog/migration-service-production-contrat-constant/index.html',
  ];
  for (const page of pages) {
    const html = readPage(page);
    const diagrams = [...html.matchAll(/<pre class="astro-code[\s\S]*?<\/pre>/g)].filter((m) => /[┌├└│]/.test(m[0]));
    expect(diagrams.length, page).toBeGreaterThan(0);
    for (const diagram of diagrams) {
      // The alternative is the element just before the block (a comment may sit between them)
      const before = html.slice(0, diagram.index).replace(/<!--[\s\S]*?-->/g, '').trimEnd();
      const alt = before.match(/<p class="sr-only" data-diagram-alt>([^<]+)<\/p>$/)?.[1] ?? '';
      expect(alt.length, page).toBeGreaterThan(80);
    }
  }
  // The names in the boxes are in the alternative
  const gebeya = readPage('fr/projects/gebeya/index.html');
  const alt = gebeya.match(/data-diagram-alt>([^<]+)</)?.[1] ?? '';
  for (const name of ['3 root configs', 'Admin SaaS', 'Admin Tenant', 'Marketplace', 'g-saas-core']) expect(alt).toContain(name);
});

test('the interactive figure has one h1 and no label below 4.5:1', () => {
  const html = readFileSync(join(STATIC_DIR, 'figures', 'duo-tap.html'), 'utf8');
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  expect(html).toMatch(/<h1[^>]*>Duo · le trajet d'un tap<\/h1>/);
  // #8c8c90 was 2.98:1 on the page and 3.23:1 on the plate
  expect(html).not.toMatch(/#8c8c90/i);
  // One palette: nothing in the page follows the system's colour scheme or a stored theme
  expect(html).not.toMatch(/prefers-color-scheme|color-scheme:\s*dark|localStorage/);
  expect(html).toContain('<meta name="color-scheme" content="light">');
});
