/**
 * Single entry point of the home page's motion. Reads the device, asks upgradePlan() what it
 * may load, starts the light scroll motions at once, and loads GSAP, Lenis and the
 * micro-interactions later, with dynamic imports only.
 * Emits `poster:webgl` on window when the WebGL scene may load (never under reduced motion,
 * data saver, a weak device or without WebGL).
 */
import { initCopyEmail } from './copy';
import { upgradePlan, type MotionEnv } from './gate';
import { startScrollMotions } from './light';
import { renderRest } from './render';
import { onFirstInteraction, onIdle } from './schedule';

type DeviceNavigator = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

/** A throwaway canvas: is there a WebGL context to be had? */
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const device = navigator as DeviceNavigator;
// Creating a WebGL context costs time on a phone: the test waits until the answer is needed
const env: Omit<MotionEnv, 'webgl'> = {
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  saveData: device.connection?.saveData === true,
  deviceMemory: device.deviceMemory,
};
const plan = upgradePlan({ ...env, webgl: true });
const later = env.coarsePointer ? onFirstInteraction : onIdle;

initCopyEmail();
// For every visitor, reduced motion included: it is rendering, not motion
const rendered = renderRest();

if (plan.motion) {
  startScrollMotions();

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
      initInteractions(gsap, ScrollTrigger, SplitText, { Lenis });
    } catch {
      // Offline or a blocked request: the page stays as it is, complete and readable
    }
  });
}

if (plan.webgl !== 'none') {
  const announce = plan.webgl === 'idle' ? onIdle : onFirstInteraction;
  announce(() => {
    if (upgradePlan({ ...env, webgl: hasWebGL() }).webgl !== 'none') {
      window.dispatchEvent(new CustomEvent('poster:webgl'));
    }
  });
}
