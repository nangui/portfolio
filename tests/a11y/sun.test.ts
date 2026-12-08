import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser, Page } from 'playwright';
import { launch, open } from './browser';
import { HOME_PAGES } from './pages';

// The travelling sun is ochre, drawn under the text. Sand, cream and brick text cannot be read
// on ochre: along its whole journey the sun must never be under such text. And its rules must
// not reach the other discs of the page.

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

/** Text on screen over the sun (disc, and halo while it shows) that fails AA against ochre */
const failingTextOverSun = (page: Page) =>
  page.evaluate(() => {
    const lum = (colour: string) => {
      const [r, g, b] = colour.match(/[\d.]+/g)!.map((v) => {
        const s = Number(v) / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ochre = lum(getComputedStyle(document.querySelector('.sun-travel-disc')!).backgroundColor);
    const ratio = (colour: string) => (Math.max(lum(colour), ochre) + 0.05) / (Math.min(lum(colour), ochre) + 0.05);
    const disc = document.querySelector('.sun-travel-disc')!.getBoundingClientRect();
    const haloOn = parseFloat(getComputedStyle(document.querySelector('.sun-travel-halo')!).opacity) > 0.05;
    const cx = disc.left + disc.width / 2;
    const cy = disc.top + disc.height / 2;
    // The outer tenth of the halo is under 5% ochre: it counts up to 72% of a diameter
    const reach = haloOn ? disc.width * 0.72 : disc.width / 2;
    const clear = (colour: string) => /\b0\)$|transparent/.test(colour);
    const hits: string[] = [];
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const el = node.parentElement!;
      // The hero numeral is where the sun rests by design; hidden text is not on screen
      if (!text || el.closest('[aria-hidden="true"], .sr-only, svg, .numeral')) continue;
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      if (el.getBoundingClientRect().width <= 1 && style.clipPath !== 'none') continue;
      // A ground of its own, above the sun, hides the sun
      let covered = false;
      for (let up: HTMLElement | null = el; up && up.tagName !== 'MAIN'; up = up.parentElement) {
        const s = getComputedStyle(up);
        const solid = !clear(s.backgroundColor) || s.backgroundImage !== 'none';
        if (solid && (up === el || (s.position !== 'static' && Number(s.zIndex) >= 2))) {
          covered = true;
          break;
        }
      }
      if (covered) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) {
        if (box.width < 2 || box.bottom < 0 || box.top > innerHeight) continue;
        const nx = Math.max(box.left, Math.min(cx, box.right));
        const ny = Math.max(box.top, Math.min(cy, box.bottom));
        if (Math.hypot(nx - cx, ny - cy) >= reach) continue;
        const px = parseFloat(style.fontSize);
        const need = px >= 24 || (Number(style.fontWeight) >= 700 && px >= 18.66) ? 3 : 4.5;
        const contrast = ratio(style.color);
        if (contrast < need) hits.push(`"${text.slice(0, 28)}" ${contrast.toFixed(2)}:1 at scroll ${Math.round(scrollY)}`);
      }
    }
    return { hits, docked: document.documentElement.dataset.sun === 'docked' };
  });

describe.each([1024, 1280, 1440, 1920])('the sun at %i', (width) => {
  test('never sits under text that cannot be read on ochre, from the hero to day 21', async () => {
    const { ctx, page } = await open(browser, '/fr', { width, height: width >= 1440 ? 900 : 768 });
    try {
      await page.waitForFunction(() => document.documentElement.classList.contains('sun-live'));
      await page.waitForTimeout(500);
      const end = await page.evaluate(() => {
        document.documentElement.style.scrollBehavior = 'auto';
        return document.querySelector('[data-sun-dock]')!.getBoundingClientRect().top + scrollY;
      });
      const found = new Set<string>();
      let docked = false;
      for (let y = 0; y <= end && !docked; y += 12) {
        await page.evaluate((to) => scrollTo(0, to), y);
        await page.waitForTimeout(35);
        const step = await failingTextOverSun(page);
        step.hits.forEach((hit) => found.add(hit.replace(/ at scroll.*/, '')));
        docked = step.docked && y > 0;
      }
      expect(docked, 'the sun never reached day 21').toBe(true);
      expect([...found]).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
});

describe.each(HOME_PAGES)('%s', (path) => {
  test.each(['no-preference', 'reduce'] as const)('the contact section keeps its own disc (%s)', async (motion) => {
    const { ctx, page } = await open(browser, path, { width: 1440, height: 900, motion });
    try {
      await page.waitForTimeout(1500);
      const disc = await page.evaluate(() => {
        const el = document.querySelector('#contact .sun')!;
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return { width: Math.round(box.width), height: Math.round(box.height), visibility: style.visibility, display: style.display };
      });
      expect(disc.visibility).toBe('visible');
      expect(disc.display).not.toBe('none');
      expect(disc.width).toBeGreaterThan(100);
      expect(disc.height).toBe(disc.width);
    } finally {
      await ctx.close();
    }
  });
});
