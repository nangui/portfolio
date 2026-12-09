import { expect, test } from 'vitest';
import { readPage } from './helpers';

// The offer page, « MVP SaaS en 21 jours », in French: /fr/offre. Its English twin, /en/offer,
// is in offer-en.test.ts.

const html = readPage('fr/offre/index.html');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('one h1, with the 21-day promise', () => {
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  expect(text(main.match(/<h1[\s\S]*?<\/h1>/)![0])).toMatch(/Votre MVP SaaS en ligne en\s+21\sjours\./);
});

test('the nine sections, in the approved order', () => {
  const ids = ['offre-titre', 'pour-qui', 'jours', 'livrables', 'limites', 'autres-offres', 'realisations', 'questions', 'contact'];
  const at = ids.map((id) => main.indexOf(`id="${id}"`));
  expect(at.every((index) => index > 0)).toBe(true);
  expect([...at].sort((a, b) => a - b)).toEqual(at);
  // One h2 per section under the header
  expect(main.match(/<h2[\s>]/g)).toHaveLength(8);
});

test('one booking label, one destination, in the header and in the contact section', () => {
  const links = [...main.matchAll(/<a [^>]*class="btn[^"]*"[^>]*href="(https:\/\/cal\.com\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    label: text(m[2]).replace('→', '').trim(),
  }));
  expect(links.map((link) => link.label)).toEqual(['Réserver un appel de 30 min', 'Réserver un appel de 30 min']);
  expect([...new Set(links.map((link) => link.href))]).toEqual(['https://cal.com/adonai-nangui/appel-decouverte-30-min']);
  expect(html).not.toMatch(/href="#"/);
  expect(main).not.toContain('Décrire mon projet');
});

test('the e-mail is prefilled with scope, deadline and budget', () => {
  const contact = main.slice(main.indexOf('id="contact"'));
  const href = contact.match(/<a class="mail[^"]*"[^>]*href="([^"]+)"/)?.[1] ?? '';
  expect(href).toMatch(/^mailto:adonainangui03@gmail\.com\?subject=/);
  const body = decodeURIComponent(href.replace(/&amp;/g, '&'));
  for (const line of ['Ce que je veux faire', 'Pour quand', 'Budget envisagé']) expect(body).toContain(line);
});

/** Tags out, ordinary white space collapsed: the no-break spaces of the figures stay as they are */
const plain = (markup: string) => markup.replace(/<[^>]+>/g, '').replace(/[ \t\n]+/g, ' ');

test('« Projet au forfait » is gone, and the only price is the approved one, in dollars', () => {
  expect(html).not.toMatch(/Projet au forfait/i);
  expect(text(main)).not.toMatch(/€|F\s?CFA|XOF|\bEUR\b|\bHT\b|\bTTC\b|\bTVA\b|remise|réduction|prix de lancement/i);
  // Every amount printed is one of the approved grid
  const amounts = [...main.matchAll(/(\d[\d\u202f\u00a0 ]*)\u00a0\$/g)].map((m) => m[1]);
  expect(amounts.length).toBeGreaterThanOrEqual(7);
  expect(new Set(amounts)).toEqual(new Set(['7\u00a0500', '2\u00a0250', '3\u00a0000', '1\u00a0500']));
  // Thousands are set off with an ordinary no-break space (U+00A0), never the narrow one (U+202F)
  expect(html).not.toContain('\u202f');
  expect(main).not.toMatch(/\$\s?\d/);
  // « Sur devis »: the three other offers, and the answer about the cost
  expect(text(main).match(/sur devis/gi)).toHaveLength(4);
});

test('the header says the price above the booking button', () => {
  const header = main.slice(main.indexOf('id="offre-titre"'), main.indexOf('id="pour-qui"'));
  const price = header.indexOf('>À partir de 7\u00a0500\u00a0$</p>');
  expect(price).toBeGreaterThan(0);
  expect(price).toBeLessThan(header.indexOf('class="btn'));
});

test('the price block: the figure, three payments, the scoping alone and the fixed scope', () => {
  const at = ['id="livrables"', 'id="prix"', 'id="limites"'].map((id) => main.indexOf(id));
  expect(at.every((index) => index > 0)).toBe(true);
  expect([...at].sort((a, b) => a - b)).toEqual(at);
  const block = plain(main.slice(at[1], at[2]));
  expect(block).toContain('À partir de 7\u00a0500\u00a0$');
  expect(block).toContain('Paiement en trois fois');
  for (const line of [
    '2\u00a0250\u00a0$ à la signature',
    '3\u00a0000\u00a0$ à la validation du cadrage (J7)',
    '2\u00a0250\u00a0$ à la mise en production (J21)',
    '1\u00a0500\u00a0$, déduits du prix si vous continuez',
  ]) expect(block).toContain(line);
  expect(block).toMatch(/périmètre validé au jour 7 est chiffré à part, ou passe en phase 2/);
  // The three payments are an ordered list
  expect(main.slice(at[1], at[2]).match(/<ol[\s\S]*?<\/ol>/)![0].match(/<li[\s>]/g)).toHaveLength(3);
});

test('« Combien ça coûte ? » gives the price, the three payments and the quote for the rest', () => {
  const item = main.match(/<details[^>]*>(?:(?!<\/details>)[\s\S])*Combien ça coûte[\s\S]*?<\/details>/)![0];
  const answer = plain(item);
  expect(answer).toContain('À partir de 7\u00a0500\u00a0$ pour le MVP en 21 jours');
  expect(answer).toMatch(/trois fois/);
  expect(answer).toMatch(/fixé au cadrage/);
  expect(answer).toMatch(/sur devis/);
  expect(answer).not.toMatch(/Pas de grille tarifaire/);
});

test('structured data: a Service whose offer starts at 7500 USD', () => {
  const head = html.slice(0, html.indexOf('</head>'));
  const blocks = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const service = blocks.find((block) => block['@type'] === 'Service');
  expect(service).toBeDefined();
  expect(service['@context']).toBe('https://schema.org');
  expect(service.name).toBe('MVP SaaS en 21 jours');
  expect(service.url).toBe('https://adonainangui.dev/fr/offre');
  expect(service.inLanguage).toBe('fr');
  expect(service.provider).toMatchObject({ '@type': 'Person', name: 'Adonai Nangui' });
  expect(service.offers['@type']).toBe('Offer');
  expect(service.offers.priceSpecification).toEqual({ '@type': 'PriceSpecification', minPrice: 7500, priceCurrency: 'USD' });
  // The home pages carry no Service: the price is the offer page's
  for (const page of ['fr/index.html', 'en/index.html']) expect(readPage(page)).not.toContain('"@type":"Service"');
});


test('the copy decisions of the home page hold here', () => {
  expect(main).not.toMatch(/N°\s*0\d/);
  // The « 1 semaine + 2 semaines » promise: not more than twice
  const promise = text(main).match(/1 semaine de cadrage \+ 2 semaines|deux semaines pour construire|développ\w+ en 2 semaines/g) ?? [];
  expect(promise.length).toBeLessThanOrEqual(2);
});

test('the calendar and its legend are the home page’s', () => {
  for (let day = 1; day <= 21; day++) expect(main).toContain(`data-day="${day}"`);
  const phases = main.match(/<ol class="phases"[\s\S]*?<\/ol>/)?.[0] ?? '';
  expect([...phases.matchAll(/<i class="sw p(\d)"/g)].map((m) => m[1])).toEqual(['1', '3', '2', '4', '5', '6']);
  // What is yours has a section of its own here: not said twice
  expect(main.match(/À la fin, tout est à vous/g)).toHaveLength(1);
});

test('what you receive: the product, the code, the accounts and the docs', () => {
  const block = main.slice(main.indexOf('id="livrables"'), main.indexOf('id="prix"'));
  expect([...block.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])).toEqual(['Le produit', 'Le code', 'Les comptes', 'Les docs']);
});

test('the other offers are the home page’s, without the flagship', () => {
  const block = main.slice(main.indexOf('id="autres-offres"'), main.indexOf('id="realisations"'));
  expect([...block.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])).toEqual(['Mission longue', 'Accompagnement d&#39;équipe', 'Audit ou conseil']);
  const home = readPage('fr/index.html');
  for (const title of ['Mission longue', 'Audit ou conseil']) expect(home).toMatch(new RegExp(`<h3[^>]*>${title}</h3>`));
});

test('the proof: five missions in order, each linking to its case study', () => {
  const block = main.slice(main.indexOf('id="realisations"'), main.indexOf('id="questions"'));
  const slugs = [...block.matchAll(/href="\/fr\/projects\/([a-z-]+)"/g)].map((m) => m[1]);
  expect(slugs).toEqual(['institut-pasteur-dakar', 'gebeya', 'djoubo', 'socium', 'orange']);
});

test('the questions are native <details>, closed, each with its summary', () => {
  const block = main.slice(main.indexOf('id="questions"'), main.indexOf('id="contact"'));
  const items = block.match(/<details[\s\S]*?<\/details>/g) ?? [];
  expect(items.length).toBeGreaterThanOrEqual(5);
  for (const item of items) {
    expect(item).toMatch(/^<details(?![^>]* open)[^>]*>\s*<summary/);
    expect(item).toMatch(/<\/summary>\s*<p/);
  }
});

test('nothing is left of the old page’s utility classes', () => {
  const classes = [...main.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  const old = classes.filter((name) => /^(bg-|py-|pt-|pb-|px-|mt-|max-w-|text-\[|text-(sm|base|lg|primary|secondary)|font-heading|md:|sm:|lg:|offer-(eyebrow|title|cta))/.test(name));
  expect(old).toEqual([]);
});

test('in French, indexed, and paired with the English page', () => {
  expect(html).toMatch(/<html lang="fr"/);
  expect(html).toContain('<link rel="canonical" href="https://adonainangui.dev/fr/offre"');
  expect(html).toContain('<link rel="alternate" hreflang="fr" href="https://adonainangui.dev/fr/offre"');
  expect(html).toContain('<link rel="alternate" hreflang="en" href="https://adonainangui.dev/en/offer"');
  expect(html).not.toContain('https://adonainangui.dev/en/offre');
  expect(html).toMatch(/<meta name="robots" content="index, follow/);
});
