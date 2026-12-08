/**
 * The scroll motions that need no library, in plain DOM code (IntersectionObserver and
 * requestAnimationFrame): they run as soon as the page boots, before and without GSAP.
 *   1. the hero numeral counts 01, 02 … 21;
 *   2. the 21 calendar cells come in one after the other;
 *   3. the poster figures count up from 0;
 *   4. the sun travels from the hero to day 21 (sun.ts), once the page is laid out in full.
 * Values are the mockup's (docs/superpowers/specs/assets/2026-12-08-page-c-affiche.html).
 * Never called when the visitor asks for reduced motion.
 */
import { countValue, padStep, parseFigure } from './figures';
import { afterNextFrame } from './schedule';
import { startSun } from './sun';

const STEP_MS = 55;
const COUNT_MS = 900;
const VISIBLE = 0.25;

let readScroll = () => window.scrollY;

/** Lenis animates its own scroll value: once it runs, the sun follows that one. */
export function readScrollFrom(reader: () => number): void {
  readScroll = reader;
}

/**
 * The sun measures the hero and the calendar: it starts when the whole page is laid out
 * (`ready`, see render.ts), after a frame, so that nothing is measured while the script boots.
 */
export function startSunWhen(ready: Promise<void>): void {
  void ready.then(() => afterNextFrame(() => startSun(() => readScroll())));
}

/**
 * 01, 02 … up to the number printed in the HTML, one step every 55 ms. The decorative copies
 * of the numeral ([data-count-mirror], the brick pass of the hero) get each step in the same
 * tick, so the two prints never show different numbers.
 */
function stepCount(el: HTMLElement): void {
  const end = parseFigure(el.textContent ?? '')?.value;
  if (!end || end < 2) return;
  const prints = [el, ...document.querySelectorAll<HTMLElement>('[data-count-mirror]')];
  let step = 0;
  const next = () => {
    step += 1;
    for (const print of prints) print.textContent = padStep(step);
  };
  next();
  const timer = setInterval(() => {
    next();
    if (step >= end) clearInterval(timer);
  }, STEP_MS);
}

function countUp(el: HTMLElement): void {
  const figure = parseFigure(el.dataset.count || el.textContent || '');
  if (!figure) return;
  // "0" is narrower than "13": the figure keeps its final width while it counts, so that
  // nothing next to it moves
  el.style.display = 'inline-block';
  el.style.minWidth = `${el.getBoundingClientRect().width}px`;
  const start = performance.now();
  const frame = (now: number) => {
    const progress = Math.min((now - start) / COUNT_MS, 1);
    el.textContent = `${figure.prefix}${countValue(figure.value, progress)}${figure.suffix}`;
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      el.style.removeProperty('display');
      el.style.removeProperty('min-width');
    }
  };
  frame(start);
}

/** The calendar is hidden by `html.motion` (set by the caller) until it gets `.in`; `.done` ends the cascade. */
function prepareCalendar(calendar: HTMLElement): HTMLElement[] {
  const days = [...calendar.querySelectorAll<HTMLElement>('[data-day]')];
  const rect = calendar.getBoundingClientRect();
  // Already on screen when the script boots (reload, back button): leave it as painted
  if (rect.top < window.innerHeight && rect.bottom > 0) {
    calendar.classList.add('in', 'done');
    return [];
  }
  days.forEach((day, index) => {
    day.style.transitionDelay = `${index * STEP_MS}ms`;
  });
  return days;
}

/** Starts the count, the cascade and the count-ups. */
export function startScrollMotions(): void {
  // The count starts at once, as in the mockup. Measured: it adds no largest-contentful-paint
  // entry (same element, same size in tabular figures), so it does not need to wait.
  const stepped = document.querySelector<HTMLElement>('[data-count-step]');
  if (stepped) stepCount(stepped);

  // The rest measures the page (the calendar's place, the figures' intersections): after the
  // first frame, when the layout is done. Until then the calendar stays as painted.
  afterNextFrame(observeScroll);
}

/** The calendar cascade and the count of the poster figures, each started when it scrolls into view. */
function observeScroll(): void {
  const calendar = document.querySelector<HTMLElement>('[data-calendar]');
  const days = calendar ? prepareCalendar(calendar) : [];
  // From here on the cells of a calendar below the fold wait, hidden, for the cascade
  document.documentElement.classList.add('motion');

  if (!('IntersectionObserver' in window)) {
    calendar?.classList.add('in', 'done');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.target === calendar) {
          calendar.classList.add('in');
          // The delays belong to the cascade: without them the cells answer the pointer at once
          const last = (days.length - 1) * STEP_MS + 600;
          setTimeout(() => {
            days.forEach((day) => day.style.removeProperty('transition-delay'));
            calendar.classList.add('done');
          }, last);
        } else {
          countUp(entry.target as HTMLElement);
        }
      }
    },
    { threshold: VISIBLE },
  );
  if (calendar && !calendar.classList.contains('in')) observer.observe(calendar);
  document
    .querySelectorAll<HTMLElement>('[data-count]:not([data-count-step])')
    .forEach((el) => observer.observe(el));
}
