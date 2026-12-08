import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser, Page } from 'playwright';
import { launch, open } from './browser';

// A link to a section, or a reload half-way down, must end where the browser sends it: under
// the bar, and still there once the smooth scroll has started on the visitor's first input.

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

const DEVICES = [
  { name: 'desktop', width: 1440, height: 900, touch: false },
  { name: 'phone', width: 390, height: 844, touch: true },
] as const;

const state = (page: Page, id: string) =>
  page.evaluate((target) => {
    const bar = document.querySelector('.site-nav')!.getBoundingClientRect();
    const top = document.getElementById(target)!.getBoundingClientRect().top;
    return {
      barTop: Math.round(bar.top),
      barBottom: Math.round(bar.bottom),
      top: Math.round(top),
      atEnd: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1,
      scrollY: Math.round(scrollY),
    };
  }, id);

/** The page scrolls smoothly to an anchor (scroll-behavior): wait until it has arrived */
async function scrollRest(page: Page): Promise<void> {
  let last = -1;
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(250);
    const y = await page.evaluate(() => Math.round(scrollY));
    if (y === last) return;
    last = y;
  }
}

/** The first real input of a visit: it is what loads the smooth scroll */
async function firstInput(page: Page, touch: boolean): Promise<void> {
  if (touch) await page.touchscreen.tap(200, 500);
  else await page.mouse.move(700, 500);
  await page.keyboard.press('Shift');
  await page.waitForTimeout(1500);
}

describe.each(DEVICES)('$name', (device) => {
  test.each(['contact', 'realisations'])('/fr#%s lands on the section, under the bar', async (id) => {
    const { ctx, page } = await open(browser, `/fr#${id}`, device);
    try {
      await scrollRest(page);
      const landed = await state(page, id);
      expect(landed.barTop).toBe(0);
      // Under the bar, and not far under it, unless the page ends first
      expect(landed.top).toBeGreaterThanOrEqual(landed.barBottom);
      if (!landed.atEnd) expect(landed.top).toBeLessThanOrEqual(landed.barBottom + 40);
      await firstInput(page, device.touch);
      const after = await state(page, id);
      expect(Math.abs(after.top - landed.top)).toBeLessThanOrEqual(2);
    } finally {
      await ctx.close();
    }
  });

  test('a link followed inside the page, smooth scroll running, stops under the bar', async () => {
    const { ctx, page } = await open(browser, '/fr', device);
    try {
      await firstInput(page, device.touch);
      await page.locator('.hero a[href$="#realisations"]').first().click();
      await scrollRest(page);
      const landed = await state(page, 'realisations');
      expect(landed.top).toBeGreaterThanOrEqual(landed.barBottom);
      expect(landed.top).toBeLessThanOrEqual(landed.barBottom + 40);
    } finally {
      await ctx.close();
    }
  });

  test('a reload half-way down the page stays where it was', async () => {
    const { ctx, page } = await open(browser, '/fr', device);
    try {
      await page.waitForTimeout(800);
      const id = 'realisations';
      await page.evaluate((target) => {
        const top = document.getElementById(target)!.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + 400, behavior: 'instant' });
      }, id);
      await scrollRest(page);
      const before = await state(page, id);
      await page.reload({ waitUntil: 'load' });
      await scrollRest(page);
      const restored = await state(page, id);
      expect(Math.abs(restored.top - before.top)).toBeLessThanOrEqual(4);
      await firstInput(page, device.touch);
      const after = await state(page, id);
      expect(Math.abs(after.top - restored.top)).toBeLessThanOrEqual(2);
      expect(after.barTop).toBe(0);
    } finally {
      await ctx.close();
    }
  });
});
