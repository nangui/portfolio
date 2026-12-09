import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { HOME_PAGES, OFFER_PAGES, POSTER_PAGES } from './pages';

// What axe cannot see: where focus goes, what user text spacing cuts off, what never stops moving.

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

/** WCAG 1.4.12: the spacing a reader may impose, which the page must survive */
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-bottom: 2em !important; }`;

describe.each(POSTER_PAGES)('%s', (path) => {
  test.each([DESKTOP, PHONE])('the skip link shows on the first Tab, above the bar, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      await page.keyboard.press('Tab');
      // The link slides in (0.16s)
      await page.waitForTimeout(400);
      const result = await page.evaluate(() => {
        const link = document.activeElement as HTMLElement;
        const box = link.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { isSkip: link.matches('.skip-link'), href: link.getAttribute('href'), onTop: top === link, inView: box.top >= 0 && box.left >= 0 };
      });
      expect(result).toEqual({ isSkip: true, href: '#main-content', onTop: true, inView: true });
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test('the open menu keeps focus inside it, and Escape gives it back to the button', async () => {
    const { ctx, page } = await open(browser, path, PHONE);
    try {
      const summary = page.locator('.site-nav summary');
      await summary.focus();
      await page.keyboard.press('Enter');
      expect(await page.evaluate(() => document.querySelector<HTMLDetailsElement>('.site-nav details')!.open)).toBe(true);
      for (let i = 0; i < 15; i++) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() => !!document.activeElement?.closest('.site-nav details'));
        expect(inside, `Tab ${i + 1} left the menu`).toBe(true);
      }
      // Escape from the page as well: move focus nowhere in particular first
      await page.keyboard.press('Escape');
      // `toggle` is dispatched after the menu closes: the page comes back with it
      await page.waitForFunction(() => !document.querySelector('main')?.inert);
      const after = await page.evaluate(() => ({
        open: document.querySelector<HTMLDetailsElement>('.site-nav details')!.open,
        onSummary: document.activeElement?.tagName === 'SUMMARY',
        inert: !!document.querySelector('main')?.inert,
      }));
      expect(after).toEqual({ open: false, onSummary: true, inert: false });
    } finally {
      await ctx.close();
    }
  });

  test.each([DESKTOP, PHONE])('user text spacing cuts no text off, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, path, { ...viewport, motion: 'reduce' });
    try {
      await page.addStyleTag({ content: TEXT_SPACING });
      await scrollThrough(page);
      const cut = await page.evaluate(() => {
        const out: string[] = [];
        const clips = (el: Element) => /hidden|clip/.test(getComputedStyle(el).overflow);
        const shown = (el: Element) => {
          const s = getComputedStyle(el);
          const b = el.getBoundingClientRect();
          // 1px boxes are text kept for screen readers only
          return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 1 && b.height > 1;
        };
        const texts = document.querySelectorAll('main :is(p, li, h2, h3, h4, a, dt, dd, figcaption, .l, .d, summary, span.t)');
        for (const el of texts) {
          if (!shown(el) || el.closest('.sr-only, [aria-hidden="true"], svg')) continue;
          if (!el.textContent?.trim()) continue;
          const box = el.getBoundingClientRect();
          // Cut by itself
          if (clips(el) && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
            out.push(`${el.tagName}.${el.className}: clips its own text`);
            continue;
          }
          // Cut by a card or cell around it
          for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
            if (!clips(up)) continue;
            const frame = up.getBoundingClientRect();
            if (box.right > frame.right + 1 || box.bottom > frame.bottom + 1 || box.left < frame.left - 1) {
              out.push(`${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 24)}" is cut by ${up.tagName}.${up.className}`);
            }
            break;
          }
          // Out of the window sideways
          if (box.right > innerWidth + 1) out.push(`${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 24)}" leaves the window`);
        }
        return out;
      });
      expect(cut).toEqual([]);
      if (viewport.width >= 1000) {
        const labels = await page.evaluate(() =>
          [...document.querySelectorAll('[data-calendar] .day .l')].filter((l) => {
            const b = l.getBoundingClientRect();
            const cell = l.closest('.day')!.getBoundingClientRect();
            return b.height > 0 && b.bottom <= cell.bottom + 1 && b.right <= cell.right + 1;
          }).length,
        );
        expect(labels).toBe(21);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test('nothing keeps moving by itself: the bands rest when the page does, the halo after ten seconds', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      // A real input, so the motion layer loads as it does for a visitor
      await page.mouse.move(400, 400);
      await page.mouse.wheel(0, 300);
      const sample = () =>
        page.evaluate(() => ({
          bands: [...document.querySelectorAll<HTMLElement>('.band')].map((b) => getComputedStyle(b).getPropertyValue('--band-shift')).join(','),
          running: document
            .getAnimations()
            .filter((a) => a.playState === 'running')
            .map((a) => (a as CSSAnimation).animationName ?? 'other'),
          // The offer page has no travelling sun, so no button
          pause: document.querySelector<HTMLElement>('[data-sun-pause]')?.hidden === false,
        }));
      await page.waitForTimeout(6000);
      const at6 = await sample();
      await page.waitForTimeout(2000);
      const at8 = await sample();
      expect(at8.bands).toBe(at6.bands);
      // Past five seconds the one thing still moving is the halo of the sun, which breathes for
      // ten: it has its pause button for as long as it does (WCAG 2.2.2, tests/a11y/sunPause.test.ts)
      expect(at8.running.filter((name) => name !== 'sun-breathe')).toEqual([]);
      if (at8.running.length > 0) expect(at8.pause).toBe(true);
      await page.waitForTimeout(4500);
      const at12 = await sample();
      expect(at12.bands).toBe(at6.bands);
      expect(at12.running).toEqual([]);
      expect(at12.pause).toBe(false);
    } finally {
      await ctx.close();
    }
  });
});

describe.each(HOME_PAGES)('%s: the first screen', (path) => {
  test('the booking button is whole above the fold of a small phone, 390 x 664', async () => {
    const viewport = { width: 390, height: 664, touch: true };
    const { ctx, page } = await open(browser, path, viewport);
    try {
      const button = page.locator('.hero .btn--primary');
      expect(await button.count()).toBe(1);
      expect(await button.getAttribute('href')).toMatch(/^https:\/\/cal\.com\/|^mailto:/);
      const box = await button.boundingBox();
      expect(box!.y).toBeGreaterThan(0);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
    } finally {
      await ctx.close();
    }
  });

  test('user text spacing at 320 px breaks the project name of the lab rather than cut it', async () => {
    const { ctx, page } = await open(browser, path, { width: 320, height: 640, motion: 'reduce' });
    try {
      const title = page.locator('.title-block h3');
      const lines = () => title.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
      // One line as designed
      expect(await lines()).toBe(1);
      await page.addStyleTag({ content: TEXT_SPACING });
      const box = await title.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return { right: range.getBoundingClientRect().right, width: innerWidth };
      });
      expect(box.right).toBeLessThanOrEqual(box.width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await ctx.close();
    }
  });
});

describe.each(OFFER_PAGES)('%s: the questions', (OFFER_PAGE) => {
  test.each([DESKTOP, PHONE])('open and close with the keyboard, with a visible focus, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, OFFER_PAGE, viewport);
    try {
      const first = page.locator('#questions details').first();
      const summary = first.locator('summary');
      // Reached with Tab, from the link before it
      await page.locator('#realisations a').last().focus();
      await page.keyboard.press('Tab');
      // The page scrolls smoothly to what takes the focus: measured once it has arrived
      await page.waitForFunction(
        () => {
          const w = window as unknown as { lastY?: number };
          const still = w.lastY === scrollY;
          w.lastY = scrollY;
          return still;
        },
        undefined,
        { polling: 250 },
      );
      const focus = await summary.evaluate((el) => {
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        const bar = document.querySelector('.site-nav')!.getBoundingClientRect();
        return {
          focused: document.activeElement === el && el.matches(':focus-visible'),
          outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
          // WCAG 2.4.11: not under the sticky bar; 2.5.8: a target of 24px at least (44 here)
          clear: box.top >= bar.bottom && box.bottom <= innerHeight,
          tall: box.height >= 44,
        };
      });
      expect(focus).toEqual({ focused: true, outline: true, clear: true, tall: true });
      await page.keyboard.press('Enter');
      expect(await first.evaluate((el: HTMLDetailsElement) => el.open)).toBe(true);
      expect(await first.locator('p').isVisible()).toBe(true);
      await page.keyboard.press('Space');
      expect(await first.evaluate((el: HTMLDetailsElement) => el.open)).toBe(false);
      // Every question is a tab stop, in order
      const count = await page.locator('#questions summary').count();
      for (let i = 1; i < count; i++) {
        await page.keyboard.press('Tab');
        expect(await page.evaluate(() => [...document.querySelectorAll('#questions summary')].indexOf(document.activeElement!))).toBe(i);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test.each([DESKTOP, { width: 390, height: 664 }])('the booking button is in the first screen, at $width x $height', async (viewport) => {
    const { ctx, page } = await open(browser, OFFER_PAGE, viewport);
    try {
      const box = await page.locator('main .btn--primary').first().boundingBox();
      expect(box!.y).toBeGreaterThan(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
    } finally {
      await ctx.close();
    }
  });
});
