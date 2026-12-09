import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readPage } from './helpers';

// The English offer page, /en/offer: the page of /fr/offre with English copy. What the two
// pages share (sections, calendar, classes) is tested on the French one in offer.test.ts;
// here, what the language changes: the words, the figures, the links and the head.

const STATIC_DIR = join(process.cwd(), '.vercel', 'output', 'static');
const SITE = 'https://adonainangui.dev';
const html = readPage('en/offer/index.html');
const french = readPage('fr/offre/index.html');
const head = html.slice(0, html.indexOf('</head>'));
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const mainOf = (page: string) => page.slice(page.indexOf('<main'), page.indexOf('</main>'));
const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const meta = (attribute: string) =>
  head.match(new RegExp(`<meta[^>]*(?:property|name)="${attribute}"[^>]*content="([^"]+)"`))?.[1] ?? '';

test('the page is in English, with the 21-day promise as its one h1', () => {
  expect(html).toMatch(/<html lang="en"/);
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  expect(text(main.match(/<h1[\s\S]*?<\/h1>/)![0]).trim()).toMatch(/^Your SaaS MVP live in\s+21\sdays\.$/);
});

test('the same page as the French one: the same sections, the same number of blocks', () => {
  const ids = (page: string) => [...mainOf(page).matchAll(/<(?:section|div|h[1-4])[^>]* id="([^"]+)"/g)].map((m) => m[1]);
  expect(ids(html)).toEqual(ids(french));
  for (const tag of ['h2', 'h3', 'h4', 'li', 'details', 'article']) {
    const count = (page: string) => mainOf(page).match(new RegExp(`<${tag}[\\s>]`, 'g'))?.length;
    expect(count(html), tag).toBe(count(french));
  }
});

test('no French is left on the page', () => {
  const words = text(main);
  expect(words).not.toMatch(/\b(cadrage|vous|votre|vos|jours?|semaines?|devis|offre|réserver|à partir|périmètre|mise en production)\b/i);
  expect(html).not.toContain('(in French)');
});

test('prices are written the English way: $7,500, never « 7 500 $ »', () => {
  expect(main).toContain('$7,500');
  expect(main).not.toMatch(/\d[   ]\d{3}/);
  expect(main).not.toMatch(/\d[   ]?\$/);
  // Every amount printed is one of the approved grid
  const amounts = [...main.matchAll(/\$(\d{1,3}(?:,\d{3})*)/g)].map((m) => m[1]);
  expect(amounts.length).toBeGreaterThanOrEqual(7);
  expect(new Set(amounts)).toEqual(new Set(['7,500', '2,250', '3,000', '1,500']));
  // As many figures as on the French page
  expect(amounts).toHaveLength([...mainOf(french).matchAll(/\d \$/g)].length);
  expect(text(main)).not.toMatch(/€|FCFA|XOF|\bEUR\b|\bVAT\b|discount|launch price|guarantee/i);
  // The three other offers, and the answer about the cost
  expect(text(main).match(/quoted on request/gi)).toHaveLength(4);
});

test('the header says the price above the booking button', () => {
  const header = main.slice(main.indexOf('id="offre-titre"'), main.indexOf('id="pour-qui"'));
  const price = header.indexOf('>From $7,500</p>');
  expect(price).toBeGreaterThan(0);
  expect(price).toBeLessThan(header.indexOf('class="btn'));
  expect(text(header)).toContain('code, accounts and docs in your name');
});

test('the price block: the figure, three payments, the scoping alone and the fixed scope', () => {
  const block = text(main.slice(main.indexOf('id="prix"'), main.indexOf('id="limites"')));
  for (const line of [
    'From $7,500',
    'Paid in three installments',
    '$2,250 on signing',
    '$3,000 when you approve the scoping (day 7)',
    '$2,250 at go-live (day 21)',
    '$1,500, deducted from the price if you continue.',
    'quoted separately, or moves to phase 2',
  ]) expect(block).toContain(line);
});

test('“How much does it cost?” mirrors the French answer', () => {
  const item = main.match(/<details[^>]*>(?:(?!<\/details>)[\s\S])*How much does it cost\?[\s\S]*?<\/details>/)![0];
  const answer = text(item);
  expect(answer).toContain('From $7,500 for the 21-day MVP, paid in three installments: on signing, on day 7 and on day 21.');
  expect(answer).toContain('The final price is set at the scoping');
  expect(answer).toContain('quoted on request');
});

test('the other offers are the English home page’s, with the audit turnaround', () => {
  const block = main.slice(main.indexOf('id="autres-offres"'), main.indexOf('id="realisations"'));
  expect([...block.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])).toEqual(['Long-term engagement', 'Team coaching', 'Audit or consulting']);
  expect(block).toContain('A written report within 5 business days.');
});

test('the proof links to the English case studies', () => {
  const block = main.slice(main.indexOf('id="realisations"'), main.indexOf('id="questions"'));
  const slugs = [...block.matchAll(/href="\/en\/projects\/([a-z-]+)"/g)].map((m) => m[1]);
  expect(slugs).toEqual(['institut-pasteur-dakar', 'gebeya', 'djoubo', 'socium', 'orange']);
  expect(block).not.toContain('href="/fr/');
});

test('the booking buttons open the calendar, and the e-mail is prefilled in English', () => {
  const links = [...main.matchAll(/<a [^>]*class="btn[^"]*"[^>]*href="(https:\/\/cal\.com\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    label: text(m[2]).replace('→', '').trim(),
  }));
  expect(links.map((link) => link.label)).toEqual(['Book a 30-min call', 'Book a 30-min call']);
  expect([...new Set(links.map((link) => link.href))]).toEqual(['https://cal.com/adonai-nangui/appel-decouverte-30-min']);
  const contact = main.slice(main.indexOf('id="contact"'));
  const href = contact.match(/<a class="mail[^"]*"[^>]*href="([^"]+)"/)?.[1] ?? '';
  const mail = decodeURIComponent(href.replace(/&amp;/g, '&'));
  expect(mail).toMatch(/^mailto:adonainangui03@gmail\.com\?subject=Web project/);
  for (const line of ['What I want to do', 'By when', 'Budget']) expect(mail).toContain(line);
  expect(mail).not.toMatch(/Bonjour|Pour quand/);
});

test('the head is in English: title, description, share card', () => {
  const title = head.match(/<title>([^<]+)<\/title>/)![1];
  expect(title).toBe('SaaS MVP live in 21 days — the offer | Adonai Nangui');
  expect(meta('og:title')).toBe(title);
  expect(meta('description')).toMatch(/^Your SaaS MVP live in 21 days:/);
  expect(meta('description')).not.toBe(french.match(/<meta name="description" content="([^"]+)"/)![1]);
  expect(meta('og:locale')).toBe('en_US');
  expect(meta('og:url')).toBe(`${SITE}/en/offer`);
  expect(meta('og:image')).toBe(`${SITE}/images/og/offre-en.jpg`);
  expect(existsSync(join(STATIC_DIR, 'images/og/offre-en.jpg'))).toBe(true);
  expect(meta('robots')).toMatch(/^index, follow/);
});

test('canonical and hreflang pair /en/offer with /fr/offre, on both pages', () => {
  expect(html).toContain(`<link rel="canonical" href="${SITE}/en/offer"`);
  for (const page of [html, french]) {
    const alternates = Object.fromEntries(
      [...page.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
    );
    expect(alternates).toEqual({ fr: `${SITE}/fr/offre`, en: `${SITE}/en/offer`, 'x-default': `${SITE}/fr/offre` });
  }
});

test('structured data: a Service in English whose offer starts at 7500 USD', () => {
  const blocks = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const service = blocks.find((block) => block['@type'] === 'Service');
  expect(service).toBeDefined();
  expect(service['@context']).toBe('https://schema.org');
  expect(service.name).toBe('SaaS MVP in 21 days');
  expect(service.inLanguage).toBe('en');
  expect(service.url).toBe(`${SITE}/en/offer`);
  expect(service.description).toBe(meta('description'));
  expect(service.provider).toMatchObject({ '@type': 'Person', name: 'Adonai Nangui' });
  expect(service.offers).toMatchObject({ '@type': 'Offer', url: `${SITE}/en/offer`, priceCurrency: 'USD' });
  expect(service.offers.priceSpecification).toEqual({ '@type': 'PriceSpecification', minPrice: 7500, priceCurrency: 'USD' });
});

test('the language switcher goes from one offer page to the other', () => {
  const switchOf = (page: string, target: string) =>
    [...page.slice(page.indexOf('<nav'), page.indexOf('</nav>')).matchAll(new RegExp(`<a href="([^"]+)" hreflang="${target}"`, 'g'))]
      .map((m) => m[1])
      // The blog is French only, and its link says so with the same attribute
      .filter((href) => !href.includes('/blog'));
  // Desktop bar and mobile menu
  expect(switchOf(html, 'fr')).toEqual(['/fr/offre', '/fr/offre']);
  expect(switchOf(html, 'en')).toEqual(['/en/offer', '/en/offer']);
  expect(switchOf(french, 'en')).toEqual(['/en/offer', '/en/offer']);
  expect(switchOf(french, 'fr')).toEqual(['/fr/offre', '/fr/offre']);
});

test.each([
  ['en/index.html', '/en/offer', '/fr/offre'],
  ['en/offer/index.html', '/en/offer', '/fr/offre'],
  ['en/projects/gebeya/index.html', '/en/offer', '/fr/offre'],
  ['fr/index.html', '/fr/offre', '/en/offer'],
  ['fr/blog/index.html', '/fr/offre', '/en/offer'],
])('%s: nav and footer link to %s', (file, own, other) => {
  const page = readPage(file);
  const nav = page.slice(page.indexOf('<nav'), page.indexOf('</nav>'));
  const footer = page.slice(page.indexOf('<footer'), page.indexOf('</footer>'));
  // Desktop bar and mobile menu, then the footer; the only links to the other one are the language switch
  expect(nav.match(new RegExp(`<a href="${own}"(?! hreflang)`, 'g'))).toHaveLength(2);
  expect(nav.match(new RegExp(`<a href="${other}"(?! hreflang)`, 'g'))).toBeNull();
  expect(footer).toContain(`href="${own}"`);
  expect(footer).not.toContain(`href="${other}"`);
  // The offer no longer says it is in French
  expect(text(nav + footer)).not.toMatch(/offer \(FR\)/i);
});

test('on the offer page, the nav marks the offer as the current page', () => {
  for (const [page, path] of [[html, '/en/offer'], [french, '/fr/offre']]) {
    const nav = page.slice(page.indexOf('<nav'), page.indexOf('</nav>'));
    expect(nav.match(new RegExp(`<a href="${path}"[^>]*aria-current="page"`, 'g'))).toHaveLength(2);
  }
});

test('the sitemap lists both offer pages, and no redirect', () => {
  const sitemap = readFileSync(join(STATIC_DIR, 'sitemap.xml'), 'utf8');
  expect(sitemap).toContain(`<loc>${SITE}/fr/offre</loc>`);
  expect(sitemap).toContain(`<loc>${SITE}/en/offer</loc>`);
  expect(sitemap).not.toContain('/en/offre<');
});

test('/en/offre redirects to /en/offer, /offre to /fr/offre, and neither is a page', () => {
  const config = JSON.parse(readFileSync(join(process.cwd(), '.vercel', 'output', 'config.json'), 'utf8')) as {
    routes: { src?: string; status?: number; headers?: { Location?: string } }[];
  };
  const target = (path: string) =>
    config.routes.find((route) => route.src && route.status && route.headers?.Location && new RegExp(route.src).test(path))?.headers?.Location;
  expect(target('/en/offre')).toBe('/en/offer');
  expect(target('/offre')).toBe('/fr/offre');
  expect(target('/en/offer')).toBeUndefined();
  expect(existsSync(join(STATIC_DIR, 'en/offre/index.html'))).toBe(false);
  expect(existsSync(join(STATIC_DIR, 'fr/offer/index.html'))).toBe(false);
});
