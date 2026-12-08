/**
 * What the page may load on this device. A pure function: boot.ts reads the browser and
 * passes the result here, so every branch is covered by tests/unit/gate.test.ts.
 */
export type MotionEnv = {
  reducedMotion: boolean;
  webgl: boolean;
  coarsePointer: boolean;
  saveData: boolean;
  /** navigator.deviceMemory in GB. Chromium only: absent in Safari and Firefox. */
  deviceMemory?: number;
};

export type MotionPlan = {
  /** Animations (the scroll motions, GSAP, Lenis) */
  motion: boolean;
  /** When the WebGL scene may load, if at all */
  webgl: 'none' | 'idle' | 'first-interaction';
};

/** A device is weak at 2 GB or less. An unknown memory is not counted as weak. */
const WEAK_DEVICE_MEMORY = 2;

export function upgradePlan(env: MotionEnv): MotionPlan {
  if (env.reducedMotion) return { motion: false, webgl: 'none' };

  const weak = env.deviceMemory !== undefined && env.deviceMemory <= WEAK_DEVICE_MEMORY;
  if (!env.webgl || env.saveData || weak) return { motion: true, webgl: 'none' };

  return { motion: true, webgl: env.coarsePointer ? 'first-interaction' : 'idle' };
}
