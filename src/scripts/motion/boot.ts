/**
 * Single entry point of the home page's motion. Reads the device, asks upgradePlan() what it
 * may load, starts the light scroll motions at once, and loads GSAP, Lenis and the
 * micro-interactions later, with dynamic imports only.
 */
import { initCopyEmail } from './copy';
import { upgradePlan } from './gate';
import { startScrollMotions, startSunWhen } from './light';
import { renderRest } from './render';
import { onFirstInteraction, onIdle, whenScrollRests } from './schedule';

// First, before anything that could throw: the page under the hero is rendered by this call.
// For every visitor, reduced motion included: it is rendering, not motion
const rendered = renderRest();

const plan = upgradePlan({
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  coarsePointer: window.matchMedia('(pointer: coarse)').matches,
});

initCopyEmail();

if (plan.motion) {
  startScrollMotions();
  startSunWhen(rendered);

  const later = plan.load === 'first-interaction' ? onFirstInteraction : onIdle;
  later(async () => {
    try {
      const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }, { initInteractions }] =
        await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
          import('gsap/SplitText'),
          import('lenis'),
          import('./interactions'),
        ]);
      // ScrollTrigger measures the page: not before it is laid out in full
      await rendered;
      // Lenis takes the scroll over: not while the browser is still on its way to an anchor
      // (/fr#contact) or to the position of a reloaded page, which it would stop short
      whenScrollRests(() => initInteractions(gsap, ScrollTrigger, SplitText, { Lenis }));
    } catch {
      // Offline or a blocked request: the page stays as it is, complete and readable
    }
  });
}
