import { afterEach, expect, test, vi } from 'vitest';
import { onFirstInteraction, onIdle } from '../../src/scripts/motion/schedule';

afterEach(() => vi.unstubAllGlobals());

test('onFirstInteraction fires once, on the first of scroll, pointerdown, touchstart or keydown', () => {
  const target = new EventTarget();
  const add = vi.spyOn(target, 'addEventListener');
  vi.stubGlobal('window', target);
  const cb = vi.fn();
  onFirstInteraction(cb);

  expect(add.mock.calls.map(([type]) => type)).toEqual(['scroll', 'pointerdown', 'touchstart', 'keydown']);
  expect(add.mock.calls.every(([, , options]) => (options as AddEventListenerOptions).passive === true)).toBe(true);
  expect(cb).not.toHaveBeenCalled();

  target.dispatchEvent(new Event('touchstart'));
  target.dispatchEvent(new Event('scroll'));
  target.dispatchEvent(new Event('keydown'));
  expect(cb).toHaveBeenCalledTimes(1);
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
