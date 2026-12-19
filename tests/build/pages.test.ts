import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { readPage } from './helpers';
import { projects } from '../../src/data/projects';
import { stack } from '../../src/data/stack';
import { legacyRedirects } from '../../src/data/redirects.mjs';

const ARTICLE = 'fr/blog/trajet-tap-react-native';
const GAME = ['kalabash', 'kalabash/support', 'kalabash/privacy'];
const PAGES = ['', 'offer', 'work', 'lab', ...GAME, ...projects.map((project) => `work/${project.slug}`), ...stack.map((tech) => `stack/${tech.slug}`), ARTICLE];
const html = (page: string) => readPage(join(page, 'index.html'));
const one = (source: string, pattern: RegExp) => source.match(pattern)?.[1] ?? '';

describe('every page', () => {
  test('is built', () => {
    for (const page of PAGES) expect(existsSync(join('.vercel/output/static', page, 'index.html')), page).toBe(true);
  });

  test('has exactly one h1', () => {
    for (const page of PAGES) expect(html(page).match(/<h1[\s>]/g)?.length, page).toBe(1);
  });

  test('has a title and a description of its own', () => {
    const titles = PAGES.map((page) => one(html(page), /<title>([^<]+)<\/title>/));
    const descriptions = PAGES.map((page) => one(html(page), /<meta name="description" content="([^"]+)"/));
    expect(new Set(titles).size).toBe(PAGES.length);
    expect(new Set(descriptions).size).toBe(PAGES.length);
    for (const title of titles) expect(title.length, title).toBeLessThanOrEqual(75);
  });

  test('names its own address as canonical, without a trailing slash', () => {
    for (const page of PAGES)
      expect(one(html(page), /<link rel="canonical" href="([^"]+)"/), page).toBe(`https://adonainangui.dev${page ? `/${page}` : ''}`);
  });

  test('is in English, except the articles', () => {
    for (const page of PAGES) expect(one(html(page), /<html lang="([a-z]+)"/), page).toBe(page === ARTICLE ? 'fr' : 'en');
  });

  test('links to no address of the former site', () => {
    for (const page of PAGES) {
      const links = [...html(page).matchAll(/href="(\/[^"#]*)/g)].map((match) => match[1]);
      for (const link of links) expect(legacyRedirects[link], `${page}: ${link}`).toBeUndefined();
    }
  });

  test('links only to pages that exist', () => {
    const known = new Set(PAGES.map((page) => `/${page}`));
    for (const page of PAGES) {
      const links = [...html(page).matchAll(/<a[^>]* href="(\/[^"#?]*)/g)].map((match) => match[1]).filter((link) => !/\.[a-z0-9]+$/.test(link));
      for (const link of links) {
        const exists = known.has(link) || existsSync(join('.vercel/output/static', link, 'index.html'));
        expect(exists, `${page}: ${link}`).toBe(true);
      }
    }
  });
});

describe('the game', () => {
  test('the privacy policy is in English, then in French, with a date and a contact', () => {
    const policy = html('kalabash/privacy');
    expect(policy).toContain('In short');
    expect(policy).toMatch(/<div class="prose" id="fr" lang="fr"/);
    expect(policy).toContain('En bref');
    expect(policy.match(/<time datetime="\d{4}-\d{2}-\d{2}"/g)?.length).toBe(2);
    expect(policy).toContain('mailto:');
  });

  test('the game, its support and its policy link to each other', () => {
    for (const page of GAME) for (const other of GAME.filter((item) => item !== page)) expect(html(page), `${page} to ${other}`).toContain(`href="/${other}"`);
  });

  // The file must carry the real publisher id: a placeholder would declare no seller at all
  test('no app-ads.txt is published without a publisher id', () => {
    const file = '.vercel/output/static/app-ads.txt';
    if (existsSync(file)) expect(readFileSync(file, 'utf8')).toMatch(/^google\.com, pub-(?!0{16})\d{16}, DIRECT, f08c47fec0942fa0$/m);
  });
});

describe('search engines', () => {
  test('the home page says who he is', () => {
    const person = JSON.parse(one(html(''), /<script type="application\/ld\+json">(\{.*?"@type":"Person".*?\})<\/script>/));
    expect(person.jobTitle).toBe('Fullstack Developer and Product Engineer');
    expect(person.knowsAbout).toEqual(expect.arrayContaining(['Next.js', 'React Native', 'Node.js']));
    expect(JSON.stringify(person)).not.toMatch(/health|FHIR/i);
  });

  test('a technology page opens with the search it answers, and declares its questions', () => {
    for (const tech of stack) {
      const page = html(`stack/${tech.slug}`);
      expect(one(page, /<title>([^<]+)<\/title>/), tech.slug).toContain(`Freelance ${tech.name} developer`);
      expect(page, tech.slug).toContain('"@type":"FAQPage"');
    }
  });

  test('the sitemap lists every page, and nothing else', () => {
    const listed = [...readPage('sitemap.xml').matchAll(/<loc>https:\/\/adonainangui\.dev\/?([^<]*)<\/loc>/g)].map((match) => match[1]);
    const articles = listed.filter((path) => path.startsWith('fr/blog/'));
    expect(listed.filter((path) => !path.startsWith('fr/blog/')).sort()).toEqual(PAGES.filter((page) => page !== ARTICLE).sort());
    expect(articles).toContain(ARTICLE);
  });

  test('each page names a share image that exists', () => {
    for (const page of PAGES) {
      const image = one(html(page), /<meta property="og:image" content="https:\/\/adonainangui\.dev([^"]+)"/);
      expect(existsSync(join('.vercel/output/static', image)), `${page}: ${image}`).toBe(true);
    }
  });

  test('the 404 page stays out of search results', () => {
    expect(readPage('404.html')).toContain('noindex');
  });

  test('llms.txt lists the offer, the technologies and the work', () => {
    const text = readPage('llms.txt');
    for (const tech of stack) expect(text).toContain(`/stack/${tech.slug}`);
    for (const project of projects) expect(text).toContain(`/work/${project.slug}`);
  });
});

describe('addresses of the former site', () => {
  const routes: Array<{ src?: string; status?: number; headers?: { Location?: string } }> = JSON.parse(
    readFileSync('.vercel/output/config.json', 'utf8')
  ).routes;

  test('each is a permanent redirect to its new page', () => {
    for (const [from, to] of Object.entries(legacyRedirects)) {
      const route = routes.find((candidate) => candidate.src && new RegExp(candidate.src).test(from) && candidate.headers?.Location);
      expect(route?.headers?.Location, from).toBe(to);
      expect([301, 308], from).toContain(route?.status);
    }
  });
});

describe('what must not appear', () => {
  test('no page mentions the project that is not cleared', () => {
    for (const page of PAGES) expect(html(page), page).not.toMatch(/\bMTP\b/);
  });
});
