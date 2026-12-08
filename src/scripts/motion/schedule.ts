/** When to load what is not needed for the first paint. */

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
};

/**
 * Runs `cb` once the page has loaded and the browser has a quiet moment, and no later than
 * `timeout` ms after the load (Safari has no requestIdleCallback: a short timer stands in).
 */
export function onIdle(cb: () => void, timeout = 2000): void {
  const schedule = () => {
    const idle = (window as IdleWindow).requestIdleCallback;
    if (idle) idle.call(window, cb, { timeout });
    else setTimeout(cb, 200);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}

/**
 * Runs `cb` right after the next frame is rendered. Geometry read there (scrollY,
 * getBoundingClientRect) is already computed. Read while the script boots, before the first
 * frame, it makes the browser lay out the whole page inside the script's task.
 */
export function afterNextFrame(cb: () => void): void {
  requestAnimationFrame(() => setTimeout(cb, 0));
}

const INTERACTIONS = ['scroll', 'pointerdown', 'touchstart', 'keydown'] as const;

/** Runs `cb` once, at the visitor's first scroll, press, touch or key. Passive listeners. */
export function onFirstInteraction(cb: () => void): void {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    for (const type of INTERACTIONS) window.removeEventListener(type, run);
    cb();
  };
  for (const type of INTERACTIONS) window.addEventListener(type, run, { passive: true });
}
