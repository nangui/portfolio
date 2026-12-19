import { describe, expect, test } from 'vitest';
import { bookingHref, projectMailHref, site } from '../../src/config/site';

describe('contact links', () => {
  test('the call goes to the booking page', () => {
    expect(bookingHref()).toBe(site.bookingUrl);
  });

  test('without a booking page, the call becomes a prefilled e-mail', () => {
    expect(bookingHref({ ...site, bookingUrl: null })).toMatch(/^mailto:/);
  });

  test('the e-mail asks for scope, deadline and budget', () => {
    const body = decodeURIComponent(projectMailHref());
    for (const line of ['What I want to do', 'By when', 'Budget']) expect(body).toContain(line);
  });
});
