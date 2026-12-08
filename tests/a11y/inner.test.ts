import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open, scrollThrough } from './browser';
import { ARTICLE_PAGES, INNER_PAGES, PROJECT_PAGES } from './pages';

// The case studies, the blog and the 404: what axe cannot see on them.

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

describe.each(INNER_PAGES)('%s', (path) => {
  test.each([DESKTOP, PHONE])('the skip link shows on the first Tab, above the bar, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(400);
      const result = await page.evaluate(() => {
        const link = document.activeElement as HTMLElement;
        const box = link.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { isSkip: link.matches('.skip-link'), onTop: top === link };
      });
      expect(result).toEqual({ isSkip: true, onTop: true });
    } finally {
      await ctx.close();
    }
  });

  test.each([DESKTOP, PHONE])('one main landmark, one h1, and no sideways scroll, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      const found = await page.evaluate(() => ({
        mains: document.querySelectorAll('main, [role="main"]').length,
        h1: document.querySelectorAll('h1').length,
        fits: document.documentElement.scrollWidth <= innerWidth,
        // The page clips what leaves it sideways: look for it, box by box. What is inside a code
        // block scrolls with it, and what is kept for screen readers has no box to speak of
        wide: [...document.querySelectorAll('main *')]
          .filter((el) => !el.closest('pre, .sr-only, [aria-hidden="true"]') || el.matches('pre'))
          .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
          .map((el) => `${el.tagName}.${el.className}`),
      }));
      expect(found).toEqual({ mains: 1, h1: 1, fits: true, wide: [] });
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
          return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 1 && b.height > 1;
        };
        // Code blocks scroll by themselves (WCAG 1.4.10 lets them): they are not running text
        for (const el of document.querySelectorAll('main :is(p, li, h1, h2, h3, h4, a, dt, dd, summary, time, strong, button)')) {
          if (!shown(el) || el.closest('.sr-only, [aria-hidden="true"], svg, pre')) continue;
          if (!el.textContent?.trim()) continue;
          const box = el.getBoundingClientRect();
          const name = `${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 24)}"`;
          if (clips(el) && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
            // A two-line summary is cut on purpose, with an ellipsis: the article page has it in full
            if (getComputedStyle(el).webkitLineClamp === 'none') out.push(`${name} clips its own text`);
            continue;
          }
          for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
            if (!clips(up)) continue;
            const frame = up.getBoundingClientRect();
            if (box.right > frame.right + 1 || box.bottom > frame.bottom + 1 || box.left < frame.left - 1) {
              out.push(`${name} is cut by ${up.tagName}.${up.className}`);
            }
            break;
          }
          if (box.right > innerWidth + 1) out.push(`${name} leaves the window`);
        }
        return out;
      });
      expect(cut).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test('nothing moves by itself, and no heading is split into letters', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      await page.mouse.move(400, 400);
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(3000);
      const found = await page.evaluate(() => ({
        running: document.getAnimations().filter((a) => a.playState === 'running').length,
        h1Children: document.querySelector('h1')!.children.length,
        h1Label: document.querySelector('h1 [aria-label]') !== null,
      }));
      expect(found).toEqual({ running: 0, h1Children: 0, h1Label: false });
    } finally {
      await ctx.close();
    }
  });

  test.each([DESKTOP, PHONE])('every link and button is 24px at least, or has room around it, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main :is(a, button, summary)')]
          // WCAG 2.5.8 leaves out the links inside a sentence
          .filter((el) => !el.closest('.prose p, .prose li, p[lang]'))
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.height < 24 || box.width < 24);
          })
          .map((el) => `${el.tagName} "${el.textContent?.trim().slice(0, 24)}" ${Math.round(el.getBoundingClientRect().height)}px`),
      );
      expect(small).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
});

describe.each([...PROJECT_PAGES, ...ARTICLE_PAGES])('%s: links in the text', (path) => {
  test('are underlined, and show their focus', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      const links = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.prose a')].map((a) => ({
          text: a.textContent!.trim().slice(0, 30),
          underlined: getComputedStyle(a).textDecorationLine.includes('underline'),
        })),
      );
      for (const link of links) expect(link.underlined, link.text).toBe(true);
      if (links.length === 0) return;
      const first = page.locator('.prose a').first();
      await first.focus();
      // Focus given by a script is shown as keyboard focus only after a key was used
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      const outline = await first.evaluate((el) => {
        const s = getComputedStyle(el);
        return document.activeElement === el && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
      });
      expect(outline).toBe(true);
    } finally {
      await ctx.close();
    }
  });
});

describe.each(PROJECT_PAGES)('%s: page to page', (path) => {
  test('the head carries the name of its card on the home page', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      const slug = path.split('/').pop()!;
      const names = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('*')].map((el) => getComputedStyle(el).viewTransitionName)
          // `root` is the browser's own name for the page as a whole
          .filter((name) => name && name !== 'none' && name !== 'root'),
      );
      expect(names).toEqual([`project-${slug}`]);
      const locale = path.split('/')[1];
      await page.goto(page.url().replace(path, `/${locale}`), { waitUntil: 'load' });
      const onHome = await page.evaluate(
        (name) => [...document.querySelectorAll<HTMLElement>('main *')].filter((el) => getComputedStyle(el).viewTransitionName === name).length,
        `project-${slug}`,
      );
      expect(onHome).toBe(1);
    } finally {
      await ctx.close();
    }
  });

  test.each(['no-preference', 'reduce'] as const)('the browser transition is declared only without reduced motion (%s)', async (motion) => {
    const { ctx, page } = await open(browser, path, { ...DESKTOP, motion });
    try {
      const declared = await page.evaluate(() => {
        const walk = (rules: CSSRuleList): boolean =>
          [...rules].some((rule) => {
            if (rule.constructor.name === 'CSSViewTransitionRule') return true;
            if (rule instanceof CSSMediaRule) return matchMedia(rule.conditionText).matches && walk(rule.cssRules);
            return 'cssRules' in rule && walk((rule as CSSGroupingRule).cssRules);
          });
        return [...document.styleSheets].some((sheet) => walk(sheet.cssRules));
      });
      expect(declared).toBe(motion === 'no-preference');
    } finally {
      await ctx.close();
    }
  });
});

describe.each(ARTICLE_PAGES)('%s: the "copy the code" buttons', (path) => {
  test.each([DESKTOP, PHONE])('are visible, named in French, reached with Tab, and say when it is done, at $width', async (viewport) => {
    const { ctx, page } = await open(browser, path, viewport);
    try {
      await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
      const blocks = await page.locator('pre.astro-code').count();
      expect(blocks).toBeGreaterThan(0);
      const buttons = page.locator('button.code-copy');
      expect(await buttons.count()).toBe(blocks);
      const button = buttons.first();
      await button.scrollIntoViewIfNeeded();
      const before = await button.evaluate((el) => {
        const s = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { opacity: s.opacity, visible: s.visibility, onTop: !!top && el.contains(top), tall: box.height >= 24 };
      });
      expect(before).toEqual({ opacity: '1', visible: 'visible', onTop: true, tall: true });
      expect(await page.getByRole('button', { name: 'Copier le code' }).count()).toBe(blocks);

      // With the keyboard: Tab from what precedes it, then Enter
      await button.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      const focus = await button.evaluate((el) => {
        const s = getComputedStyle(el);
        return document.activeElement === el && el.matches(':focus-visible') && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 && s.opacity === '1';
      });
      expect(focus).toBe(true);
      await page.keyboard.press('Enter');
      const status = page.locator('#code-copy-status');
      await expect.poll(() => status.textContent()).toBe('Code copié');
      expect(await status.getAttribute('aria-live')).toBe('polite');
      const code = await page.locator('pre.astro-code code').first().textContent();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
      // The name of the button does not change under the reader's feet
      expect(await page.getByRole('button', { name: 'Copier le code' }).count()).toBe(blocks);
      // A second copy is announced again
      await page.keyboard.press('Enter');
      await expect.poll(() => status.textContent()).toBe('Code copié');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test('the bar of a block is drawn before the script runs: the button moves nothing', async () => {
    const { ctx, page } = await open(browser, path, DESKTOP);
    try {
      const withButtons = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(await page.locator('button.code-copy').count()).toBeGreaterThan(0);
      // The same page where the script finds no clipboard and adds nothing: the page as it is
      // laid out before the script runs
      const bare = await ctx.newPage();
      await bare.addInitScript(() => Object.defineProperty(Navigator.prototype, 'clipboard', { get: () => undefined }));
      await bare.goto(page.url(), { waitUntil: 'load' });
      await bare.evaluate(() => document.fonts.ready);
      expect(await bare.locator('button.code-copy').count()).toBe(0);
      expect(await bare.evaluate(() => document.documentElement.scrollHeight)).toBe(withButtons);
    } finally {
      await ctx.close();
    }
  });
});
