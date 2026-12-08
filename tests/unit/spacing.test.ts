import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// The spacing tokens of the poster pages sit on an 8px grid, as Material Design sets it: every
// size is a multiple of 8px where it stops shrinking and where it stops growing. 4px is allowed
// only inside text and small components, and each token that uses it is named here.

/** Tokens allowed on the 4px grid, with the reason. None today. */
const ON_FOUR: Record<string, string> = {};

const css = readFileSync('src/styles/poster.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = [...css.matchAll(/(--sp-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => {
  const clamp = value.match(/^clamp\(\s*([\d.]+)px\s*,[^,]+,\s*([\d.]+)px\s*\)$/);
  const fixed = value.match(/^([\d.]+)px$/);
  const ends = clamp ? [Number(clamp[1]), Number(clamp[2])] : fixed ? [Number(fixed[1])] : null;
  return { name, value: value.trim(), ends };
});

test('the spacing tokens are found, and each is a px size or a clamp between two px sizes', () => {
  expect(tokens.length).toBeGreaterThanOrEqual(9);
  expect(tokens.filter((t) => !t.ends).map((t) => `${t.name}: ${t.value}`)).toEqual([]);
});

test('no spacing token leaves the 4px grid', () => {
  const off = tokens.filter((t) => t.ends?.some((px) => px % 4 !== 0)).map((t) => `${t.name}: ${t.value}`);
  expect(off).toEqual([]);
});

test('the spacing tokens on the 4px grid only are the ones allowed to be', () => {
  const onFour = tokens.filter((t) => t.ends?.some((px) => px % 8 !== 0)).map((t) => t.name);
  expect(onFour.sort()).toEqual(Object.keys(ON_FOUR).sort());
});
