import { expect, test } from 'vitest';
import { readPage } from './helpers';

// The offer page, « MVP SaaS en 21 jours »: /fr/offre only (/en/offre redirects to it).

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
  const links = [...main.matchAll(/<a [^>]*class="btn[^"]*"[^>]*href="(mailto:[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    label: text(m[2]).replace('→', '').trim(),
  }));
  expect(links.map((link) => link.label)).toEqual(['Réserver un appel de 30 min', 'Réserver un appel de 30 min']);
  expect(new Set(links.map((link) => link.href)).size).toBe(1);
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

test('« Projet au forfait » is gone, and no price is printed', () => {
  expect(html).not.toMatch(/Projet au forfait/i);
  expect(html).not.toMatch(/projet au forfait/i);
  expect(text(main)).not.toMatch(/€|\$|F\s?CFA|XOF|\bEUR\b|\bUSD\b/);
  // « Sur devis » is said once
  expect(text(main).match(/sur devis/gi)).toHaveLength(1);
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
  const block = main.slice(main.indexOf('id="livrables"'), main.indexOf('id="limites"'));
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

test('French only: no alternate language, and the page is indexed', () => {
  expect(html).not.toMatch(/rel="alternate" hreflang/);
  expect(html).toMatch(/<html lang="fr"/);
  expect(html).toContain('<link rel="canonical" href="https://adonainangui.dev/fr/offre"');
});
