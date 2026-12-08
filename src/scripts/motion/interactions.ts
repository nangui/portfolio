/**
 * The micro-interactions that need GSAP, loaded by boot.ts after the first paint (when idle on a
 * computer, at the first interaction on a touch screen) and never under reduced motion:
 *   1. [data-magnetic]    buttons lean up to 8 px towards the pointer and spring back;
 *   2. the sun cursor     a decorative disc that follows a mouse, never the system cursor;
 *   3. [data-reveal]      headlines come in word by word (SplitText) when they scroll into view;
 *   6. [data-poster-band] the woven bands slide while the page scrolls, with its speed (Lenis),
 *                         and stand still when it does not: no motion the visitor did not start.
 * Elsewhere: 4 and 5 ([data-count], [data-day]) are in light.ts and run without GSAP, the hover
 * of a day cell is CSS (Days21.astro), and 7 ([data-copy-email]) is in copy.ts.
 */
import type Lenis from 'lenis';
import { onVisibilityChange } from '../../utils/pageVisibility';
import { readScrollFrom } from './light';

type Gsap = typeof import('gsap').gsap;
type ScrollTriggerPlugin = typeof import('gsap/ScrollTrigger').ScrollTrigger;
type SplitTextPlugin = typeof import('gsap/SplitText').SplitText;

export type InteractionOptions = {
  /** The Lenis class. Without it the page keeps the native scroll and the bands stand still. */
  Lenis?: typeof Lenis;
};

const MAGNETIC_MAX = 8;
/** At full speed a band slides by one tile in 14 s / 8 */
const BAND_TILE_MS = 14000;
const BAND_MAX_SPEED = 8;
/** Under this the band is at rest: nothing is written any more */
const BAND_REST = 0.01;
const SCROLL_KEYS = new Set(['End', 'Home', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', ' ']);

export function initInteractions(
  gsap: Gsap,
  ScrollTrigger: ScrollTriggerPlugin,
  SplitText: SplitTextPlugin,
  options: InteractionOptions = {},
): () => void {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const cleanups: Array<() => void> = [];
  const listen = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement | Document,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => {
    target.addEventListener(type, handler as EventListener, { passive: true });
    cleanups.push(() => target.removeEventListener(type, handler as EventListener));
  };
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Smooth scroll. Lenis moves the real scroll position, so the keyboard, anchors, the
  // scrollbar and find-in-page keep working; touch scrolling stays native.
  let lenis: Lenis | undefined;
  if (options.Lenis) {
    const instance = new options.Lenis({ autoRaf: false, anchors: true });
    lenis = instance;
    instance.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    readScrollFrom(() => instance.scroll);
    // A key that scrolls (End, Page Down, Space…) pressed while a wheel scroll is still easing:
    // Lenis lets go at once, otherwise it would pull the page back to where the wheel was going
    listen(document, 'keydown', (event) => {
      if (SCROLL_KEYS.has(event.key) && instance.isScrolling === 'smooth') instance.reset();
    });
    cleanups.push(() => {
      gsap.ticker.remove(raf);
      readScrollFrom(() => window.scrollY);
      instance.destroy();
    });
  }

  // 1. Magnetic buttons. They move with the `translate` property (two CSS variables), so the
  // hover and focus transforms of the buttons, and their focus ring, are left alone.
  if (finePointer) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      listen(el, 'pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        gsap.to(el, {
          '--mx': `${gsap.utils.clamp(-1, 1, dx) * MAGNETIC_MAX}px`,
          '--my': `${gsap.utils.clamp(-1, 1, dy) * MAGNETIC_MAX}px`,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: true,
        });
      });
      listen(el, 'pointerleave', () => {
        gsap.to(el, { '--mx': '0px', '--my': '0px', duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true });
      });
      cleanups.push(() => {
        gsap.killTweensOf(el);
        el.style.removeProperty('--mx');
        el.style.removeProperty('--my');
      });
    });
  }

  // 2. Sun cursor. A decoration that trails the mouse: the system cursor is never hidden. It
  // steps aside over form fields and as soon as the keyboard is used, so it cannot sit on a
  // focus ring.
  if (finePointer) {
    const cursor = document.createElement('div');
    cursor.className = 'sun-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.append(cursor);
    gsap.set(cursor, { xPercent: -50, yPercent: -50 });
    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
    let placed = false;
    listen(document, 'pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (!placed) {
        placed = true;
        gsap.set(cursor, { x: event.clientX, y: event.clientY });
      }
      moveX(event.clientX);
      moveY(event.clientY);
      const target = event.target instanceof Element ? event.target : null;
      const overField = Boolean(target?.closest('input, textarea, select, [contenteditable]'));
      cursor.classList.toggle('is-on', !overField);
      cursor.classList.toggle('is-over', Boolean(target?.closest('a, button, summary')));
    });
    listen(document, 'keydown', () => cursor.classList.remove('is-on'));
    listen(document.documentElement, 'pointerleave', () => cursor.classList.remove('is-on'));
    cleanups.push(() => {
      gsap.killTweensOf(cursor);
      cursor.remove();
    });
  }

  // 3. Headline reveal. Only headlines still below the screen are split: what is already
  // visible never blinks. SplitText keeps the sentence for screen readers (aria-label on the
  // headline, the words hidden), and the original markup is put back when the words have landed.
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((heading) => {
    if (heading.getBoundingClientRect().top < window.innerHeight) return;
    const split = SplitText.create(heading, { type: 'words', aria: 'auto' });
    const tween = gsap.from(split.words, {
      yPercent: 60,
      autoAlpha: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.05,
      scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
      onComplete: () => split.revert(),
    });
    cleanups.push(() => {
      tween.scrollTrigger?.kill();
      tween.kill();
      split.revert();
    });
  });

  // 6. Woven bands. They slide with the scroll and only with it: at rest they are still, so
  // nothing on the page moves by itself for more than a moment (WCAG 2.2.2). --band-speed is
  // the current multiplier, --band-shift the position in the tile (0 to 1); both are set on
  // the bands, not on the page.
  const bands = [...document.querySelectorAll<HTMLElement>('[data-poster-band]')];
  if (bands.length > 0 && 'IntersectionObserver' in window) {
    const onScreen = new Set<HTMLElement>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const band = entry.target as HTMLElement;
        if (entry.isIntersecting) onScreen.add(band);
        else onScreen.delete(band);
      }
    });
    bands.forEach((band) => observer.observe(band));
    let shift = 0;
    let speed = 0;
    const slide = (_time: number, deltaMs: number) => {
      const target = Math.min(Math.abs(lenis?.velocity ?? 0) / 6, BAND_MAX_SPEED);
      if (target < BAND_REST && speed < BAND_REST) return;
      speed += (target - speed) * 0.08;
      shift = (shift + (Math.min(deltaMs, 100) / BAND_TILE_MS) * speed) % 1;
      for (const band of onScreen) {
        band.style.setProperty('--band-shift', shift.toFixed(4));
        band.style.setProperty('--band-speed', speed.toFixed(1));
      }
    };
    gsap.ticker.add(slide);
    cleanups.push(() => {
      gsap.ticker.remove(slide);
      observer.disconnect();
      bands.forEach((band) => {
        band.style.removeProperty('--band-shift');
        band.style.removeProperty('--band-speed');
      });
    });
  }

  // Nothing runs in a hidden tab
  const stopWatching = onVisibilityChange((visible) => {
    if (visible) {
      gsap.globalTimeline.resume();
      gsap.ticker.wake();
    } else {
      gsap.globalTimeline.pause();
      gsap.ticker.sleep();
    }
  });
  if (stopWatching) cleanups.push(stopWatching);

  ScrollTrigger.refresh();
  return () => {
    cleanups.forEach((cleanup) => cleanup());
    cleanups.length = 0;
  };
}
