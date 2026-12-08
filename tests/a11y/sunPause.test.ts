import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser, Page } from 'playwright';
import { launch, open } from './browser';
import { BASE, HOME_PAGES } from './pages';

// The halo of the sun breathes for ten seconds: more than the five that WCAG 2.2.2 allows to
// motion nobody asked for. So the hero has a button that pauses it, for as long as it breathes,
// and only when it does.

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

const LABELS = {
  '/fr': ["Mettre l'animation en pause", "Reprendre l'animation"],
  '/en': ['Pause the animation', 'Resume the animation'],
} as const;

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 664, touch: true };

const sunLive = (page: Page) => page.waitForFunction(() => document.documentElement.classList.contains('sun-live'));

const halo = (page: Page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.querySelector('.sun-travel-halo')!);
    return {
      name: style.animationName,
      total: parseFloat(style.animationDuration) * Number(style.animationIterationCount),
      each: parseFloat(style.animationDuration),
      direction: style.animationDirection,
      state: style.animationPlayState,
      properties: document
        .querySelector('.sun-travel-halo')!
        .getAnimations()
        .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k)))
        .filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)),
    };
  });

describe.each(HOME_PAGES)('%s', (path) => {
  const [pauseLabel, resumeLabel] = LABELS[path];

  test('the halo breathes for ten seconds in all, slowly, with transform alone', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const breathing = await halo(page);
      expect(breathing.name).toBe('sun-breathe');
      expect(breathing.total).toBe(10);
      expect(breathing.each).toBeGreaterThanOrEqual(2);
      expect(breathing.direction).toBe('alternate');
      expect([...new Set(breathing.properties)]).toEqual(['transform']);
    } finally {
      await ctx.close();
    }
  });

  test.each([DESKTOP, PHONE])('a button pauses and resumes it, at $width x $height', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      await sunLive(page);
      const button = page.getByRole('button', { name: pauseLabel, exact: true });
      await expect.poll(() => button.isVisible()).toBe(true);
      // The label alone says the state: no aria-pressed to say it twice
      expect(await button.getAttribute('aria-pressed')).toBeNull();
      expect((await halo(page)).state).toBe('running');

      // 24 x 24 at least (WCAG 2.5.8), and next to the sun, in the first screen
      const box = (await button.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
      expect(box.y).toBeGreaterThan(0);
      expect(box.y + box.height).toBeLessThan(viewport.height);

      await button.click();
      const resume = page.getByRole('button', { name: resumeLabel, exact: true });
      expect(await resume.getAttribute('aria-pressed')).toBeNull();
      expect(await resume.count()).toBe(1);
      expect((await halo(page)).state).toBe('paused');
      expect(await page.getByRole('button', { name: pauseLabel, exact: true }).count()).toBe(0);
      // Paused, the halo does not move at all (the pause lands with the next frame)
      await page.waitForTimeout(150);
      const frozen = () => page.evaluate(() => getComputedStyle(document.querySelector('.sun-travel-halo')!).transform);
      const before = await frozen();
      await page.waitForTimeout(400);
      expect(await frozen()).toBe(before);

      await resume.click();
      expect(await button.count()).toBe(1);
      expect(await resume.count()).toBe(0);
      expect((await halo(page)).state).toBe('running');
    } finally {
      await ctx.close();
    }
  });

  test('the button answers the keyboard, with a focus ring that can be seen', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      // Reached with the keyboard: away with Tab, and back
      await button.focus();
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement?.matches('.hero .btn--primary'))).toBe(true);
      await page.keyboard.press('Shift+Tab');
      const ring = await button.evaluate((el) => {
        const style = getComputedStyle(el);
        return { focused: el.matches(':focus-visible'), width: parseFloat(style.outlineWidth), style: style.outlineStyle, colour: style.outlineColor };
      });
      expect(ring.focused).toBe(true);
      expect(ring.style).toBe('solid');
      expect(ring.width).toBeGreaterThanOrEqual(2);
      // Indigo, 12:1 on the sand of the hero
      expect(ring.colour).toBe('rgb(27, 31, 94)');
      await page.keyboard.press('Space');
      expect(await button.getAttribute('aria-label')).toBe(resumeLabel);
      expect((await halo(page)).state).toBe('paused');
      await page.keyboard.press('Enter');
      expect(await button.getAttribute('aria-label')).toBe(pauseLabel);
      expect((await halo(page)).state).toBe('running');
    } finally {
      await ctx.close();
    }
  });

  test.each([DESKTOP, PHONE])('the button is on no text, and the booking button stays in the first screen, at $width x $height', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      await sunLive(page);
      await expect.poll(() => page.locator('[data-sun-pause]').isVisible()).toBe(true);
      const overlaps = await page.evaluate(() => {
        const button = document.querySelector('[data-sun-pause]')!.getBoundingClientRect();
        const hits: string[] = [];
        const walker = document.createTreeWalker(document.querySelector('.hero')!, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const box of range.getClientRects()) {
            if (box.left < button.right && box.right > button.left && box.top < button.bottom && box.bottom > button.top) {
              hits.push(node.textContent.trim().slice(0, 24));
            }
          }
        }
        return hits;
      });
      expect(overlaps).toEqual([]);
      const cta = (await page.locator('.hero .btn--primary').boundingBox())!;
      expect(cta.y).toBeGreaterThan(0);
      expect(cta.y + cta.height).toBeLessThanOrEqual(viewport.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test('when the breathing has ended the button is gone', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      // Ten seconds, played at once
      await page.evaluate(() => document.querySelector('.sun-travel-halo')!.getAnimations().forEach((a) => a.finish()));
      await expect.poll(() => button.isVisible()).toBe(false);
      expect(await page.getByRole('button', { name: pauseLabel, exact: true }).count()).toBe(0);
      expect(await page.evaluate(() => document.querySelector('.sun-travel-halo')!.getAnimations().length)).toBe(0);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector('.sun-travel-halo')!).transform)).toBe('none');
    } finally {
      await ctx.close();
    }
  });

  test('a button that has the focus when the breathing ends stays, disabled, until the focus leaves it', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      await button.focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await page.evaluate(() => document.querySelector('.sun-travel-halo')!.getAnimations().forEach((a) => a.finish()));
      await expect.poll(() => button.getAttribute('aria-disabled')).toBe('true');
      // Still there, still focused, with its ring
      expect(await button.isVisible()).toBe(true);
      const ring = await button.evaluate((el) => {
        const style = getComputedStyle(el);
        return { focused: el === document.activeElement && el.matches(':focus-visible'), style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
      });
      expect(ring).toEqual({ focused: true, style: 'solid', width: 3 });
      // It does nothing any more
      await page.keyboard.press('Space');
      await page.keyboard.press('Enter');
      expect(await button.getAttribute('aria-label')).toBe(pauseLabel);
      expect(await page.evaluate(() => document.documentElement.classList.contains('sun-paused'))).toBe(false);
      expect(await page.evaluate(() => document.querySelector('.sun-travel-halo')!.getAnimations().length)).toBe(0);
      expect(await button.isVisible()).toBe(true);
      // The focus leaves: it goes
      await page.keyboard.press('Tab');
      await expect.poll(() => button.isVisible()).toBe(false);
      expect(await button.getAttribute('aria-disabled')).toBeNull();
      expect(await page.evaluate(() => document.activeElement?.matches('.hero .btn--primary'))).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test('a paused halo stays paused, and its button stays, past the ten seconds', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      await button.click();
      await page.waitForTimeout(10_500);
      expect(await button.isVisible()).toBe(true);
      expect(await button.getAttribute('aria-label')).toBe(resumeLabel);
      expect((await halo(page)).state).toBe('paused');
    } finally {
      await ctx.close();
    }
  });

  const breathing = (page: Page) =>
    page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'sun-breathe').length);

  test('reduced motion turned on and off again during the visit: no breathing comes back, and no button', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(() => button.isVisible()).toBe(false);
      expect(await breathing(page)).toBe(0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.waitForTimeout(600);
      // The sun is back, at rest: nothing moves, so nothing is left to pause
      expect(await page.locator('.sun-layer').evaluate((el) => getComputedStyle(el).display)).not.toBe('none');
      expect(await breathing(page)).toBe(0);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector('.sun-travel-halo')!).transform)).toBe('none');
      expect(await button.isVisible()).toBe(false);
      expect(await page.getByRole('button', { name: pauseLabel, exact: true }).count()).toBe(0);
    } finally {
      await ctx.close();
    }
  });

  test('reduced motion turned on during the visit: the hero keeps a sun, its own', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const own = page.locator('.hero [data-poster-sun]');
      const visibility = () => own.evaluate((el) => getComputedStyle(el).visibility);
      // With motion the travelling sun stands in its place
      expect(await visibility()).toBe('hidden');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(() => page.locator('.sun-layer').evaluate((el) => getComputedStyle(el).display)).toBe('none');
      await expect.poll(visibility).toBe('visible');
      const box = await own.boundingBox();
      expect(box!.width).toBeGreaterThan(100);
      // And back: one sun again, the travelling one
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect.poll(visibility).toBe('hidden');
      expect(await page.locator('.sun-layer').evaluate((el) => getComputedStyle(el).display)).not.toBe('none');
    } finally {
      await ctx.close();
    }
  });

  test('the same with a paused halo and the focus on the button: it stays, disabled, over a halo that is still', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      await button.focus();
      await page.keyboard.press('Space');
      expect((await halo(page)).state).toBe('paused');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(() => button.getAttribute('aria-disabled')).toBe('true');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.waitForTimeout(600);
      expect(await breathing(page)).toBe(0);
      expect(await button.isVisible()).toBe(true);
      expect(await button.getAttribute('aria-disabled')).toBe('true');
      expect(await button.getAttribute('aria-label')).toBe(pauseLabel);
      // It does nothing, and nothing moves
      await page.keyboard.press('Space');
      expect(await button.getAttribute('aria-label')).toBe(pauseLabel);
      expect(await breathing(page)).toBe(0);
      await page.keyboard.press('Tab');
      await expect.poll(() => button.isVisible()).toBe(false);
    } finally {
      await ctx.close();
    }
  });

  test('a page opened further down, where the halo has faded, offers no button', async () => {
    const { ctx, page } = await open(browser, `${path}#contact`, DESKTOP);
    try {
      await sunLive(page);
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(2000);
      expect(await page.locator('[data-sun-pause]').isVisible()).toBe(false);
      expect(await breathing(page)).toBe(0);
      // Back at the top the sun has its halo, still
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(600);
      expect(await breathing(page)).toBe(0);
      expect(await page.locator('[data-sun-pause]').isVisible()).toBe(false);
    } finally {
      await ctx.close();
    }
  });

  test('on a touch screen the button does not keep the colours of a hover after a tap', async () => {
    const { ctx, page } = await open(browser, path, PHONE);
    try {
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      await button.tap();
      expect(await button.getAttribute('aria-label')).toBe(resumeLabel);
      await page.waitForTimeout(300);
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(242, 232, 213)');
    } finally {
      await ctx.close();
    }
  });

  test('in forced colours the resume icon is still a triangle', async () => {
    const ctx = await browser.newContext({ viewport: DESKTOP, forcedColors: 'active', ignoreHTTPSErrors: true });
    try {
      const page = await ctx.newPage();
      await page.goto(BASE + path, { waitUntil: 'load' });
      await sunLive(page);
      const button = page.locator('[data-sun-pause]');
      await expect.poll(() => button.isVisible()).toBe(true);
      await button.click();
      const icon = await button.evaluate((el) => {
        const style = getComputedStyle(el, '::before');
        return { top: style.borderTopColor, bottom: style.borderBottomColor, start: style.borderLeftColor, button: getComputedStyle(el).color };
      });
      // The two borders that cut the triangle stay transparent; the third is the button's text colour
      expect(icon.top).toBe('rgba(0, 0, 0, 0)');
      expect(icon.bottom).toBe('rgba(0, 0, 0, 0)');
      expect(icon.start).toBe(icon.button);
    } finally {
      await ctx.close();
    }
  });

  test('under reduced motion there is no breathing and no button', async () => {
    const { ctx, page } = await open(browser, path, { ...DESKTOP, motion: 'reduce' });
    try {
      await page.waitForTimeout(1500);
      expect(await page.locator('[data-sun-pause]').isVisible()).toBe(false);
      expect(await page.getByRole('button', { name: pauseLabel, exact: true }).count()).toBe(0);
      expect(await page.evaluate(() => document.documentElement.classList.contains('sun-live'))).toBe(false);
      expect(await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'sun-breathe').length)).toBe(0);
    } finally {
      await ctx.close();
    }
  });

  test('without JavaScript there is no breathing and no dead button', async () => {
    const ctx = await browser.newContext({ viewport: DESKTOP, javaScriptEnabled: false, ignoreHTTPSErrors: true });
    try {
      const page = await ctx.newPage();
      await page.goto(BASE + path, { waitUntil: 'load' });
      await page.waitForTimeout(500);
      expect(await page.locator('[data-sun-pause]').count()).toBe(1);
      expect(await page.locator('[data-sun-pause]').isVisible()).toBe(false);
      expect(await page.getByRole('button', { name: pauseLabel, exact: true }).count()).toBe(0);
      // The halo of the travelling sun, which never shows here, has no animation either
      expect(await page.locator('.sun-travel-halo').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    } finally {
      await ctx.close();
    }
  });
});
