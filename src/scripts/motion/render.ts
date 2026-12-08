/**
 * Second half of the page's first render. The first frame lays out the hero only
 * (html.render-later in poster.css keeps the blocks under it for later). This renders them
 * one per frame, so that no frame carries the whole page, then removes the class.
 * Resolves when the page is laid out in full: what measures the page (ScrollTrigger) waits for it.
 */
import { afterNextFrame } from './schedule';

const CLASS = 'render-later';
const BLOCKS = 'main > * + *, .site-footer';

export function renderRest(): Promise<void> {
  const root = document.documentElement;
  if (!root.classList.contains(CLASS)) return Promise.resolve();
  const blocks = [...document.querySelectorAll<HTMLElement>(BLOCKS)];
  return new Promise((resolve) => {
    const next = () => {
      const block = blocks.shift();
      if (block) {
        block.style.contentVisibility = 'visible';
        afterNextFrame(next);
        return;
      }
      root.classList.remove(CLASS);
      document.querySelectorAll<HTMLElement>(BLOCKS).forEach((el) => el.style.removeProperty('content-visibility'));
      resolve();
    };
    afterNextFrame(next);
  });
}
