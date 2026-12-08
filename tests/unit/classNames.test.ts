import { globSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// A class styled in a global stylesheet is styled everywhere: a component that uses the same
// name for something of its own inherits rules it never asked for. That is how the contact
// section's disc once took the travelling sun's `height: 0; visibility: hidden`.

/** Shared on purpose: the components that list them extend the global rule. */
const SHARED = new Set(['btn', 'head', 'label', 'wrap', 'display', 'prose', 'site-footer']);

const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const classesIn = (css: string) => {
  const names = new Set<string>();
  for (const [, selector] of strip(css).matchAll(/([^{};]+)\{/g)) {
    for (const [, name] of selector.replace(/:global\([^)]*\)/g, '').matchAll(/\.([a-zA-Z][\w-]*)/g)) names.add(name);
  }
  return names;
};

const globals = new Set(
  ['src/styles/poster.css', 'src/styles/global.css'].flatMap((file) => [...classesIn(readFileSync(file, 'utf8'))]),
);

test('no component styles a class that a global stylesheet styles too', () => {
  const clashes: string[] = [];
  for (const file of globSync('src/{components,layouts,pages}/**/*.astro')) {
    const source = readFileSync(file, 'utf8');
    const local = new Set<string>();
    for (const [, css] of source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) classesIn(css).forEach((n) => local.add(n));
    for (const name of local) if (globals.has(name) && !SHARED.has(name)) clashes.push(`${file}: .${name}`);
  }
  expect(clashes).toEqual([]);
});

test('the travelling sun has names of its own', () => {
  expect(globals.has('sun')).toBe(false);
  expect(globals.has('sun-travel')).toBe(true);
});
