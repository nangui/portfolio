import { expect, test } from 'vitest';
import { upgradePlan, type MotionEnv } from '../../src/scripts/motion/gate';

const base: MotionEnv = { reducedMotion: false, webgl: true, coarsePointer: false, saveData: false, deviceMemory: 8 };

test('reduced motion turns everything off', () => {
  expect(upgradePlan({ ...base, reducedMotion: true })).toEqual({ motion: false, webgl: 'none' });
});

test('desktop loads WebGL when idle', () => expect(upgradePlan(base).webgl).toBe('idle'));

test('touch devices wait for the first interaction', () =>
  expect(upgradePlan({ ...base, coarsePointer: true }).webgl).toBe('first-interaction'));

test('no WebGL, data saver or a weak device keep the CSS version', () => {
  expect(upgradePlan({ ...base, webgl: false }).webgl).toBe('none');
  expect(upgradePlan({ ...base, saveData: true }).webgl).toBe('none');
  expect(upgradePlan({ ...base, deviceMemory: 2 }).webgl).toBe('none');
  expect(upgradePlan({ ...base, webgl: false }).motion).toBe(true);
});

test('an unknown device memory (Safari, Firefox) is not a weak device', () => {
  expect(upgradePlan({ ...base, deviceMemory: undefined }).webgl).toBe('idle');
});
