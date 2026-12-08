import { expect, test } from 'vitest';
import { readPage } from './helpers';

test('Kola Duo project page links to its site, not to a demo', () => {
  const fr = readPage('fr/projects/duo/index.html');
  expect(fr).toContain('https://koladuo.app');
  expect(fr).toContain('Voir le site');
  expect(fr).not.toContain('Voir la démo');

  const en = readPage('en/projects/duo/index.html');
  expect(en).toContain('https://koladuo.app');
  expect(en).toContain('Visit the site');
  expect(en).not.toContain('View demo');
});

test('other projects keep the demo label', () => {
  const fr = readPage('fr/projects/gebeya/index.html');
  expect(fr).toContain('Voir la démo');
  expect(fr).not.toContain('Voir le site');

  const en = readPage('en/projects/gebeya/index.html');
  expect(en).toContain('View demo');
  expect(en).not.toContain('Visit the site');
});
