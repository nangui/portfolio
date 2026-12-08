import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { HOME_PAGES } from './pages';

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

describe.each(HOME_PAGES)('%s', (path) => {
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

  test('nothing keeps moving by itself: the bands rest when the page does', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      // A real input, so the motion layer loads as it does for a visitor
      await page.mouse.move(400, 400);
      await page.mouse.wheel(0, 300);
      const sample = () =>
        page.evaluate(() => ({
          bands: [...document.querySelectorAll<HTMLElement>('.band')].map((b) => getComputedStyle(b).getPropertyValue('--band-shift')).join(','),
          running: document.getAnimations().filter((a) => a.playState === 'running').length,
        }));
      await page.waitForTimeout(6000);
      const at6 = await sample();
      await page.waitForTimeout(2000);
      const at8 = await sample();
      expect(at8.bands).toBe(at6.bands);
      expect(at8.running).toBe(0);
    } finally {
      await ctx.close();
    }
  });
});
