/**
 * i18n Utility functions
 * Helper functions for working with translations and locales
 */

import { locales, offerPath, offerSlugs, type Locale } from './config';
import { getTranslation, getSectionTranslations } from './translations';

/**
 * Get translation helper - simplified interface
 */
export function t(sectionId: string, key: string, locale: Locale = 'fr'): string {
  return getTranslation(sectionId, key, locale);
}

/**
 * Get all translations for a section - simplified interface
 */
export function getTranslations(sectionId: string, locale: Locale = 'fr') {
  return getSectionTranslations(sectionId, locale);
}

/**
 * Format a path with locale
 * Handles both absolute and relative paths
 */
export function formatPath(path: string, locale: Locale): string {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  // If path is empty, return locale root
  if (!cleanPath) {
    return `/${locale}`;
  }
  
  // If path already starts with a locale, replace it
  const segments = cleanPath.split('/');
  const firstSegment = segments[0];
  
  // Check if first segment is a locale
  if (firstSegment === 'fr' || firstSegment === 'en') {
    segments[0] = locale;
    return `/${segments.join('/')}`;
  }
  
  // Otherwise, prepend locale
  return `/${locale}/${cleanPath}`;
}

/** The offer page, whatever its language: "/offre" or "/offer" once the locale is removed */
function isOfferPath(pathWithoutLocale: string): boolean {
  const slug = pathWithoutLocale.replace(/^\/|\/$/g, '');
  return Object.values(offerSlugs).includes(slug);
}

/**
 * Path of the current page in another language, for the language switchers.
 * The 404 page leads to the home page of that language. An article leads to its version in that
 * language when `available` lists it, else to the blog of that language. The offer page has its
 * own path in each language (/fr/offre, /en/offer).
 */
export function getLocaleSwitchPath(pathname: string, targetLocale: Locale, available?: readonly Locale[]): string {
  const pathWithoutLocale = pathname.replace(/^\/(fr|en)(?=\/|$)/, '') || '/';
  const isNotFound = /^\/404(\.html)?\/?$/.test(pathWithoutLocale);
  const isArticle = /^\/blog\/[^/]+\/?$/.test(pathWithoutLocale);
  if (isOfferPath(pathWithoutLocale)) return offerPath(targetLocale);
  if (isNotFound) return formatPath('/', targetLocale);
  if (isArticle && !available?.includes(targetLocale)) return formatPath('/blog', targetLocale);
  return formatPath(pathWithoutLocale, targetLocale);
}

/**
 * Get alternate language URLs for hreflang tags.
 * `available` restricts the list to the languages the page exists in (an article in one language).
 */
export function getAlternateUrls(
  pathname: string,
  site: string | undefined,
  available?: readonly Locale[]
): Array<{ lang: string; url: string }> {
  const cleanPath = pathname.replace(/^\/(fr|en)/, '') || '/';
  const baseUrl = (site || 'https://adonainangui.dev').replace(/\/$/, '');

  // The offer page is the one page whose path changes with the language
  if (isOfferPath(cleanPath)) {
    return locales.map((lang) => ({ lang, url: `${baseUrl}${offerPath(lang)}` }));
  }

  return locales
    .filter((lang) => !available || available.includes(lang))
    .map((lang) => ({ lang, url: `${baseUrl}/${lang}${cleanPath === '/' ? '' : cleanPath}` }));
}
