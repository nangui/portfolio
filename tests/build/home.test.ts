import { expect, test } from 'vitest';
import { readPage } from './helpers';

for (const locale of ['fr', 'en'] as const) {
  const html = readPage(`${locale}/index.html`);

  test(`${locale}: one h1 with the 21-day promise`, () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(locale === 'fr' ? /MVP SaaS[\s\S]*21/ : /SaaS MVP[\s\S]*21/);
  });

  test(`${locale}: 21 day cells`, () => {
    for (let d = 1; d <= 21; d++) expect(html).toContain(`data-day="${d}"`);
  });

  test(`${locale}: booking CTA falls back to mailto, never #`, () => {
    expect(html).toMatch(/href="mailto:adonainangui03@gmail\.com\?subject=/);
    expect(html).not.toMatch(/href="#"/);
  });

  test(`${locale}: no availability placeholder`, () => {
    expect(html).not.toContain('[disponibilité]');
    expect(html).not.toContain('[availability]');
  });

  test(`${locale}: exactly one CSS sun`, () => {
    expect(html.match(/data-poster-sun/g)).toHaveLength(1);
  });
}

test.each(['fr', 'en'])('%s: five missions in order, linking to localized pages', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const slugs = [...html.matchAll(new RegExp(`href="/${locale}/projects/([a-z-]+)"`, 'g'))].map((m) => m[1]);
  expect(slugs.slice(0, 5)).toEqual(['institut-pasteur-dakar', 'gebeya', 'djoubo', 'socium', 'orange']);
});

test.each(['fr', 'en'])('%s: sections in order', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const ids = ['jours', 'realisations', 'labo', 'architecture'].map((id) => html.indexOf(`id="${id}"`));
  expect(ids.every((i) => i > 0)).toBe(true);
  expect([...ids].sort((a, b) => a - b)).toEqual(ids);
});

test('OutbreakFlow is in progress and links to no code', () => {
  const html = readPage('fr/index.html');
  const block = html.slice(html.indexOf('id="architecture"'));
  expect(block).toMatch(/en cours/i);
  expect(block).not.toMatch(/github\.com\/nangui\/outbreak/i);
});

test('lab links are the public repos and the demo', () => {
  const html = readPage('fr/index.html');
  expect(html).toContain('https://form2fhir.vercel.app');
  expect(html).toContain('https://github.com/nangui/form2fhir');
  expect(html).toContain('https://github.com/nangui/dicom2fhir');
  expect(html).not.toContain('github.com/nangui/form2fhir-studio');
});
