import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readPage } from './helpers';

const OUTPUT_DIR = join(process.cwd(), '.vercel', 'output', 'static');

/** The inline styles of a built page (the font faces) followed by its linked stylesheets. */
function pageCss(path: string): string {
  const html = readPage(path);
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const linked = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) =>
    readFileSync(join(OUTPUT_DIR, m[1]), 'utf8'),
  );
  return [...inline, ...linked].join('\n');
}

for (const locale of ['fr', 'en'] as const) {
  const html = readPage(`${locale}/index.html`);
  const css = pageCss(`${locale}/index.html`);

  test(`${locale}: Archivo is served with a width axis that covers 68%`, () => {
    const faces = [...css.matchAll(/@font-face\s*{[^}]*}/g)].map((m) => m[0]);
    const archivo = faces.filter((face) => /font-family:\s*"?Archivo-[^;]*;/.test(face) && /url\(/.test(face));
    // Two files, each variable in width: 700, and 900 which also answers 800 (no third request)
    expect(archivo.map((face) => /font-weight:\s*([\d ]+)/.exec(face)?.[1].trim()).sort()).toEqual(['700', '800 900']);
    for (const face of archivo) {
      const range = /font-stretch:\s*([\d.]+)%\s+([\d.]+)%/.exec(face);
      expect(range, face).not.toBeNull();
      expect(Number(range![1])).toBeLessThanOrEqual(68);
      expect(Number(range![2])).toBeGreaterThanOrEqual(100);
      expect(face).toMatch(/font-display:\s*optional/);
      expect(face).toMatch(/url\("?\/_astro\/fonts\/[^)]+\.woff2"?\)/);
    }
  });

  test(`${locale}: the Archivo fallback is a scaled-down bold system face`, () => {
    expect(css).toMatch(/--font-display:\s*"?Archivo-[^,;]+,\s*"?Archivo Fallback"?/);
    const face = /@font-face\s*{[^}]*font-family:\s*"?Archivo Fallback"?[^}]*}/.exec(css)?.[0] ?? '';
    expect(face).toMatch(/local\("?Arial Bold"?\)/);
    const adjust = Number(/size-adjust:\s*([\d.]+)%/.exec(face)?.[1]);
    expect(adjust).toBeGreaterThan(0);
    // Measured: 84% is the widest setting at which no title leaves its box without Archivo
    expect(adjust).toBeLessThanOrEqual(84);
  });

  test(`${locale}: the display type is condensed`, () => {
    expect(css).toMatch(/font-stretch:\s*68%/);
    expect(css).toMatch(/font-stretch:\s*75%/);
  });

  test(`${locale}: --font-mono is DM Mono, self-hosted and not preloaded`, () => {
    const mono = /--font-mono:\s*([^;}]+)/.exec(css)?.[1] ?? '';
    expect(mono).toContain('DM Mono');
    expect(css).toMatch(/font-family:\s*var\(--font-mono\)/);
    const monoFile = /@font-face\s*{[^}]*font-family:\s*"DM Mono-[^}]*url\("?([^)"]+)"?\)/.exec(css)?.[1];
    expect(monoFile).toMatch(/^\/_astro\/fonts\/.+\.woff2$/);
    // Preloaded: the text font and the 900 display file, nothing else
    const preloads = [...html.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g)].map((m) => m[1]);
    const black = /@font-face\s*{[^}]*font-family:\s*"?Archivo-[^}]*url\("?([^)"]+)"?\)[^}]*font-weight:\s*800 900/.exec(css)?.[1];
    expect(preloads).toHaveLength(2);
    expect(preloads).toContain(black);
    expect(preloads).not.toContain(monoFile);
  });

  test(`${locale}: no font comes from a third party`, () => {
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    expect(css).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });

  test(`${locale}: no title is allowed to break inside a word`, () => {
    // Every rule that sets the display family, plus every rule aimed at a heading
    const rules = [...css.matchAll(/([^{}]+){([^{}]*)}/g)].filter(
      (m) => /font-family:\s*var\(--font-(display|heading)\)/.test(m[2]) || /(^|[\s,>+~])h[1-4](?![\w-])/.test(m[1]),
    );
    expect(rules.length).toBeGreaterThan(10);
    for (const [, selector, body] of rules) {
      expect(body, selector).not.toMatch(/word-break:\s*break-all/);
      // One exception: the lab's project name, a single word sized to fit its column on one
      // line. It may break only when a reader widens the letter spacing (WCAG 1.4.12), where
      // the other choice is to cut it off (tests/a11y/keyboard.test.ts checks both)
      if (!/^\.title-block\S* h3\S*$/.test(selector.trim())) expect(body, selector).not.toMatch(/overflow-wrap:\s*(break-word|anywhere)/);
      expect(body, selector).not.toMatch(/hyphens:\s*auto/);
    }
    expect(css).not.toMatch(/word-break:\s*break-all/);
  });
}
