import { describe, expect, test } from 'vitest';
import { contrastRatio, palette, textPairs } from '../../src/design/palette';

describe('palette', () => {
  test('contrastRatio follows WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
  });

  test.each(textPairs)('$fg on $bg meets AA', ({ fg, bg, large }) => {
    expect(contrastRatio(palette[fg], palette[bg])).toBeGreaterThanOrEqual(large ? 3 : 4.5);
  });

  test('cream text on ochre is never listed', () => {
    expect(textPairs.some((p) => p.fg === 'cream' && p.bg === 'ochre')).toBe(false);
  });
});
