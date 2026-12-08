import { readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { renderRest } from '../../src/scripts/motion/render';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

type Block = { style: { contentVisibility?: string; removeProperty: (name: string) => void } };

/** A page with `count` blocks under the hero, and frames that the test runs by hand. */
function page(count: number, deferred: boolean) {
  const classes = new Set(deferred ? ['render-later'] : []);
  const blocks: Block[] = Array.from({ length: count }, () => {
    const style: Block['style'] = {
      removeProperty: (name) => {
        if (name === 'content-visibility') delete style.contentVisibility;
      },
    };
    return { style };
  });
  const frames: Array<() => void> = [];
  vi.stubGlobal('document', {
    documentElement: {
      classList: { contains: (name: string) => classes.has(name), remove: (name: string) => classes.delete(name) },
    },
    querySelectorAll: () => blocks,
  });
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => frames.push(run));
  const frame = () => {
    frames.splice(0).forEach((run) => run());
    vi.runAllTimers();
  };
  return { classes, blocks, frame };
}

test('renderRest renders one block per frame, then removes the class and its own styles', async () => {
  vi.useFakeTimers();
  const { classes, blocks, frame } = page(3, true);
  let done = false;
  void renderRest().then(() => (done = true));

  expect(blocks.map((block) => block.style.contentVisibility)).toEqual([undefined, undefined, undefined]);
  frame();
  expect(blocks.map((block) => block.style.contentVisibility)).toEqual(['visible', undefined, undefined]);
  frame();
  frame();
  expect(blocks.map((block) => block.style.contentVisibility)).toEqual(['visible', 'visible', 'visible']);
  expect(classes.has('render-later')).toBe(true);

  frame();
  await Promise.resolve();
  expect(classes.has('render-later')).toBe(false);
  expect(blocks.map((block) => block.style.contentVisibility)).toEqual([undefined, undefined, undefined]);
  expect(done).toBe(true);
});

test('renderRest does nothing when the page was rendered in full (reload, anchor, no support)', async () => {
  const { blocks } = page(2, false);
  await renderRest();
  expect(blocks.map((block) => block.style.contentVisibility)).toEqual([undefined, undefined]);
});

test('the boot script renders the rest of the page before anything that can throw', () => {
  const boot = readFileSync('src/scripts/motion/boot.ts', 'utf8');
  const body = boot.slice(boot.lastIndexOf("from './schedule';"));
  const render = body.indexOf('renderRest()');
  expect(render).toBeGreaterThan(-1);
  for (const call of ['upgradePlan(', 'matchMedia(', 'initCopyEmail(', 'startScrollMotions(']) {
    expect(body.indexOf(call), call).toBeGreaterThan(render);
  }
});
