import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { BASE } from './pages';

/**
 * Playwright's own Chromium, as installed in CI by `playwright install chromium`. On a machine
 * without it, the Chrome that is already there does the same job.
 */
export async function launch(): Promise<Browser> {
  try {
    return await chromium.launch();
  } catch {
    return chromium.launch({ channel: 'chrome' });
  }
}

export interface Visit {
  width: number;
  height: number;
  motion?: 'no-preference' | 'reduce';
  /** Emulate a phone: touch and a coarse pointer */
  touch?: boolean;
  /** The colour scheme the visitor's system asks for (light when left out) */
  scheme?: 'light' | 'dark';
}

export async function open(browser: Browser, path: string, visit: Visit): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({
    viewport: { width: visit.width, height: visit.height },
    reducedMotion: visit.motion ?? 'no-preference',
    colorScheme: visit.scheme ?? 'light',
    hasTouch: visit.touch ?? false,
    isMobile: visit.touch ?? false,
    ignoreHTTPSErrors: true,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

/** Walks the page top to bottom so reveals, counters and late sections all run, then settles. */
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
  });
  await page.waitForTimeout(2500);
}
