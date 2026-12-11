import { expect, test } from 'vitest';
import { readPage } from './helpers';

const BOOKING_URL = 'https://cal.com/adonai-nangui/appel-decouverte-30-min';
/** The offer page has its own path in each language */
const OFFER_PATHS: Record<string, string> = { fr: '/fr/offre', en: '/en/offer' };

for (const locale of ['fr', 'en'] as const) {
  const html = readPage(`${locale}/index.html`);

  test(`${locale}: one h1 with the 21-day promise`, () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(locale === 'fr' ? /MVP SaaS[\s\S]*21/ : /SaaS MVP[\s\S]*21/);
  });

  test(`${locale}: 21 day cells`, () => {
    for (let d = 1; d <= 21; d++) expect(html).toContain(`data-day="${d}"`);
  });

  test(`${locale}: booking CTA opens the booking page, never #`, () => {
    expect(html).toContain(`href="${BOOKING_URL}"`);
    expect(html).not.toMatch(/href="#"/);
    // In the same tab: no link of the site forces a new one on the visitor
    expect(html).not.toMatch(new RegExp(`<a [^>]*href="${BOOKING_URL}"[^>]*target=`));
  });

  test(`${locale}: no availability placeholder`, () => {
    expect(html).not.toContain('[disponibilité]');
    expect(html).not.toContain('[availability]');
  });

  test(`${locale}: the next start slot reads as a sentence, in the hero and in the contact block`, () => {
    const line = locale === 'fr' ? /Prochain créneau de démarrage :\s*<strong[^>]*>janvier 2027<\/strong>/ : /Next start slot:\s*<strong[^>]*>January 2027<\/strong>/;
    expect(html.match(new RegExp(line, 'g'))).toHaveLength(2);
    const hero = html.match(/<p class="availability"[^>]*>[\s\S]*?<\/p>/)?.[0] ?? '';
    expect(hero).toMatch(line);
    const contact = html.slice(html.indexOf('id="contact"'));
    expect(contact).toMatch(line);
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

test.each(['fr', 'en'])('%s: sections in order, the offer right after the proof and the lab after it', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const ids = ['hero-title', 'jours', 'realisations', 'offres', 'labo', 'architecture', 'contact'].map((id) => html.indexOf(`id="${id}"`));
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
  for (const anchor of ['#jours', '#realisations', '#offres', '#labo']) expect(nav).toContain(`href="${anchor}"`);
  // The booking button books: it no longer scrolls to the contact section
  expect(nav).not.toContain('href="#contact"');
  expect(nav.split(`href="${BOOKING_URL}"`)).toHaveLength(3);
  expect(nav).not.toContain('href="mailto:');
  expect(nav).toContain(`href="${OFFER_PATHS[locale]}"`);
  expect(nav).not.toContain(`href="${OFFER_PATHS[locale === 'fr' ? 'en' : 'fr']}"`);
  expect(nav).toContain(`href="/${locale}/blog"`);
  expect(nav).toContain(`href="/${locale === 'fr' ? 'en' : 'fr'}"`);
});

test.each(['fr', 'en'])('%s: contact has a live region for the copy confirmation and both profiles', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const contact = html.slice(html.indexOf('id="contact"'));
  expect(contact).toMatch(/aria-live="polite"/);
  expect(contact).toContain('https://linkedin.com/in/adonai-nangui');
  expect(contact).toContain('https://github.com/nangui');
});

// The price approved on 2026-12-08: French figures with a narrow no-break space in the
// thousands and a no-break space before the dollar sign, English ones as $7,500.
test.each([
  ['fr', 'À partir de 7\u00a0500\u00a0$', 'démarre à 7\u00a0500\u00a0$', 'Sur devis'],
  ['en', 'From $7,500', 'starts at $7,500', 'Quoted on request'],
])('%s: the 21-day offer shows its price, the three others are quoted', (locale, price, intro, quoted) => {
  const html = readPage(`${locale}/index.html`);
  const offers = html.slice(html.indexOf('id="offres"'), html.indexOf('id="labo"'));
  // The link to the details of the offer stays in the language of the page
  expect(offers).toMatch(new RegExp(`<a class="details"[^>]*href="${OFFER_PATHS[locale]}"(?![^>]*hreflang)[^>]*>${locale === 'fr' ? 'Le détail de l(\'|&#39;)offre' : 'Offer details'}</a>`));
  expect(offers).not.toContain('in French');
  const flagship = offers.match(/<article class="offer offer--main[\s\S]*?<\/article>/)![0];
  expect(flagship).toContain(`<p class="price"`);
  expect(flagship).toContain(`>${price}</p>`);
  expect(offers.match(/<header[\s\S]*?<\/header>/)![0]).toContain(intro);
  const cards = offers.match(/<article class="offer offer--alt[\s\S]*?<\/article>/g)!;
  expect(cards).toHaveLength(3);
  for (const card of cards) expect(card).toContain(`>${quoted}</p>`);
  // One figure, one currency, no tax wording, no discount
  expect(offers.match(/\$/g)).toHaveLength(2);
  expect(offers).not.toMatch(/€|FCFA|XOF|\bEUR\b|\bHT\b|\bTTC\b|\bTVA\b|\bVAT\b|remise|discount|lancement|launch price/i);
});


test.each(['fr', 'en'])('%s: architecture diagram is a C4 container view with its boundaries and flows', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const block = html.slice(html.indexOf('id="architecture"'), html.indexOf('id="contact"'));
  for (const name of ['Caddy', 'WSO2', 'Keycloak', 'core-api', 'Flowable', 'HAPI FHIR', 'PostgreSQL', 'Resend', 'SQLCipher', 'PKCE']) expect(block).toContain(name);
  expect(block).toMatch(/C4/);
  expect(block.match(/<svg[\s>]/g)?.length).toBeGreaterThanOrEqual(2);
  expect(block).toMatch(/<ol[\s>][\s\S]*?<\/ol>/);
  expect(block).not.toMatch(/github\.com/);
});

test.each([
  ['fr', 'Construit en public'],
  ['en', 'Built in public'],
])('%s: OutbreakFlow is the part of the lab in progress, named in a heading of its own', (locale, eyebrow) => {
  const html = readPage(`${locale}/index.html`);
  const lab = html.slice(html.indexOf('id="labo"'), html.indexOf('id="contact"'));
  // One section: the lab's, with OutbreakFlow inside it
  expect(lab.match(/<section[\s>]/g)).toHaveLength(1);
  expect(html.slice(html.indexOf('id="architecture"') - 40, html.indexOf('id="architecture"'))).toContain('<article');
  expect(lab).toMatch(/<h3 id="build-title"[^>]*>OutbreakFlow<\/h3>/);
  expect(lab).toContain(eyebrow);
  expect(html).not.toMatch(/Expérimentations personnelles, pas des missions clients|Personal experiments, not client missions/);
});

test.each(['fr', 'en'])('%s: Kola Duo is a lab card that links to its page and to koladuo.app in a new tab', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const line = html.match(/<article[^>]*data-duo[\s\S]*?<\/article>/)?.[0] ?? '';
  expect(line).toMatch(/<h3[^>]*>Kola Duo<\/h3>/);
  expect(html.indexOf('data-duo')).toBeGreaterThan(html.indexOf('id="labo"'));
  expect(html.indexOf('data-duo')).toBeLessThan(html.indexOf('id="architecture"'));
  expect(line).toContain(`href="/${locale}/projects/duo"`);
  expect(line).toMatch(/<a [^>]*href="https:\/\/koladuo\.app"[^>]*target="_blank"[^>]*rel="noopener"/);
  expect(line).toMatch(/<a [^>]*href="https:\/\/apps\.apple\.com\/app\/id6823402560"[^>]*target="_blank"[^>]*rel="noopener"/);
  expect(line).not.toMatch(/bêta|beta|en revue|in review/i);
  expect(line).toContain(locale === 'fr' ? 's’ouvre dans un nouvel onglet' : 'opens in a new tab');
  expect(line).not.toMatch(/(?<!Kola )Duo/);
});

test.each(['fr', 'en'])('%s: the Kola Duo page carries the name, the App Store link and the site link', (locale) => {
  const html = readPage(`${locale}/projects/duo/index.html`);
  expect(html).toMatch(/<h1[^>]*>\s*Kola Duo/);
  expect(html).toMatch(/<title>Kola Duo - /);
  expect(html).toContain('href="https://apps.apple.com/app/id6823402560"');
  expect(html).not.toMatch(/TestFlight|Bêta ouverte|Open beta/);
  expect(html).toContain('href="https://koladuo.app"');
  expect(html).not.toMatch(/Le nom est provisoire|The name is provisional/);
  expect(html).not.toMatch(/(?<!Kola )Duo/);
});

// Task 6d: the copy decisions D1 to D10

test.each([
  ['fr', 'Réserver un appel de 30 min', 'Réserver un appel'],
  ['en', 'Book a 30-min call', 'Book a call'],
])('%s: one booking label, one destination, on every booking button', (locale, label, short) => {
  const html = readPage(`${locale}/index.html`);
  const links = [...html.matchAll(/<a [^>]*href="(https:\/\/cal\.com\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    text: m[2].replace(/<[^>]+>/g, '').replace(/→/g, '').replace(/\s+/g, ' ').trim(),
  }));
  // Desktop bar, mobile menu, hero, main offer, contact
  expect(links).toHaveLength(5);
  expect([...new Set(links.map((link) => link.href))]).toEqual([BOOKING_URL]);
  // The short label is allowed in the desktop bar only
  expect(links.map((link) => link.text)).toEqual([short, label, label, label, label]);
});

test.each([
  ['fr', 'L’offre 21 jours', 'Travailler ensemble'],
  ['en', 'The 21-day offer', 'Work together'],
])('%s: the nav tells the offer page from the offers section', (locale, page, section) => {
  const html = readPage(`${locale}/index.html`);
  const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
  expect(nav).toMatch(new RegExp(`<a href="${OFFER_PATHS[locale]}"(?![^>]*hreflang)[^>]*>\\s*${page}\\s*</a>`));
  expect(nav).toMatch(new RegExp(`<a href="#offres"[^>]*>${section}</a>`));
  expect(html).toMatch(new RegExp(`<h2 id="offers-title"[^>]*>${section}</h2>`));
});

test.each(['fr', 'en'])('%s: no section number in the eyebrows', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const eyebrows = [...main.matchAll(/<p class="label (?:eyebrow|status)"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  expect(eyebrows.length).toBeGreaterThanOrEqual(5);
  for (const eyebrow of eyebrows) expect(eyebrow).not.toMatch(/N°|No\.\s*\d/);
  expect(main).not.toMatch(/N°\s*0\d|No\.\s*0\d/);
});

test.each([
  ['fr', /sur devis/gi, 'Offre phare', 'Nouveau'],
  ['en', /quoted on request/gi, 'Flagship offer', 'New —'],
])('%s: "on request" is said on the three quoted offers only, and the flagship badge is not "new"', (locale, quote, badge, gone) => {
  const html = readPage(`${locale}/index.html`);
  const offers = html.slice(html.indexOf('id="offres"'), html.indexOf('id="labo"'));
  expect(offers.match(quote)).toHaveLength(3);
  expect(offers).toContain(badge);
  expect(offers).not.toContain(gone);
});

test.each([
  ['fr', '5 projets livrés'],
  ['en', '5 projects delivered'],
])('%s: the Orange Sénégal poster reads "%s"', (locale, caption) => {
  const html = readPage(`${locale}/index.html`);
  expect(html.includes(`>${caption}</p>`)).toBe(true);
  expect(/de juillet 2019 à novembre 2022|July 2019 to November 2022/.test(html)).toBe(false);
});

test.each([
  ['fr', 'Voir le schéma d&#39;architecture'],
  ['en', 'See the architecture diagram'],
])('%s: the narrow diagram is folded in a <details>, the flows stay outside it', (locale, summary) => {
  const html = readPage(`${locale}/index.html`);
  const fold = html.match(/<details class="of-fold"[\s\S]*?<\/details>/)?.[0] ?? '';
  expect(fold).toContain(summary);
  expect(fold).not.toMatch(/<details[^>]* open/);
  expect(fold.match(/<svg[\s>]/g)).toHaveLength(1);
  expect(fold).toContain('of-portrait');
  expect(fold).not.toMatch(/<ol[\s>]/);
  const after = html.slice(html.indexOf('</details>', html.indexOf('of-fold')));
  expect(after).toMatch(/^<\/details>\s*<figcaption[\s\S]*?<ol[\s>]/);
  // The description of the drawing is its description, not its name
  expect(html).toMatch(/aria-labelledby="of-portrait-title" aria-describedby="of-desc"/);
});

test.each([
  ['fr', /Montre que|Montre comment|Doit montrer/g],
  ['en', /Shows I|Shows how|Shows that|Meant to show/g],
])('%s: every lab entry opens on what it shows a client', (locale, pattern) => {
  const html = readPage(`${locale}/index.html`);
  const lab = html.slice(html.indexOf('id="labo"'), html.indexOf('id="contact"'));
  expect(lab.match(/<p class="proof"/g)).toHaveLength(5);
  expect(lab.match(pattern)).toHaveLength(5);
});

test.each([
  ['fr', /1 semaine de cadrage \+ 2 semaines de développement/g, /deux semaines pour construire/g, /développ\w+ en 2 semaines|je développe en deux|Semaines 2 et 3/g],
  ['en', /1 week of scoping \+ 2 weeks of development/g, /two weeks to build/g, /[Bb]uilt in 2 weeks|I build in two|Weeks 2 and 3/g],
])('%s: the "1 week + 2 weeks" promise is stated twice, in the hero and in the 21 days', (locale, kicker, days, other) => {
  const html = readPage(`${locale}/index.html`);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  expect(main.match(kicker)).toHaveLength(1);
  expect(main.match(days)).toHaveLength(1);
  expect(main.indexOf(main.match(days)![0])).toBeGreaterThan(main.indexOf('id="jours"'));
  expect(main.indexOf(main.match(days)![0])).toBeLessThan(main.indexOf('id="realisations"'));
  // "développé en 2 semaines" stays once, in the intro of the 21 days, as its explanation
  expect((main.match(other) ?? []).length).toBeLessThanOrEqual(1);
});

test.each(['fr', 'en'])('%s: the six phases are the legend of the calendar', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const phases = html.match(/<ol class="phases"[\s\S]*?<\/ol>/)?.[0] ?? '';
  const swatches = [...phases.matchAll(/<i class="sw p(\d)"[^>]*aria-hidden="true"/g)].map((m) => m[1]);
  expect(swatches).toEqual(['1', '3', '2', '4', '5', '6']);
});

test.each(['fr', 'en'])('%s: a figure that counts up is hidden from screen readers, which get the final value', (locale) => {
  const html = readPage(`${locale}/index.html`);
  const work = html.slice(html.indexOf('id="realisations"'), html.indexOf('id="offres"'));
  const counters = work.match(/<span[^>]*data-count="\d+"[^>]*>/g) ?? [];
  expect(counters).toHaveLength(5);
  for (const counter of counters) expect(counter).toContain('aria-hidden="true"');
  expect(/<span class="sr-only"[^>]*>13 [^<]+<\/span>/.test(work)).toBe(true);
});

test.each(['fr/index.html', 'en/index.html', 'fr/offre/index.html', 'en/offer/index.html', '404.html', 'fr/projects/orange/index.html'])(
  '%s: every link to a section of the home page finds its section',
  (page) => {
    const html = readPage(page);
    const targets = [...html.matchAll(/href="(\/(fr|en))?#([a-z][\w-]*)"/g)];
    for (const [, , locale, id] of targets) {
      const home = locale ? readPage(`${locale}/index.html`) : html;
      expect(home, `#${id}`).toContain(`id="${id}"`);
    }
    expect(html).not.toContain('#projects');
  },
);
