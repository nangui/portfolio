import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import type { Browser } from 'playwright';
import { launch, open } from './browser';
import { KINDS, PAGES } from './pages';

let browser: Browser;
beforeAll(async () => {
  browser = await launch();
});
afterAll(async () => {
  await browser?.close();
});

/** Elements whose own text is cut off or spills out of them. */
const clipped = () =>
  [...document.querySelectorAll<HTMLElement>('main *, header *, footer *')]
    .filter((node) => {
      if (!node.childNodes.length || ![...node.childNodes].some((child) => child.nodeType === 3 && child.textContent?.trim())) return false;
      // Text for screen readers only, and code, which scrolls inside its own block
      if (node.closest('.sr, .skip, pre')) return false;
      const style = getComputedStyle(node);
      const cut = style.overflowX !== 'visible' && node.scrollWidth > node.clientWidth + 1;
      const out = node.getBoundingClientRect().right > document.documentElement.clientWidth + 1;
      return cut || out;
    })
    .map((node) => `${node.tagName.toLowerCase()}.${node.className}: ${node.textContent?.trim().slice(0, 40)}`);

// WCAG 1.4.12: the visitor's own text spacing loses no content
describe('text spacing', () => {
  for (const path of KINDS)
    for (const width of [1440, 390])
      test(`${path} at ${width} keeps every word with wider spacing`, async () => {
        const { ctx, page } = await open(browser, path, { width, height: 900 });
        try {
          await page.addStyleTag({
            content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }',
          });
          expect(await page.evaluate(clipped)).toEqual([]);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        } finally {
          await ctx.close();
        }
      });
});

// WCAG 1.4.4: text enlarged to 200 % (a 1440 px window zoomed twice is 720 CSS pixels wide)
describe('zoom', () => {
  for (const path of KINDS)
    test(`${path} is read at 200 % without scrolling sideways`, async () => {
      const { ctx, page } = await open(browser, path, { width: 720, height: 450 });
      try {
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        expect(await page.evaluate(clipped)).toEqual([]);
      } finally {
        await ctx.close();
      }
    });
});

// WCAG 2.4.7 and 2.4.11: what has the focus shows it, and is not hidden
describe('focus', () => {
  for (const path of KINDS)
    test(`${path}: every stop of the Tab key is visible and outlined`, async () => {
      // Reduced motion: the page jumps to what has the focus, so each stop is measured where it rests
      const { ctx, page } = await open(browser, path, { width: 1440, height: 900, motion: 'reduce' });
      try {
        const count = await page.evaluate(() => document.querySelectorAll('a[href], button, summary').length);
        const faults: string[] = [];
        const seen = new Set<string>();
        for (let step = 0; step < count + 2; step += 1) {
          await page.keyboard.press('Tab');
          const stop = await page.evaluate(() => {
            const node = document.activeElement as HTMLElement | null;
            if (!node || node === document.body) return null;
            const style = getComputedStyle(node);
            const box = node.getBoundingClientRect();
            return {
              name: `${node.tagName.toLowerCase()} ${(node.textContent ?? '').trim().slice(0, 30)}`,
              outlined: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
              inView: box.bottom > 0 && box.top < innerHeight && box.width > 0 && box.height > 0,
            };
          });
          if (!stop) continue;
          seen.add(stop.name);
          if (!stop.outlined) faults.push(`no outline: ${stop.name}`);
          if (!stop.inView) faults.push(`out of view: ${stop.name}`);
        }
        expect(faults).toEqual([]);
        expect(seen.size).toBeGreaterThan(5);
      } finally {
        await ctx.close();
      }
    });
});

// WCAG 2.5.8: a pointer target is at least 24 by 24 CSS pixels, links inside a sentence excepted
describe('target size', () => {
  for (const path of PAGES)
    test(`${path} on a phone`, async () => {
      const { ctx, page } = await open(browser, path, { width: 390, height: 844, touch: true });
      try {
        const small = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('a[href], button, summary')]
            .filter((node) => {
              const box = node.getBoundingClientRect();
              if (!box.width || !box.height) return false;
              if (node.closest('.sr, .skip')) return false;
              const style = getComputedStyle(node);
              const inSentence = style.display === 'inline' && node.parentElement !== null && (node.parentElement.textContent ?? '').trim().length > (node.textContent ?? '').trim().length + 12;
              return !inSentence && (box.width < 24 || box.height < 24);
            })
            .map((node) => `${node.tagName.toLowerCase()} "${(node.textContent ?? '').trim().slice(0, 30)}" ${Math.round(node.getBoundingClientRect().width)}x${Math.round(node.getBoundingClientRect().height)}`)
        );
        expect(small).toEqual([]);
      } finally {
        await ctx.close();
      }
    });
});

/** Words of the page title that are split over two lines. A break after a hyphen is a normal one. */
const brokenWords = () => {
  const title = document.querySelector('h1');
  const broken: string[] = [];
  if (!title) return broken;
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode())
    for (const match of (node.textContent ?? '').matchAll(/[^\s-]+-?/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      if (new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size > 1) broken.push(match[0]);
    }
  return broken;
};

// A name such as Kalabash once lost its last letter to a second line
describe('page title', () => {
  for (const path of PAGES)
    for (const width of [1440, 390])
      test(`${path} at ${width} breaks no word of its title`, async () => {
        const { ctx, page } = await open(browser, path, { width, height: 900 });
        try {
          await page.evaluate(() => document.fonts.ready);
          expect(await page.evaluate(brokenWords)).toEqual([]);
        } finally {
          await ctx.close();
        }
      });
});

describe('structure', () => {
  for (const path of PAGES)
    test(`${path}: headings go down one level at a time, and landmarks are named`, async () => {
      const { ctx, page } = await open(browser, path, { width: 1440, height: 900 });
      try {
        const levels = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((node) => Number(node.tagName[1])));
        expect(levels[0]).toBe(1);
        levels.forEach((level, index) => {
          if (index) expect(level - levels[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1);
        });
        const unnamed = await page.evaluate(() =>
          [...document.querySelectorAll('main > section, main > article > section')].filter((node) => !node.getAttribute('aria-labelledby') || !document.getElementById(node.getAttribute('aria-labelledby')!)).length
        );
        expect(unnamed).toBe(0);
        expect(await page.evaluate(() => [...document.images].filter((image) => !image.hasAttribute('alt')).length)).toBe(0);
      } finally {
        await ctx.close();
      }
    });
});
