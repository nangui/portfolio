/**
 * « 21 levers de soleil »: the hero sun leaves the "1", crosses the sky while the page scrolls
 * and comes to rest on day 21 of the calendar. One element in page coordinates, moved with
 * `transform` only, written at most once per frame. With a mouse it also leans a few pixels
 * towards the pointer. Its halo breathes for ten seconds when it appears: a button next to the
 * hero sun pauses it for as long as it lasts (WCAG 2.2.2).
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

/** A box of text on the page that the sun must not go under */
export type SunBox = { left: number; right: number; top: number; bottom: number };

/** The crossing takes this share of the journey when the page lets it, and never less than MIN */
export const CROSSING = 0.37;
export const CROSSING_MIN = 0.06;
/** The share of the crossing over which the halo fades: it is spent well before the far side */
export const HALO_FADE = 0.6;
/** Under this opacity the halo no longer counts as ochre under a text */
const HALO_SPENT = 0.05;

/** The halo of a crossing that starts at `from` and ends at `to` */
export const haloWindow = (from: number, to: number): [number, number] => [from, from + (to - from) * HALO_FADE];

/**
 * Where the crossing starts: the earliest progress, at most CROSSING before its end `pEdge`,
 * from which the sun reaches `xEdge` without ever touching one of the `avoid` boxes, its halo
 * included for as long as it shows. If there is none, the crossing keeps its minimum length.
 */
export function crossingStart(g: SunGeometry, pEdge: number, xEdge: number, avoid: SunBox[], pad = 8): number {
  const latest = Math.max(0, pEdge - CROSSING_MIN);
  const clear = (from: number): boolean => {
    const lit = { ...g, halo: haloWindow(from, pEdge) };
    const keys: SunKey[] = [[from, g.ax], [pEdge, xEdge]];
    for (let p = from; p <= pEdge; p += 0.005) {
      const x = sunX(keys, p);
      const y = sunPageY(g, p);
      const reach = g.d0 * sunScale(g, p) * (sunHalo(lit, p) > HALO_SPENT ? HALO_REACH : 0.5) + pad;
      for (const box of avoid) {
        if (Math.hypot(x - clamp(x, box.left, box.right), y - clamp(y, box.top, box.bottom)) < reach) return false;
      }
    }
    return true;
  };
  for (let from = Math.max(0, pEdge - CROSSING); from < latest; from += 0.005) if (clear(from)) return from;
  return latest;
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
  const avoid = [...document.querySelectorAll<HTMLElement>('[data-sun-avoid]')];
  const pause = document.querySelector<HTMLButtonElement>('[data-sun-pause]');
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
    //   1. it rises where the hero has it, behind the numeral, until the brick kicker and the
    //      headline of the hero ([data-sun-avoid]) are far enough above it, halo included;
    //   2. it then crosses to the right, slowly (CROSSING, about a third of the journey): under
    //      the paragraph and the buttons of the hero and over its foot (ink and indigo, which
    //      read on ochre, and buttons with a ground of their own), the woven band and the empty
    //      top of the 21 days, and is in the margin right of the calendar before the title of
    //      the 21 days is level with it. The halo fades over the first part of that crossing:
    //      from there on the sun is the disc alone;
    //   3. it goes down in the margin, outside the calendar, and enters day 21, the last cell of
    //      the last column, from the side, once it is level with it.
    const size = (p: number) => g.d0 * sunScale(g, p);
    const at = (pageY: number) => clamp(sunProgressAt(g, pageY), 0, 1);
    const edge = (p: number) => cal.right + window.scrollX + size(p) / 2 + 4;
    const PAD = 8;

    let pEdge = at(calTop - b.d);
    if (head) {
      const tops = [...head.children].map((el) => textBox(el).top + window.scrollY);
      const headTop = Math.min(...tops);
      // The last progress at which the disc is still wholly above the head of the 21 days
      const past = firstProgress((p) => sunPageY(g, p) + size(p) / 2 + PAD > headTop);
      pEdge = Math.max(0.02, past - 0.005);
    }
    // A copy with a ground of its own (small screens) hides the sun: nothing to wait for
    const bare = copy ? /\b0\)$|transparent/.test(getComputedStyle(copy).backgroundColor) : false;
    let pHold = 0;
    if (bare) {
      const boxes = avoid.map((el) => {
        const r = textBox(el);
        return { left: r.left + window.scrollX, right: r.right + window.scrollX, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
      });
      pHold = crossingStart(g, pEdge, edge(pEdge), boxes, PAD);
    }
    // Behind an opaque copy the halo lasts the whole crossing, as it always did
    g.halo = bare ? haloWindow(pHold, pEdge) : [pHold, pEdge];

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
  /** The visitor has paused the sun: its halo holds still and it no longer leans to the pointer */
  let paused = false;

  function frame(now: number): void {
    queued = false;
    const dt = Math.min(48, now - last || 16.7);
    last = now;
    const scroll = readScroll();
    const { p, x, y, s } = sunAt(g, scroll);

    const amp = finePointer.matches ? FOLLOW_PX * mix(1, 0.35, p) : 0;
    if (amp && pointer.inside && !paused) {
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
  /**
   * The pause button of the hero. The halo breathes from the moment the sun shows (poster.css,
   * html.sun-live): the button is there for as long as it does, and goes when it has ended.
   * The end is final (html.sun-rested): a layer hidden and shown again, by a print or by reduced
   * motion turned on and off, would otherwise breathe again with no button to pause it.
   */
  function offerPause(): void {
    if (!pause || !halo || !pause.hidden || halo.getAnimations().length === 0) return;
    // The page opens further down, where the halo has faded: nothing to see, nothing to pause
    if (sunHalo(g, sunAt(g, readScroll()).p) <= HALO_SPENT) {
      root.classList.add('sun-rested');
      return;
    }
    const show = () => {
      // The label is the state, alone: said once by a screen reader
      pause.toggleAttribute('data-paused', paused);
      pause.setAttribute('aria-label', (paused ? pause.dataset.labelResume : pause.dataset.labelPause) ?? '');
    };
    const toggle = () => {
      paused = !paused;
      root.classList.toggle('sun-paused', paused);
      show();
      request();
    };
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      pause.removeEventListener('click', toggle);
      paused = false;
      root.classList.remove('sun-paused');
      root.classList.add('sun-rested');
      show();
      const hide = () => {
        pause.hidden = true;
        pause.removeAttribute('aria-disabled');
      };
      // Never taken away from under the keyboard: it stays, disabled, with its focus ring, and
      // goes when the focus has left it
      if (pause.matches(':focus')) {
        pause.setAttribute('aria-disabled', 'true');
        pause.addEventListener('blur', hide, { once: true });
      } else hide();
    };
    pause.addEventListener('click', toggle);
    halo.addEventListener('animationend', end, { once: true });
    halo.addEventListener('animationcancel', end, { once: true });
    // The layer is hidden for a print and under reduced motion (poster.css). A breathing that
    // had not begun yet is cut without a word: said here, so that the end never depends on it
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    still.addEventListener('change', () => still.matches && end());
    window.addEventListener('beforeprint', end, { once: true });
    show();
    pause.hidden = false;
  }
  /** Measures, then shows the travelling sun in place of the hero's own disc */
  function layout(): void {
    measure();
    if (g.d0 <= 1) return;
    if (!root.classList.contains('sun-live')) {
      root.classList.add('sun-live');
      offerPause();
    }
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
