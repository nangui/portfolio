import { describe, expect, test } from 'vitest';
import { site, bookingHref, availabilityText } from '../../src/config/site';

describe('site settings', () => {
  test('falls back to a prefilled email when there is no booking link', () => {
    const href = bookingHref('fr', { ...site, bookingUrl: null });
    expect(href.startsWith('mailto:adonainangui03@gmail.com?subject=')).toBe(true);
    expect(decodeURIComponent(href)).toContain('Budget envisagé');
  });
  test('uses the booking link when there is one', () => {
    expect(bookingHref('fr', { ...site, bookingUrl: 'https://cal.example/30' })).toBe('https://cal.example/30');
  });
  test('english fallback is written in english', () => {
    expect(decodeURIComponent(bookingHref('en', { ...site, bookingUrl: null }))).toContain('Budget');
  });
  test('empty availability renders nothing', () => {
    expect(availabilityText('fr', { ...site, availability: { fr: null, en: null } })).toBeNull();
    expect(availabilityText('fr', { ...site, availability: { fr: '  ', en: null } })).toBeNull();
  });
  test('availability text is trimmed and per locale', () => {
    expect(availabilityText('en', { ...site, availability: { fr: 'x', en: ' open ' } })).toBe('open');
  });
});
