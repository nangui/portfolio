/**
 * What the page may load on this device. A pure function: boot.ts reads the browser and
 * passes the result here, so every branch is covered by tests/unit/gate.test.ts.
 */
export type MotionEnv = {
  reducedMotion: boolean;
  coarsePointer: boolean;
};

export type MotionPlan = {
  /** Animations (the scroll motions, the sun, GSAP, Lenis) */
  motion: boolean;
  /** When GSAP, Lenis and the micro-interactions load, if at all */
  load: 'none' | 'idle' | 'first-interaction';
};

export function upgradePlan(env: MotionEnv): MotionPlan {
  if (env.reducedMotion) return { motion: false, load: 'none' };
  // On a touch screen nothing heavy is loaded before the visitor does something
  return { motion: true, load: env.coarsePointer ? 'first-interaction' : 'idle' };
}
