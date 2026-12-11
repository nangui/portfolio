import { globSync } from 'node:fs';
import { basename } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { HOME_PAGES, OFFER_PAGES } from './pages';

// The reading measure: running text is set at about 65 characters a line (poster.css, --measure).
// Material Design asks for 40 to 60, WCAG 1.4.8 for no more than 80: past 75, the test fails.

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

const WIDTHS = [1280, 1440, 1920];
const MOST = 75;
/** Shorter than this, a text is a line or a line and a half: a label, not running text */
const LONG = 120;

// Every case study, in both languages, and every article: <slug>.<locale>.md and <slug>.md
const PROJECTS = globSync('src/content/projects/*.md').map((file) => {
  const [slug, locale] = basename(file, '.md').split('.');
  return `/${locale}/projects/${slug}`;
});
const ARTICLES = globSync('src/content/blog/*.md').map((file) => {
  const [slug, locale = 'fr'] = basename(file, '.md').split('.');
  return `/${locale}/blog/${slug}`;
});
const PAGES = [...PROJECTS, ...ARTICLES, ...OFFER_PAGES, ...HOME_PAGES].sort();

test('every case study and every article is on the list', () => {
  expect(PROJECTS.length).toBeGreaterThanOrEqual(12);
  expect(ARTICLES.length).toBeGreaterThanOrEqual(6);
});

describe.each(PAGES)('%s', (path) => {
  test(`texts of ${LONG} characters or more average at most ${MOST} characters a line, at ${WIDTHS.join(', ')}`, async () => {
    const { ctx, page } = await open(browser, path, { width: WIDTHS[0], height: 900, motion: 'reduce' });
    try {
      await scrollThrough(page);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(250);
        const found = await page.evaluate((long) => {
          const rows: { text: string; perLine: number }[] = [];
          const range = document.createRange();
          for (const el of document.querySelectorAll('main :is(p, li, blockquote, dd)')) {
            if (el.closest('pre, svg, figure, .sr-only, [aria-hidden="true"]')) continue;
            // A list item or a quote that holds paragraphs: the paragraphs are measured
            if (el.querySelector('p, ul, ol')) continue;
            const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
            if (text.length < long) continue;
            const box = el.getBoundingClientRect();
            if (box.width < 2 || box.height < 2) continue;
            // Characters on each line: every character is filed under the line it is drawn on
            const lines: { y: number; count: number }[] = [];
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
              for (let i = 0; i < node.data.length; i++) {
                range.setStart(node, i);
                range.setEnd(node, i + 1);
                const rect = range.getClientRects()[0];
                if (!rect || rect.width === 0) continue;
                const y = rect.top + rect.height / 2;
                const line = lines.find((l) => Math.abs(l.y - y) < 9);
                if (line) line.count++;
                else lines.push({ y, count: 1 });
              }
            }
            // The last line is as short as the text leaves it: it would bring the average down
            const full = lines.length > 1 ? lines.slice(0, -1) : lines;
            const perLine = full.reduce((sum, l) => sum + l.count, 0) / full.length;
            rows.push({ text: text.slice(0, 40), perLine: Math.round(perLine * 10) / 10 });
          }
          return rows;
        }, LONG);
        // A page with no long text would pass without having measured anything
        expect(found.length, `${path} at ${width}`).toBeGreaterThan(0);
        expect(found.filter((row) => row.perLine > MOST), `${path} at ${width}`).toEqual([]);
      }
    } finally {
      await ctx.close();
    }
  });
});
