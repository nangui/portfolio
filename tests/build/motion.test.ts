import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readPage } from './helpers';

const STATIC_DIR = join(process.cwd(), '.vercel', 'output', 'static');
const HEAVY = /gsap|ScrollTrigger|SplitText|lenis|interactions|three/i;

/** Files a script loads before it runs: its static imports, followed recursively. */
function staticImports(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  const code = readFileSync(join(STATIC_DIR, '_astro', file), 'utf8');
  for (const match of code.matchAll(/(?:^|[;}\s])import\s*(?:[^"'()]*?\bfrom\s*)?["']\.\/([^"']+)["']/g)) {
    staticImports(match[1], seen);
  }
  return seen;
}

for (const locale of ['fr', 'en'] as const) {
  const html = readPage(`${locale}/index.html`);
  const scripts = [...html.matchAll(/<script type="module" src="\/_astro\/([^"]+)"/g)].map((m) => m[1]);
  const entry = scripts.find((file) => file.startsWith('index.astro'));

  test(`${locale}: the hero numeral is "21" in the HTML, the count is only a script`, () => {
    expect(html).toMatch(/data-count-step[^>]*>\s*21\s*</);
  });

  test(`${locale}: one motion script, loaded as an external module`, () => {
    expect(scripts.filter((file) => file.startsWith('index.astro'))).toHaveLength(1);
    expect(entry && existsSync(join(STATIC_DIR, '_astro', entry))).toBe(true);
  });

  test(`${locale}: GSAP, Lenis and the interactions are never loaded with the page`, () => {
    expect(html).not.toMatch(/<link[^>]+modulepreload/);
    const initial = scripts.flatMap((file) => [...staticImports(file)]);
    expect(initial.length).toBeGreaterThan(0);
    expect(initial.filter((file) => HEAVY.test(file))).toEqual([]);
    for (const file of initial) {
      const code = readFileSync(join(STATIC_DIR, '_astro', file), 'utf8');
      expect(code).not.toContain('registerPlugin');
    }
  });

  test(`${locale}: they are loaded later, with dynamic imports from the motion script`, () => {
    const code = readFileSync(join(STATIC_DIR, '_astro', entry!), 'utf8');
    for (const name of ['gsap', 'ScrollTrigger', 'SplitText', 'lenis', 'interactions']) {
      expect(code).toMatch(new RegExp(`import\\(["'\`]\\./${name}\\.`));
    }
    expect(code).toContain('poster:webgl');
  });

  test(`${locale}: the calendar and the copy button carry their hooks`, () => {
    expect(html.match(/data-calendar/g)).toHaveLength(1);
    expect(html).toMatch(/id="copy-status"[^>]*aria-live="polite"/);
    expect(html).toContain(`data-copied-label="${locale === 'fr' ? 'Adresse copiée' : 'Address copied'}"`);
  });

  test(`${locale}: the first render is the hero's, decided in the head and never on a reload or an anchor`, () => {
    const head = html.slice(0, html.indexOf('</head>'));
    const inline = [...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((code) => code.includes('render-later'));
    expect(inline).toBeDefined();
    expect(inline).toContain("nav.type === 'navigate'");
    expect(inline).toContain('!location.hash');
    expect(inline).toContain("CSS.supports('content-visibility', 'auto')");
    // The class is set before the stylesheets are read, so before anything is laid out
    expect(head.indexOf('render-later')).toBeLessThan(head.indexOf('rel="stylesheet"'));
    const css = [...html.matchAll(/<link rel="stylesheet" href="\/_astro\/([^"]+)"/g)]
      .map((m) => readFileSync(join(STATIC_DIR, '_astro', m[1]), 'utf8'))
      .join('');
    expect(css).toMatch(/html\.render-later main>\*\+\*,html\.render-later \.site-footer\{content-visibility:auto/);
    // and the motion script is what renders the rest
    expect(readFileSync(join(STATIC_DIR, '_astro', entry!), 'utf8')).toContain('render-later');
  });
}

test('the offer page does not load the motion script, and is rendered in one go', () => {
  expect(readPage('fr/offre/index.html')).not.toContain('classList.add("render-later")');
  expect(readPage('fr/offre/index.html')).not.toContain("classList.add('render-later')");
  expect(readPage('fr/offre/index.html')).not.toMatch(/src="\/_astro\/index\.astro/);
});
