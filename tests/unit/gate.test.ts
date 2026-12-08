import { expect, test } from 'vitest';
import { upgradePlan, type MotionEnv } from '../../src/scripts/motion/gate';

const base: MotionEnv = { reducedMotion: false, coarsePointer: false };

test('reduced motion turns everything off', () => {
  expect(upgradePlan({ ...base, reducedMotion: true })).toEqual({ motion: false, load: 'none' });
  expect(upgradePlan({ reducedMotion: true, coarsePointer: true })).toEqual({ motion: false, load: 'none' });
});

test('a computer loads the interactions when idle', () => {
  expect(upgradePlan(base)).toEqual({ motion: true, load: 'idle' });
});

test('a touch screen waits for the first interaction', () => {
  expect(upgradePlan({ ...base, coarsePointer: true })).toEqual({ motion: true, load: 'first-interaction' });
});

test('the plan knows nothing of WebGL any more: the sun is CSS', () => {
  expect(Object.keys(upgradePlan(base)).sort()).toEqual(['load', 'motion']);
});
