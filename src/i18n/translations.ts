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
      inFrench: 'En français',
      inEnglish: 'En anglais',
      back: 'Retour au blog',
      published: 'Publié le',
      toc: 'Table des matières',
      shareTitle: 'Partager cet article',
      shareOnX: 'Partager sur X',
      shareOnLinkedIn: 'Partager sur LinkedIn',
      shareByEmail: 'Partager par e-mail',
      articleNav: 'Autres articles',
      copyCode: 'Copier le code',
      codeCopied: 'Code copié',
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
      inFrench: 'In French',
      inEnglish: 'In English',
      back: 'Back to the blog',
      published: 'Published on',
      toc: 'Table of contents',
      shareTitle: 'Share this article',
      shareOnX: 'Share on X',
      shareOnLinkedIn: 'Share on LinkedIn',
      shareByEmail: 'Share by email',
      articleNav: 'Other articles',
      copyCode: 'Copy code',
      codeCopied: 'Code copied',
    },
  },

  // Common/Shared translations
  common: {
    fr: {
      skipToContent: 'Aller au contenu principal',
      breadcrumb: 'Fil d’Ariane',
      loading: 'Chargement...',
      error: 'Une erreur est survenue',
    },
    en: {
      skipToContent: 'Skip to main content',
      breadcrumb: 'Breadcrumb',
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
