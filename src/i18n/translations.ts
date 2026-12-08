/**
 * Global translations for the entire site
 * All translations organized by section
 */

import type { Locale } from './config';

export interface SectionTranslations {
  [key: string]: string | string[];
}

export interface Translations {
  [sectionId: string]: {
    [locale in Locale]: SectionTranslations;
  };
}

export const translations: Translations = {
  // Navigation
  nav: {
    fr: {
      home: 'Accueil',
      offer: 'L’offre 21 jours',
      projects: 'Projets',
      blog: 'Blog',
      contact: 'Contact',
    },
    en: {
      home: 'Home',
      offer: 'The 21-day offer',
      projects: 'Projects',
      blog: 'Blog',
      contact: 'Contact',
    },
  },

  // Footer
  footer: {
    fr: {
      linkedin: 'LinkedIn',
      github: 'GitHub',
      place: 'Dakar, Sénégal',
      backToTop: 'Retour en haut',
    },
    en: {
      linkedin: 'LinkedIn',
      github: 'GitHub',
      place: 'Dakar, Senegal',
      backToTop: 'Back to top',
    },
  },

  // Projects section
  projects: {
    fr: {
      heading: 'Projets Sélectionnés',
      learnMore: 'En savoir plus →',
      readCaseStudy: "Lire l'étude de cas →",
      mostRecent: 'Mission la plus récente',
      noProjects: 'Les projets seront affichés ici une fois ajoutés dans le dossier content/projects.',
      viewDemo: 'Voir la démo',
      viewSite: 'Voir le site',
      viewSource: 'Code source',
      role: 'Rôle',
      period: 'Période',
    },
    en: {
      heading: 'Featured Projects',
      learnMore: 'Learn more →',
      readCaseStudy: 'Read the case study →',
      mostRecent: 'Most recent engagement',
      noProjects: 'Projects will be displayed here once added to the content/projects folder.',
      viewDemo: 'View demo',
      viewSite: 'Visit the site',
      viewSource: 'Source code',
      role: 'Role',
      period: 'Period',
    },
  },

  // Blog section
  blog: {
    fr: {
      title: 'Blog Technique',
      description: 'Retours d\'expérience et connaissances sur le développement frontend, l\'architecture et la productivité développeur.',
      noPosts: 'Aucun article pour le moment.',
      viewAll: 'Voir tout →',
      home: 'Accueil',
      readingTime: 'min de lecture',
      tags: 'Tags',
      share: 'Partager',
      previous: 'Article précédent',
      next: 'Article suivant',
      writtenInFrench: 'Articles rédigés en français.',
    },
    en: {
      title: 'Technical Blog',
      description: 'Experience sharing and knowledge about frontend development, architecture and developer productivity.',
      noPosts: 'No articles yet.',
      viewAll: 'View all →',
      home: 'Home',
      readingTime: 'min read',
      tags: 'Tags',
      share: 'Share',
      previous: 'Previous article',
      next: 'Next article',
      writtenInFrench: 'Articles are written in French.',
    },
  },

  // Common/Shared translations
  common: {
    fr: {
      skipToContent: 'Aller au contenu principal',
      loading: 'Chargement...',
      error: 'Une erreur est survenue',
    },
    en: {
      skipToContent: 'Skip to main content',
      loading: 'Loading...',
      error: 'An error occurred',
    },
  },
};

/**
 * Get translation for a section and key
 */
export function getTranslation(
  sectionId: string,
  key: string,
  locale: Locale = 'fr'
): string {
  const section = translations[sectionId];
  if (!section) {
    console.warn(`Section "${sectionId}" not found in translations`);
    return key;
  }
  
  const translation = section[locale];
  if (!translation) {
    console.warn(`Locale "${locale}" not found for section "${sectionId}"`);
    return key;
  }
  
  const value = translation[key];
  if (typeof value === 'string') {
    return value;
  }
  
  if (Array.isArray(value)) {
    return value.join(' ');
  }
  
  console.warn(`Translation key "${key}" not found in section "${sectionId}" for locale "${locale}"`);
  return key;
}

/**
 * Get all translations for a section
 */
export function getSectionTranslations(
  sectionId: string,
  locale: Locale = 'fr'
): SectionTranslations {
  const section = translations[sectionId];
  if (!section) {
    console.warn(`Section "${sectionId}" not found in translations`);
    return {};
  }
  
  const translation = section[locale];
  if (!translation) {
    console.warn(`Locale "${locale}" not found for section "${sectionId}"`);
    return {};
  }
  
  return translation;
}
