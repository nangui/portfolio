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

  test(`${locale}: the masthead no longer numbers the poster`, () => {
    const masthead = html.match(/<ul class="hero-meta[\s\S]*?<\/ul>/)?.[0] ?? '';
    expect(masthead.match(/<li[\s>]/g)).toHaveLength(3);
    expect(masthead).not.toMatch(/Affiche|Poster/i);
  });

  test(`${locale}: the brick pass of the "21" is decorative and follows the count`, () => {
    const print = html.match(/<span[^>]*class="[^"]*digits--print[^"]*"[^>]*>/)?.[0] ?? '';
    expect(print).toContain('aria-hidden="true"');
    expect(print).toContain('data-count-mirror');
    expect(print).not.toContain('data-count-step');
    expect(html).toMatch(/data-count-mirror[^>]*>\s*21\s*</);
    expect(html.match(/data-count-step/g)).toHaveLength(1);
    expect(html).not.toContain('figure-block');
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

test.each(['fr', 'en'])('%s: offers then contact, headline offer first', (locale) => {
  const html = readPage(`${locale}/index.html`);
  expect(html.indexOf('id="offres"')).toBeLessThan(html.indexOf('id="contact"'));
  expect(html).toMatch(locale === 'fr' ? /MVP SaaS en 21 jours/ : /SaaS MVP in 21 days/);
  expect(html).toContain('data-copy-email');
});

test('no leftovers of the old site', () => {
  const html = readPage('fr/index.html');
  for (const gone of ['data-thread-host', 'SignatureCoin', 'data-theme', 'Senior Frontend Engineer & Tech Lead']) expect(html).not.toContain(gone);
});

test.each(['fr', 'en'])('%s: no "Senior Frontend Engineer" wording, new occupations in JSON-LD', (locale) => {
  const html = readPage(`${locale}/index.html`);
  expect(html).not.toContain('Senior Frontend Engineer');
  for (const job of ['Freelance Software Engineer', 'Software Architect', 'Digital Health Engineer']) expect(html).toContain(`"name":"${job}"`);
});

test.each(['fr', 'en'])('%s: the nav reaches every home section, the offer and the blog', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
  for (const anchor of ['#jours', '#realisations', '#labo', '#offres', '#contact']) expect(nav).toContain(`href="${anchor}"`);
  expect(nav).toContain('href="/fr/offre"');
  expect(nav).toContain('href="/fr/blog"');
  expect(nav).toContain(`href="/${locale === 'fr' ? 'en' : 'fr'}"`);
});

test.each(['fr', 'en'])('%s: contact has a live region for the copy confirmation and both profiles', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const contact = html.slice(html.indexOf('id="contact"'));
  expect(contact).toMatch(/aria-live="polite"/);
  expect(contact).toContain('https://linkedin.com/in/adonai-nangui');
  expect(contact).toContain('https://github.com/nangui');
});

test('the offers link to the offer page and show no price', () => {
  const html = readPage('fr/index.html');
  const offers = html.slice(html.indexOf('id="offres"'), html.indexOf('id="contact"'));
  expect(offers).toContain('href="/fr/offre"');
  expect(offers).not.toMatch(/€|\$|FCFA|XOF/);
});

test.each(['fr', 'en'])('%s: architecture diagram is a C4 container view with its boundaries and flows', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const block = html.slice(html.indexOf('id="architecture"'), html.indexOf('id="offres"'));
  for (const name of ['Caddy', 'WSO2', 'Keycloak', 'core-api', 'Flowable', 'HAPI FHIR', 'PostgreSQL', 'Resend', 'SQLCipher', 'PKCE']) expect(block).toContain(name);
  expect(block).toMatch(/C4/);
  expect(block.match(/<svg[\s>]/g)?.length).toBeGreaterThanOrEqual(2);
  expect(block).toMatch(/<ol[\s>][\s\S]*?<\/ol>/);
  expect(block).not.toMatch(/github\.com/);
});

test.each([
  ['fr', 'Construit en public'],
  ['en', 'Built in public'],
])('%s: the build-in-public headline names OutbreakFlow', (locale, eyebrow) => {
  const html = readPage(`${locale}/index.html`);
  const block = html.slice(html.indexOf('id="architecture"'), html.indexOf('id="offres"'));
  expect(block).toMatch(/<h2 id="build-title"[^>]*>OutbreakFlow<\/h2>/);
  expect(block).toContain(eyebrow);
});

test.each(['fr', 'en'])('%s: Kola Duo line links to its page and to koladuo.app in a new tab', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const line = html.match(/<p class="duo"[\s\S]*?<\/p>/)?.[0] ?? '';
  expect(line).toContain('Kola Duo —');
  expect(line).toContain(`href="/${locale}/projects/duo"`);
  expect(line).toMatch(/<a [^>]*href="https:\/\/koladuo\.app"[^>]*target="_blank"[^>]*rel="noopener"/);
  expect(line).toContain(locale === 'fr' ? 's’ouvre dans un nouvel onglet' : 'opens in a new tab');
  expect(line).not.toMatch(/(?<!Kola )Duo/);
});

test.each(['fr', 'en'])('%s: the Kola Duo page carries the name, the status and the site link', (locale) => {
  const html = readPage(`${locale}/projects/duo/index.html`);
  expect(html).toMatch(/<h1[^>]*>\s*Kola Duo/);
  expect(html).toMatch(/<title>Kola Duo - /);
  expect(html).toContain('TestFlight');
  expect(html).toContain('href="https://koladuo.app"');
  expect(html).not.toMatch(/Le nom est provisoire|The name is provisional/);
  expect(html).not.toMatch(/(?<!Kola )Duo/);
});
