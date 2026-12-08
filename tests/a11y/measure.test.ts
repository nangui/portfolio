import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { ARTICLE_PAGES, OFFER_PAGE } from './pages';

// The reading measure: running text is set at about 65 characters a line (poster.css, --measure).
// Material Design asks for 40 to 60, WCAG 1.4.8 for no more than 80: past 75, the test fails.

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

const DESKTOP = { width: 1440, height: 900 };
const MOST = 75;
const PAGES = [ARTICLE_PAGES[0], '/fr/projects/orange', '/fr/projects/institut-pasteur-dakar', OFFER_PAGE, '/fr', '/en'];

describe.each(PAGES)('%s', (path) => {
  test(`paragraphs of running text average at most ${MOST} characters a line, at 1440`, async () => {
    const { ctx, page } = await open(browser, path, { ...DESKTOP, motion: 'reduce' });
    try {
      await scrollThrough(page);
      const found = await page.evaluate(() => {
        const rows: { text: string; perLine: number }[] = [];
        const range = document.createRange();
        for (const el of document.querySelectorAll('main :is(p, li, blockquote, dd)')) {
          if (el.closest('pre, svg, figure, .sr-only, [aria-hidden="true"]')) continue;
          // A list item or a quote that holds paragraphs: the paragraphs are measured
          if (el.querySelector('p, ul, ol')) continue;
          const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
          if (text.length <= 200) continue;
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
      });
      // A page with no long paragraph would pass without having measured anything
      expect(found.length).toBeGreaterThan(0);
      expect(found.filter((row) => row.perLine > MOST)).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
});
