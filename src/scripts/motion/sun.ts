/**
 * « 21 levers de soleil »: the hero sun leaves the "1", crosses the sky while the page scrolls
 * and comes to rest on day 21 of the calendar. One element in page coordinates, moved with
 * `transform` only, written at most once per frame. With a mouse it also leans a few pixels
 * towards the pointer.
 *
 * The first half of this file is the route, as pure functions (tests/unit/sun.test.ts); the
 * second half measures the page and drives the element. Never started under reduced motion:
 * the hero then keeps its own still disc, and day 21 a small still one (CSS).
 */
import { afterNextFrame } from './schedule';

export type SunKey = [progress: number, x: number];

/** Everything the route needs. x and y are page coordinates, *Y on screen, d diameters. */
export type SunGeometry = {
  /** Centre and diameter at rest, behind the "1" of the hero */
  ax: number;
  ay: number;
  d0: number;
  /** Centre and diameter docked in day 21 */
  bx: number;
  by: number;
  d1: number;
  /** Height on screen at the top of the arc, and where day 21 meets the sun */
  zenithY: number;
  dockY: number;
  /** Scroll distance over which the sun goes from the hero to day 21 */
  travel: number;
  /** Horizontal route: x at given progresses, eased from one to the next */
  keys: SunKey[];
  /** The halo is whole up to the first progress and gone at the second (default: always whole) */
  halo?: [from: number, to: number];
};

/** Reach of the halo from the centre of the sun, in diameters (poster.css: inset -30%) */
export const HALO_REACH = 0.8;

/** The share of the journey spent rising: the rest is the way down to day 21 */
const ZENITH_AT = 0.45;
/** How far the sun leans towards the mouse, in px, at rest in the hero */
export const FOLLOW_PX = 12;

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Height of the sun on screen: it rises from where the hero has it, then comes down on day 21 */
export function sunScreenY(g: SunGeometry, p: number): number {
  return p <= ZENITH_AT
    ? mix(g.ay, g.zenithY, smooth(p / ZENITH_AT))
    : mix(g.zenithY, g.dockY, smooth((p - ZENITH_AT) / (1 - ZENITH_AT)));
}

/** Size along the way, as a factor of the hero disc: it shrinks early, then settles */
export function sunScale(g: SunGeometry, p: number): number {
  return mix(1, g.d1 / g.d0, 1 - (1 - p) ** 2.4);
}

export function sunX(keys: SunKey[], p: number): number {
  let i = 1;
  while (i < keys.length - 1 && p > keys[i][0]) i++;
  const [p0, x0] = keys[i - 1];
  const [p1, x1] = keys[i];
  return mix(x0, x1, smooth(clamp((p - p0) / (p1 - p0 || 1), 0, 1)));
}

/** Progress at which a line of the page (pageY) is level with the centre of the sun */
export function sunProgressAt(g: SunGeometry, pageY: number): number {
  let p = (pageY - g.dockY) / g.travel;
  for (let i = 0; i < 4; i++) p = (pageY - sunScreenY(g, clamp(p, 0, 1))) / g.travel;
  return p;
}

/**
 * Where the sun is for a scroll position: centre on the page and scale. At both ends it does
 * not depend on the scroll: the page itself carries it, pixel for pixel with the "1" or day 21.
 */
export function sunAt(g: SunGeometry, scroll: number): { p: number; x: number; y: number; s: number } {
  const p = clamp(scroll / g.travel, 0, 1);
  return { p, x: sunX(g.keys, p), y: sunScreenY(g, p) + p * g.travel, s: sunScale(g, p) };
}

/** Adds a key to a route if it comes after the last one and before the end */
export function addKey(keys: SunKey[], p: number, x: number): void {
  if (p > keys[keys.length - 1][0] + 0.02 && p < 0.995) keys.push([p, x]);
}

/** Centre of the sun on the page at a progress */
export const sunPageY = (g: SunGeometry, p: number): number => sunScreenY(g, p) + p * g.travel;

/** Opacity of the halo: it is spent by the time the sun reaches text it could not sit behind */
export function sunHalo(g: SunGeometry, p: number): number {
  if (!g.halo) return 1;
  const [from, to] = g.halo;
  return clamp((to - p) / (to - from || 1), 0, 1);
}

/** First progress, in steps of 0.005, at which `test` holds; 1 if it never does */
export function firstProgress(test: (p: number) => boolean, from = 0): number {
  for (let i = Math.ceil(from * 200); i <= 200; i++) if (test(i / 200)) return i / 200;
  return 1;
}

// ---------------------------------------------------------------------------------------

/** Starts the sun. `readScroll` is the scroll position to follow (Lenis has its own). */
export function startSun(readScroll: () => number): void {
  const root = document.documentElement;
  const sun = document.querySelector<HTMLElement>('[data-sun]');
  const rest = document.querySelector<HTMLElement>('[data-poster-sun]');
  const dock = document.querySelector<HTMLElement>('[data-sun-dock]');
  const calendar = document.querySelector<HTMLElement>('[data-calendar]');
  if (!sun || !rest || !dock || !calendar) return;
  const head = calendar.parentElement?.querySelector<HTMLElement>('.head');
  const copy = document.querySelector<HTMLElement>('.hero-copy');
  const halo = sun.querySelector<HTMLElement>('[data-sun-halo]');
  const bar = document.querySelector<HTMLElement>('.site-nav');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const g: SunGeometry = { ax: 0, ay: 0, d0: 1, bx: 0, by: 0, d1: 1, zenithY: 0, dockY: 0, travel: 1, keys: [[0, 0], [1, 0]] };

  const centre = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX + r.width / 2, y: r.top + window.scrollY + r.height / 2, d: r.width };
  };
  /** The box of the text itself: a block is as wide as its column, its words are not */
  const textBox = (el: Element) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };

  function measure(): void {
    const a = centre(rest!);
    const b = centre(dock!);
    if (!a.d || !b.d) return;
    Object.assign(g, { ax: a.x, ay: a.y, d0: a.d, bx: b.x, by: b.y, d1: b.d });
    sun!.style.setProperty('--d', `${a.d}px`);
    // The layer ends under day 21: nothing of the sun is ever drawn lower
    sun!.parentElement!.style.height = `${Math.ceil(b.y + a.d)}px`;
    const vh = window.innerHeight;
    const barBottom = bar ? bar.getBoundingClientRect().height : 0;
    const cal = calendar!.getBoundingClientRect();
    const calTop = cal.top + window.scrollY;
    // Day 21 meets the sun with the whole calendar on screen above it when there is room, and
    // never lower than the last third of the window
    g.dockY = clamp(barBottom + 20 + (b.y - calTop), barBottom + b.d, 0.72 * vh);
    // The top of the arc: under the bar, and never lower than where the hero has the sun
    const dz = a.d * sunScale(g, ZENITH_AT);
    g.zenithY = Math.min(a.y, g.dockY, Math.max(barBottom + dz / 2 + 16, 0.2 * vh));
    g.travel = Math.max(1, Math.min(b.y - g.dockY, root.scrollHeight - vh));

    // The route. Ochre behind sand, cream or brick text cannot be read, so the sun never goes
    // under such text:
    //   1. it stays where the hero has it, behind the numeral, until the hero's copy (brick
    //      kicker and headline) has scrolled above it, halo included;
    //   2. it then crosses to the right at the top of its arc, over the hero's foot (ink, which
    //      reads on ochre), the woven band and the empty top of the 21 days, and is in the
    //      margin right of the calendar before the title of the 21 days is level with it.
    //      The halo fades along that crossing: from there on the sun is the disc alone;
    //   3. it goes down in the margin, outside the calendar, and enters day 21, the last cell of
    //      the last column, from the side, once it is level with it.
    const size = (p: number) => g.d0 * sunScale(g, p);
    const at = (pageY: number) => clamp(sunProgressAt(g, pageY), 0, 1);
    const edge = (p: number) => cal.right + window.scrollX + size(p) / 2 + 4;
    const PAD = 8;

    let pHold = 0;
    if (copy) {
      const box = copy.getBoundingClientRect();
      // A copy with a ground of its own (small screens) hides the sun: nothing to wait for
      const bare = /\b0\)$|transparent/.test(getComputedStyle(copy).backgroundColor);
      const copyBottom = box.bottom + window.scrollY;
      if (bare) pHold = firstProgress((p) => sunPageY(g, p) - size(p) * HALO_REACH >= copyBottom + PAD);
    }
    let pEdge = at(calTop - b.d);
    if (head) {
      const tops = [...head.children].map((el) => textBox(el).top + window.scrollY);
      const headTop = Math.min(...tops);
      // The last progress at which the disc is still wholly above the head of the 21 days
      const past = firstProgress((p) => sunPageY(g, p) + size(p) / 2 + PAD > headTop);
      pEdge = Math.max(0.02, past - 0.005);
    }
    // Not enough of the journey between the two: the crossing keeps a minimum length
    if (pHold > pEdge - 0.06) pHold = Math.max(0, pEdge - 0.06);
    g.halo = [pHold, pEdge];

    const keys: SunKey[] = [[0, a.x]];
    if (pHold > 0) keys.push([pHold, a.x]);
    addKey(keys, pEdge, edge(pEdge));
    const pLast = at(b.y - b.d * 0.45);
    addKey(keys, pLast, edge(pLast));
    keys.push([1, b.x]);
    g.keys = keys;
  }

  // Pointer follow: a damped spring towards an offset of FOLLOW_PX at most
  const target = { x: 0, y: 0 };
  const offset = { x: 0, y: 0, vx: 0, vy: 0 };
  const pointer = { x: 0, y: 0, inside: false };
  let queued = false;
  let last = 0;

  function frame(now: number): void {
    queued = false;
    const dt = Math.min(48, now - last || 16.7);
    last = now;
    const scroll = readScroll();
    const { p, x, y, s } = sunAt(g, scroll);

    const amp = finePointer.matches ? FOLLOW_PX * mix(1, 0.35, p) : 0;
    if (amp && pointer.inside) {
      const dx = pointer.x + window.scrollX - x;
      const dy = pointer.y + scroll - y;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = amp * Math.min(1, dist / (0.3 * window.innerWidth));
      target.x = (dx / dist) * pull;
      target.y = (dy / dist) * pull;
    } else {
      target.x = target.y = 0;
    }
    // A soft spring, integrated in 4 ms steps: the same at 60 and at 120 Hz
    for (let t = dt; t > 0; t -= 4) {
      const h = Math.min(4, t) / 1000;
      offset.vx += ((target.x - offset.x) * 60 - offset.vx * 11) * h;
      offset.vy += ((target.y - offset.y) * 60 - offset.vy * 11) * h;
      offset.x += offset.vx * h;
      offset.y += offset.vy * h;
    }
    const moving =
      Math.abs(target.x - offset.x) + Math.abs(target.y - offset.y) > 0.02 ||
      Math.abs(offset.vx) + Math.abs(offset.vy) > 0.5;
    if (!moving) {
      offset.x = target.x;
      offset.y = target.y;
      offset.vx = offset.vy = 0;
    }

    const tx = x - g.d0 / 2 + offset.x;
    const ty = y - g.d0 / 2 + offset.y;
    if (halo) halo.style.opacity = sunHalo(g, p).toFixed(3);
    sun!.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
    root.dataset.sun = p === 0 ? 'rest' : p === 1 ? 'docked' : 'travel';
    if (moving) request();
    else last = 0;
  }
  function request(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  /** Measures, then shows the travelling sun in place of the hero's own disc */
  function layout(): void {
    measure();
    if (g.d0 <= 1) return;
    root.classList.add('sun-live');
    request();
  }

  const passive = { passive: true } as const;
  window.addEventListener('scroll', request, passive);
  if (finePointer.matches) {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.inside = true;
        request();
      },
      passive,
    );
    const leave = () => {
      pointer.inside = false;
      request();
    };
    root.addEventListener('pointerleave', leave, passive);
    window.addEventListener('blur', leave, passive);
  }
  // The page changes height when the fonts arrive, when the window is resized, when the
  // diagram is unfolded: measured again after the frame that follows, never inside it
  let pending = false;
  const remeasure = () => {
    if (pending) return;
    pending = true;
    afterNextFrame(() => {
      pending = false;
      layout();
    });
  };
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  window.addEventListener('resize', remeasure, passive);
  layout();
}
