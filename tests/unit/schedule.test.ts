import { afterEach, expect, test, vi } from 'vitest';
import { afterNextFrame, onFirstInteraction, onIdle, whenScrollRests } from '../../src/scripts/motion/schedule';

afterEach(() => vi.unstubAllGlobals());

test('onFirstInteraction fires once, on the first of wheel, touchstart, pointerdown or keydown', () => {
  const target = new EventTarget();
  const add = vi.spyOn(target, 'addEventListener');
  vi.stubGlobal('window', target);
  const cb = vi.fn();
  onFirstInteraction(cb);

  expect(add.mock.calls.map(([type]) => type)).toEqual(['wheel', 'touchstart', 'pointerdown', 'keydown']);
  expect(add.mock.calls.every(([, , options]) => (options as AddEventListenerOptions).passive === true)).toBe(true);
  expect(cb).not.toHaveBeenCalled();

  target.dispatchEvent(new Event('touchstart'));
  target.dispatchEvent(new Event('wheel'));
  target.dispatchEvent(new Event('keydown'));
  expect(cb).toHaveBeenCalledTimes(1);
});

test('a scroll is not an interaction: the browser scrolls by itself to an anchor or on a reload', () => {
  const target = new EventTarget();
  vi.stubGlobal('window', target);
  const cb = vi.fn();
  onFirstInteraction(cb);
  target.dispatchEvent(new Event('scroll'));
  target.dispatchEvent(new Event('scroll'));
  expect(cb).not.toHaveBeenCalled();
  target.dispatchEvent(new Event('wheel'));
  expect(cb).toHaveBeenCalledTimes(1);
});

test('whenScrollRests waits for the end of a scroll in progress, then runs once', () => {
  vi.useFakeTimers();
  const target = new EventTarget();
  vi.stubGlobal('window', target);
  const cb = vi.fn();
  whenScrollRests(cb, 160);

  // The browser is still on its way to the anchor: a scroll event every 100 ms
  for (let i = 0; i < 5; i++) {
    vi.advanceTimersByTime(100);
    target.dispatchEvent(new Event('scroll'));
  }
  expect(cb).not.toHaveBeenCalled();
  vi.advanceTimersByTime(159);
  expect(cb).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(cb).toHaveBeenCalledTimes(1);

  // Later scrolls are the visitor's: nothing runs twice
  target.dispatchEvent(new Event('scroll'));
  vi.advanceTimersByTime(500);
  expect(cb).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('whenScrollRests runs after the quiet time on a page that does not scroll', () => {
  vi.useFakeTimers();
  vi.stubGlobal('window', new EventTarget());
  const cb = vi.fn();
  whenScrollRests(cb, 160);
  vi.advanceTimersByTime(160);
  expect(cb).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('onIdle waits for the load, then for an idle moment', () => {
  const target = new EventTarget() as EventTarget & { requestIdleCallback?: unknown };
  const idle = vi.fn((run: () => void) => run());
  target.requestIdleCallback = idle;
  vi.stubGlobal('window', target);
  vi.stubGlobal('document', { readyState: 'loading' });
  const cb = vi.fn();
  onIdle(cb, 1500);

  expect(cb).not.toHaveBeenCalled();
  target.dispatchEvent(new Event('load'));
  expect(idle).toHaveBeenCalledWith(cb, { timeout: 1500 });
  expect(cb).toHaveBeenCalledTimes(1);
});

test('onIdle falls back to a timer where requestIdleCallback is missing (Safari)', () => {
  vi.useFakeTimers();
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', { readyState: 'complete' });
  const cb = vi.fn();
  onIdle(cb);
  expect(cb).not.toHaveBeenCalled();
  vi.runAllTimers();
  expect(cb).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('afterNextFrame waits for the frame, then leaves it: the callback runs once the frame is rendered', () => {
  vi.useFakeTimers();
  const frames: Array<() => void> = [];
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => frames.push(run));
  const cb = vi.fn();
  afterNextFrame(cb);

  expect(frames).toHaveLength(1);
  frames[0]();
  // Still inside the frame callback, before the browser has rendered
  expect(cb).not.toHaveBeenCalled();
  vi.runAllTimers();
  expect(cb).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});
