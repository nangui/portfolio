import { expect, test } from 'vitest';
import { readPage } from './helpers';

test('fr and en home pages are built', () => {
  expect(readPage('fr/index.html')).toContain('<html lang="fr"');
  expect(readPage('en/index.html')).toContain('<html lang="en"');
});
