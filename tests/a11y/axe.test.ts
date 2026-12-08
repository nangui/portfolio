import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { AxeBuilder } from '@axe-core/playwright';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { FIGURE_PAGE, MOTIONS, PAGES, VIEWPORTS } from './pages';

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

// The site has one theme, and so does the figure: a system set to dark changes nothing.
describe('one colour scheme', () => {
  test(`${FIGURE_PAGE} keeps its light palette when the system asks for dark`, async () => {
    const paint = (scheme: 'light' | 'dark') =>
      open(browser, FIGURE_PAGE, { ...VIEWPORTS[0], scheme }).then(async ({ ctx, page }) => {
        try {
          return await page.evaluate(() => {
            const body = getComputedStyle(document.body);
            const label = getComputedStyle(document.querySelector('.iso-key')!);
            return {
              dark: matchMedia('(prefers-color-scheme: dark)').matches,
              scheme: getComputedStyle(document.documentElement).colorScheme,
              page: body.backgroundColor,
              text: body.color,
              label: label.color,
            };
          });
        } finally {
          await ctx.close();
        }
      });
    const light = await paint('light');
    const dark = await paint('dark');
    // The emulation is on, and nothing follows it
    expect(dark.dark).toBe(true);
    expect({ ...dark, dark: false }).toEqual(light);
    expect(dark).toMatchObject({ scheme: 'light', page: 'rgb(242, 242, 239)', label: 'rgb(107, 107, 112)' });
  });
});
