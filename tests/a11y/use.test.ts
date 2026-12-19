import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open } from './browser';
import { PAGES } from './pages';

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

// WCAG 1.4.10: at 320 CSS pixels a page is read without scrolling sideways
describe('reflow', () => {
  for (const path of PAGES)
    test(`${path} fits a 320 px window`, async () => {
      const { ctx, page } = await open(browser, path, { width: 320, height: 640 });
      try {
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      } finally {
        await ctx.close();
      }
    });
});

describe('keyboard', () => {
  for (const path of PAGES.filter((page) => page !== '/404.html'))
    test(`${path}: the first Tab reaches a skip link that lands on the content`, async () => {
      const { ctx, page } = await open(browser, path, { width: 1440, height: 900 });
      try {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => document.activeElement?.className)).toBe('skip');
        await page.keyboard.press('Enter');
        expect(await page.evaluate(() => location.hash)).toBe('#main');
      } finally {
        await ctx.close();
      }
    });

  test('a technology is chosen with the keyboard, and its page is one Tab away', async () => {
    const { ctx, page } = await open(browser, '/', { width: 1440, height: 900 });
    try {
      await page.locator('[data-tech]', { hasText: 'Node.js' }).focus();
      await page.keyboard.press('Enter');
      expect(await page.locator('[data-tech][aria-pressed="true"]').innerText()).toMatch(/node\.js/i);
      expect(await page.locator('[data-used-link]').getAttribute('href')).toBe('/stack/nodejs');
      expect(await page.locator('[data-used-list] li').count()).toBeGreaterThan(0);
    } finally {
      await ctx.close();
    }
  });

  test('the preview beside a project opens on focus and closes with Escape', async () => {
    const { ctx, page } = await open(browser, '/', { width: 1440, height: 900 });
    try {
      // Reached with the keyboard, so that the focus is a visible one
      await page.locator('.see').focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const peek = page.locator('[data-preview]');
      await expect.poll(() => peek.evaluate((node) => node.classList.contains('on'))).toBe(true);
      await page.keyboard.press('Escape');
      expect(await peek.evaluate((node) => node.classList.contains('on'))).toBe(false);
    } finally {
      await ctx.close();
    }
  });
});

describe('motion', () => {
  test('the deck does not lean when reduced motion is asked for', async () => {
    const { ctx, page } = await open(browser, '/', { width: 1440, height: 900, motion: 'reduce' });
    try {
      await page.mouse.move(300, 300);
      await page.mouse.move(900, 500);
      expect(await page.locator('[data-deck]').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--ry'))).toBe('');
    } finally {
      await ctx.close();
    }
  });

  test('a press on the deck brings the next product forward, and says which', async () => {
    const { ctx, page } = await open(browser, '/', { width: 1440, height: 900 });
    try {
      const caption = page.locator('[data-deck-caption]');
      const before = await caption.innerText();
      await page.locator('[data-deck]').click();
      expect(await caption.innerText()).not.toBe(before);
    } finally {
      await ctx.close();
    }
  });
});
