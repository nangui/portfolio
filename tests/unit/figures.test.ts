import { expect, test } from 'vitest';
import { countValue, padStep, parseFigure } from '../../src/scripts/motion/figures';

test('parseFigure', () => {
  expect(parseFigure('−60 %')).toEqual({ prefix: '−', value: 60, suffix: ' %' });
  expect(parseFigure('13')).toEqual({ prefix: '', value: 13, suffix: '' });
  expect(parseFigure('38/40')).toBeNull();
  expect(parseFigure('Sénégal')).toBeNull();
});

test('parseFigure ignores the white space around a figure', () => {
  expect(parseFigure('\n  21\n')).toEqual({ prefix: '', value: 21, suffix: '' });
});

test('countValue', () => {
  expect(countValue(21, 0)).toBe(0);
  expect(countValue(21, 1)).toBe(21);
  expect(countValue(21, 0.5)).toBeGreaterThan(10);
});

test('countValue eases out (cubic) and stays within 0 and the target', () => {
  expect(countValue(60, 0.5)).toBe(Math.round(60 * 0.875));
  expect(countValue(60, -1)).toBe(0);
  expect(countValue(60, 2)).toBe(60);
});

test('padStep writes the hero count on two digits', () => {
  expect(padStep(1)).toBe('01');
  expect(padStep(9)).toBe('09');
  expect(padStep(21)).toBe('21');
});
