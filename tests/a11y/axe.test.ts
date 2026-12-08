import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { AxeBuilder } from '@axe-core/playwright';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { MOTIONS, PAGES, VIEWPORTS } from './pages';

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
  for (const path of PAGES)
    for (const viewport of VIEWPORTS)
      for (const motion of MOTIONS)
        test(`${path} at ${viewport.width} (${motion})`, async () => {
          const { ctx, page } = await open(browser, path, { ...viewport, motion });
          try {
            await scrollThrough(page);
            const { violations, incomplete } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
            // What axe could not decide (text over a gradient or a pseudo-element) is shown, not failed
            const undecided = incomplete.map((rule) => `${rule.id} x${rule.nodes.length}`).join(', ');
            if (undecided) console.info(`axe incomplete, ${path} ${viewport.width} ${motion}: ${undecided}`);
            expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
          } finally {
            await ctx.close();
          }
        });
});
