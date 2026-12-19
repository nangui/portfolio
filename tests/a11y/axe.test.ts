import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { AxeBuilder } from '@axe-core/playwright';
import type { Browser } from 'playwright';
import { launch, open } from './browser';
import { FIGURE_PAGE, PAGES, VIEWPORTS } from './pages';

// best-practice is in on purpose: it is the tag that catches a second <main> or a skipped heading
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

describe('axe: zero violations', () => {
  for (const path of [...PAGES, FIGURE_PAGE])
    for (const viewport of VIEWPORTS)
      test(`${path} at ${viewport.width}`, async () => {
        const { ctx, page } = await open(browser, path, viewport);
        try {
          // The questions are closed when the page opens: they are checked open as well
          await page.evaluate(() => document.querySelectorAll('details').forEach((item) => (item.open = true)));
          const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
          expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
        } finally {
          await ctx.close();
        }
      });
});
