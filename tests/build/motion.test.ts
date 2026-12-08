import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readPage } from './helpers';

const STATIC_DIR = join(process.cwd(), '.vercel', 'output', 'static');
const HEAVY = /gsap|ScrollTrigger|SplitText|lenis|interactions/i;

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
  const entry = scripts.find((file) => file.startsWith('PosterMotion.astro'));

  test(`${locale}: the hero numeral is "21" in the HTML, the count is only a script`, () => {
    expect(html).toMatch(/data-count-step[^>]*>\s*21\s*</);
  });

  test(`${locale}: one motion script, loaded as an external module`, () => {
    expect(scripts.filter((file) => file.startsWith('PosterMotion.astro'))).toHaveLength(1);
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
  });

  test(`${locale}: no WebGL hook is left: the sun is CSS`, () => {
    const initial = scripts.flatMap((file) => [...staticImports(file)]);
    for (const file of initial) {
      const code = readFileSync(join(STATIC_DIR, '_astro', file), 'utf8');
      expect(code).not.toContain('poster:webgl');
      expect(code).not.toMatch(/getContext\(["']webgl/);
    }
    expect(html).not.toMatch(/<canvas[\s>]/);
  });

  test(`${locale}: one still sun in the hero, one travelling sun outside <main>, a dock in day 21`, () => {
    expect(html.match(/data-poster-sun/g)).toHaveLength(1);
    expect(html.match(/data-sun(?=[\s>])/g)).toHaveLength(1);
    expect(html.match(/data-sun-dock/g)).toHaveLength(1);
    const layer = html.indexOf('class="sun-layer"');
    expect(layer).toBeGreaterThan(html.indexOf('<body'));
    expect(layer).toBeLessThan(html.indexOf('<main'));
    expect(html.slice(layer - 5, layer + 60)).toContain('aria-hidden="true"');
    // The dock is in the cell of day 21
    const day21 = html.match(/<li[^>]*data-day="21"[\s\S]*?<\/li>/)?.[0] ?? '';
    expect(day21).toContain('data-sun-dock');
  });

  test(`${locale}: the pause button of the sun is a real button, hidden until the script shows it`, () => {
    const buttons = html.match(/<button[^>]*data-sun-pause[^>]*>/g) ?? [];
    expect(buttons).toHaveLength(1);
    const button = buttons[0] ?? '';
    const [pause, resume] = locale === 'fr' ? ["Mettre l'animation en pause", "Reprendre l'animation"] : ['Pause the animation', 'Resume the animation'];
    const decoded = button.replace(/&#39;|&apos;/g, "'");
    expect(button).toMatch(/\shidden(?=[\s>])/);
    expect(button).toContain('type="button"');
    // The label is the only state signal: no aria-pressed to say it twice
    expect(button).not.toContain('aria-pressed');
    expect(decoded).toContain(`aria-label="${pause}"`);
    expect(decoded).toContain(`data-label-pause="${pause}"`);
    expect(decoded).toContain(`data-label-resume="${resume}"`);
    // Not inside anything hidden from assistive technology
    const before = html.slice(html.indexOf('<section class="hero'), html.indexOf(button));
    const open = (before.match(/<(div|span|ul|p)[^>]*aria-hidden="true"[^>]*>/g) ?? []).filter((tag) => !tag.includes('data-poster-sun'));
    expect(open).toEqual([]);
  });

  test(`${locale}: the halo breathes for ten seconds, only once the script has shown the sun`, () => {
    const css = [...html.matchAll(/<link rel="stylesheet" href="\/_astro\/([^"]+)"/g)]
      .map((m) => readFileSync(join(STATIC_DIR, '_astro', m[1]), 'utf8'))
      .join('');
    const rule = css.match(/html\.sun-live \.sun-travel-halo\{animation:([^}]+)\}/)?.[1] ?? '';
    const seconds = Number(rule.match(/([\d.]+)s/)?.[1]);
    const count = Number(rule.match(/(?:^|\s)(\d+)(?:\s|$)/)?.[1]);
    expect(seconds * count).toBe(10);
    expect(rule).toContain('alternate');
    expect(count % 2).toBe(0);
    // Without the script there is no breathing at all
    expect(css).not.toMatch(/(?<!html\.sun-live |html\.sun-rested )\.sun-travel-halo\{[^}]*animation:/);
    // Once ended it never starts again: the rule that says so comes after the one that starts it
    expect(css).toMatch(/html\.sun-live \.sun-travel-halo\{animation:[^}]+\}.*html\.sun-rested \.sun-travel-halo\{animation:none\}/s);
    expect(css).toMatch(/html\.sun-paused \.sun-travel-halo\{animation-play-state:paused\}/);
    expect(css).toMatch(/@keyframes sun-breathe\{(?:from|0%)\{transform:none\}(?:to|100%)\{transform:scale\(1\.07\)\}\}/);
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
    // Safety net: without the motion script the class still goes, after the load
    expect(inline).toMatch(/addEventListener\('load'[\s\S]*setTimeout\([\s\S]*classList\.remove\('render-later'\)/);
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
