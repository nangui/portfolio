import type { Locale } from '../i18n/config';

export type SiteConfig = {
  email: string;
  bookingUrl: string | null;
  availability: Record<Locale, string | null>;
  newsletterUrl: string | null;
  linkedin: string;
  github: string;
};

export const site: SiteConfig = {
  email: 'adonainangui03@gmail.com',
  // The 30-minute discovery call. With null, the booking buttons open a prefilled e-mail instead
  bookingUrl: 'https://cal.com/adonai-nangui/appel-decouverte-30-min',
  // null renders nothing; never invent a date
  availability: { fr: 'janvier 2027', en: 'January 2027' },
  newsletterUrl: null,
  linkedin: 'https://linkedin.com/in/adonai-nangui',
  github: 'https://github.com/nangui',
};


const mail: Record<Locale, { subject: string; body: string[] }> = {
  fr: {
    subject: 'Projet web — prise de contact',
    body: [
      'Bonjour Adonai,',
      '',
      'Voici mon projet :',
      '- Ce que je veux faire :',
      '- Pour quand :',
      '- Budget envisagé :',
      '- Mon entreprise ou mon site :',
      '',
      'Merci.',
    ],
  },
  en: {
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
  },
};

/** The e-mail that asks for scope, deadline and budget: it filters enquiries without posting a price */
export function projectMailHref(locale: Locale, config: SiteConfig = site): string {
  const { subject, body } = mail[locale];
  return `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join('\n'))}`;
}

export function bookingHref(locale: Locale, config: SiteConfig = site): string {
  return config.bookingUrl ?? projectMailHref(locale, config);
}

export function availabilityText(locale: Locale, config: SiteConfig = site): string | null {
  const text = config.availability[locale]?.trim();
  return text ? text : null;
}
