export type SiteConfig = {
  name: string;
  email: string;
  bookingUrl: string | null;
  /** null renders nothing; never invent a date */
  availability: string | null;
  linkedin: string;
  github: string;
};

export const site: SiteConfig = {
  name: 'Adonai Nangui',
  email: 'adonainangui03@gmail.com',
  // The 30-minute discovery call. With null, the booking buttons open a prefilled e-mail instead
  bookingUrl: 'https://cal.com/adonai-nangui/appel-decouverte-30-min',
  availability: 'Part-time from January 2027',
  linkedin: 'https://linkedin.com/in/adonai-nangui',
  github: 'https://github.com/nangui',
};

const mail = {
  subject: 'Web project — getting in touch',
  body: [
    'Hello Adonai,',
    '',
    'Here is my project:',
    '- What I want to do:',
    '- By when:',
    '- Budget:',
    '- My company or website:',
    '',
    'Thank you.',
  ],
};

/** The e-mail that asks for scope, deadline and budget: it filters enquiries without posting a price */
export function projectMailHref(config: SiteConfig = site): string {
  return `mailto:${config.email}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body.join('\n'))}`;
}

export function bookingHref(config: SiteConfig = site): string {
  return config.bookingUrl ?? projectMailHref(config);
}
