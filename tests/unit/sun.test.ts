import { expect, test } from 'vitest';
import { CROSSING, CROSSING_MIN, HALO_FADE, HALO_REACH, addKey, crossingStart, firstProgress, haloWindow, sunAt, sunHalo, sunPageY, sunProgressAt, sunScale, sunScreenY, sunX, type SunGeometry, type SunKey } from '../../src/scripts/motion/sun';

// 1440 x 900: the hero sun at (530, 330), 428px wide; day 21 at (1300, 1900), 82px wide
const g: SunGeometry = {
  ax: 530,
  ay: 330,
  d0: 428,
  bx: 1300,
  by: 1900,
  d1: 82,
  zenithY: 180,
  dockY: 495,
  travel: 1900 - 495,
  keys: [
    [0, 530],
    [0.6, 1390],
    [1, 1300],
  ],
};

test('at rest the sun is exactly where the hero has it, whatever the route', () => {
  expect(sunAt(g, 0)).toEqual({ p: 0, x: 530, y: 330, s: 1 });
  expect(sunAt(g, -50).p).toBe(0);
});

test('at the end of the travel, and past it, the sun is exactly on day 21, at its size', () => {
  for (const scroll of [g.travel, g.travel + 800]) {
    const at = sunAt(g, scroll);
    expect(at.p).toBe(1);
    expect(at.x).toBeCloseTo(1300, 6);
    expect(at.y).toBeCloseTo(1900, 6);
    expect(at.s).toBeCloseTo(82 / 428, 6);
  }
});

test('on screen the sun rises to its zenith, then comes down on day 21', () => {
  expect(sunScreenY(g, 0)).toBe(330);
  expect(sunScreenY(g, 0.45)).toBeCloseTo(180, 6);
  expect(sunScreenY(g, 1)).toBeCloseTo(495, 6);
  let previous = sunScreenY(g, 0);
  for (let p = 0.05; p <= 0.45; p += 0.05) {
    const y = sunScreenY(g, p);
    expect(y).toBeLessThanOrEqual(previous);
    previous = y;
  }
});

test('on the page the sun only ever goes down, and it only ever shrinks', () => {
  let last = sunAt(g, 0);
  for (let scroll = 20; scroll <= g.travel; scroll += 20) {
    const at = sunAt(g, scroll);
    expect(at.y).toBeGreaterThan(last.y);
    expect(at.s).toBeLessThanOrEqual(last.s);
    last = at;
  }
  expect(sunScale(g, 0)).toBe(1);
});

test('the horizontal route goes through its keys and stays between them', () => {
  expect(sunX(g.keys, 0)).toBe(530);
  expect(sunX(g.keys, 0.6)).toBeCloseTo(1390, 6);
  expect(sunX(g.keys, 1)).toBe(1300);
  expect(sunX(g.keys, 0.3)).toBeCloseTo((530 + 1390) / 2, 6);
  for (let p = 0; p <= 1; p += 0.01) {
    expect(sunX(g.keys, p)).toBeGreaterThanOrEqual(530);
    expect(sunX(g.keys, p)).toBeLessThanOrEqual(1390);
  }
});

test('sunProgressAt finds the progress at which the sun is level with a line of the page', () => {
  for (const scroll of [200, 700, 1200]) {
    const at = sunAt(g, scroll);
    expect(sunProgressAt(g, at.y)).toBeCloseTo(at.p, 2);
  }
});

test('addKey keeps the route in order: nothing before the last key, nothing at the very end', () => {
  const keys: SunKey[] = [[0, 10]];
  addKey(keys, 0.4, 20);
  addKey(keys, 0.41, 30);
  addKey(keys, 0.2, 40);
  addKey(keys, 0.999, 50);
  expect(keys).toEqual([
    [0, 10],
    [0.4, 20],
  ]);
});

test('the halo is whole until the crossing starts and gone when it ends', () => {
  const withHalo: SunGeometry = { ...g, halo: [0.4, 0.6] };
  expect(sunHalo(withHalo, 0)).toBe(1);
  expect(sunHalo(withHalo, 0.4)).toBe(1);
  expect(sunHalo(withHalo, 0.5)).toBeCloseTo(0.5);
  expect(sunHalo(withHalo, 0.6)).toBe(0);
  expect(sunHalo(withHalo, 1)).toBe(0);
  // No crossing measured: the halo stays
  expect(sunHalo(g, 0.9)).toBe(1);
});

test('firstProgress finds where a condition starts to hold along the journey', () => {
  expect(firstProgress((p) => p >= 0.31)).toBeCloseTo(0.31, 2);
  expect(firstProgress((p) => p >= 0.1, 0.5)).toBe(0.5);
  expect(firstProgress(() => false)).toBe(1);
  // The sun goes down the page all the way: the page line under its centre only grows
  let last = -Infinity;
  for (let p = 0; p <= 1; p += 0.05) {
    expect(sunPageY(g, p)).toBeGreaterThan(last);
    last = sunPageY(g, p);
  }
});

test('a key just before the end is kept: the sun enters day 21 at the last moment', () => {
  const keys: SunKey[] = [[0, 530]];
  addKey(keys, 0.98, 1400);
  expect(keys).toHaveLength(2);
  addKey(keys, 0.999, 1400);
  expect(keys).toHaveLength(2);
});

// The crossing: from the "1" to the margin right of the calendar, reached at 0.6 of the journey
const X_EDGE = 1400;
const P_EDGE = 0.6;
/** Every point of a crossing that starts at `from`, with the reach of the sun there */
function crossing(from: number) {
  const keys: SunKey[] = [[from, g.ax], [P_EDGE, X_EDGE]];
  const lit: SunGeometry = { ...g, halo: haloWindow(from, P_EDGE) };
  const points = [];
  for (let p = from; p <= P_EDGE; p += 0.005) {
    const size = g.d0 * sunScale(g, p);
    points.push({ x: sunX(keys, p), y: sunPageY(g, p), reach: size * (sunHalo(lit, p) > 0.05 ? HALO_REACH : 0.5) });
  }
  return points;
}

test('with nothing in its way the crossing takes its full share of the journey: three times the old one and more', () => {
  expect(crossingStart(g, P_EDGE, X_EDGE, [])).toBeCloseTo(P_EDGE - CROSSING, 6);
  // 1440 x 900, a journey of some 1200px: about 450px of scroll, where it took 150
  expect(CROSSING * 1224).toBeGreaterThan(430);
  expect(CROSSING * 1224).toBeLessThan(470);
  expect(crossingStart(g, 0.2, X_EDGE, [])).toBe(0);
});

test('the crossing waits until the sun, halo included, clears the text it must not go under', () => {
  // A headline in the column right of the numeral, level with the sun at rest
  const headline = { left: 850, right: 1340, top: 170, bottom: 640 };
  const from = crossingStart(g, P_EDGE, X_EDGE, [headline]);
  expect(from).toBeGreaterThan(P_EDGE - CROSSING);
  expect(from).toBeLessThan(P_EDGE - CROSSING_MIN);
  for (const { x, y, reach } of crossing(from)) {
    const dx = x - Math.min(Math.max(x, headline.left), headline.right);
    const dy = y - Math.min(Math.max(y, headline.top), headline.bottom);
    expect(Math.hypot(dx, dy)).toBeGreaterThanOrEqual(reach);
  }
  // One step earlier it would have touched it
  const early = crossing(from - 0.005).some(({ x, y, reach }) => {
    const dx = x - Math.min(Math.max(x, headline.left), headline.right);
    const dy = y - Math.min(Math.max(y, headline.top), headline.bottom);
    return Math.hypot(dx, dy) < reach + 8;
  });
  expect(early).toBe(true);
});

test('a text that cannot be cleared leaves the crossing its minimum length', () => {
  const wall = { left: 0, right: 2000, top: 0, bottom: 3000 };
  expect(crossingStart(g, P_EDGE, X_EDGE, [wall])).toBeCloseTo(P_EDGE - CROSSING_MIN, 6);
  expect(crossingStart(g, 0.03, X_EDGE, [wall])).toBe(0);
});

test('the halo is spent well before the far side of the crossing', () => {
  const [from, to] = haloWindow(0.2, 0.6);
  expect(from).toBe(0.2);
  expect(to).toBeCloseTo(0.2 + 0.4 * HALO_FADE, 6);
  expect(to).toBeLessThan(0.6);
});
