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
