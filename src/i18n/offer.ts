/**
 * Copy of the offer page, « MVP SaaS en 21 jours ». French only: the page exists under
 * /fr/offre (offerLocale) and /en/offre redirects there.
 *
 * Only what the page says and the home page does not. The promise, the calendar, the phases,
 * the three things that are yours, the other offers, the missions and the booking label come
 * from src/i18n/home.ts and the project files: one source, so the two pages cannot disagree.
 * The price of the 21-day offer is here and in home.ts, as the user approved it on 2026-12-08:
 * no other figure, no discount, no tax wording, no guarantee.
 */

/** The starting price of the 21-day MVP, for the structured data of the page */
export const offerPrice = { min: 7500, currency: 'USD' } as const;

export type OfferCopy = {
  seo: { title: string; description: string; keywords: string[] };
  hero: {
    /** One sentence: what the client leaves with */
    lead: string;
    /** Link to the calendar, next to the booking button */
    secondaryCta: string;
  };
  /** Who the offer is for, and when it is not the right one */
  audience: {
    eyebrow: string;
    title: string;
    intro: string;
    fit: { title: string; items: string[] };
    unfit: { title: string; items: string[] };
  };
  /** The three lines above the calendar; their text is the home hero’s */
  days: { labels: [string, string, string] };
  received: {
    eyebrow: string;
    intro: string;
    /** The product itself; the code, the accounts and the docs are the home page’s */
    product: { title: string; text: string };
  };
  /** The price of the 21 days: the figure itself is the home page's offer card's */
  price: {
    title: string;
    /** The final price is set at the scoping */
    note: string;
    schedule: { title: string; items: { amount: string; text: string }[] };
    /** The scoping alone, and what the fixed scope does for the price */
    more: { title: string; text: string }[];
  };
  excluded: {
    eyebrow: string;
    title: string;
    intro: string;
    items: { title: string; text: string }[];
  };
  others: { eyebrow: string; title: string; intro: string };
  faq: {
    eyebrow: string;
    title: string;
    items: { question: string; answer: string }[];
  };
  contact: { text: string };
};

export const offerCopy: OfferCopy = {
  seo: {
    title: "MVP SaaS en ligne en 21 jours — l’offre | Adonai Nangui",
    description:
      'Votre MVP SaaS en ligne en 21 jours : un cadrage que vous validez, puis la mise en production. Le code, les comptes et la documentation sont à votre nom.',
    keywords: [
      'MVP SaaS freelance',
      'développeur MVP',
      'lancer un SaaS',
      'développeur senior indépendant',
      'audit technique web',
    ],
  },
  hero: {
    lead: 'Un cadrage que vous validez, puis un produit mis en production au jour 21, avec le code, les comptes et la documentation à votre nom.',
    secondaryCta: 'Voir les 21 jours en détail',
  },
  audience: {
    eyebrow: 'Avant de réserver',
    title: 'Pour qui ?',
    intro: 'Je vous dis franchement si je suis la bonne personne, ou non.',
    fit: {
      title: "C’est le bon choix si",
      items: [
        'Vous fondez une entreprise et vous avez une idée à lancer.',
        'Votre équipe doit sortir une première version, vite.',
        'Vous savez dire ce que le produit doit faire au premier jour.',
        'Vous pouvez valider le cadrage au jour 7, puis voir une démo chaque semaine.',
      ],
    },
    unfit: {
      title: "Ce n’est pas le bon choix si",
      items: [
        'Votre produit existe déjà et avance en continu : une mission longue convient mieux.',
        "Votre équipe construit déjà et vous voulez un avis sur le code ou l’architecture : c’est un accompagnement ou un audit.",
        'Le périmètre ne peut pas être arrêté en une semaine : sans cadrage validé, les 21 jours ne tiennent pas.',
        'Vous cherchez une maquette ou une démo, pas un produit en production.',
      ],
    },
  },
  days: { labels: ['Semaine 1', 'Semaines 2 et 3', 'Livraison'] },
  received: {
    eyebrow: 'Ce que vous recevez',
    intro: "Vous n’êtes jamais dépendant de moi : un autre développeur peut reprendre après moi.",
    product: {
      title: 'Le produit',
      text: 'En ligne au jour 21, sur votre domaine. Pas une maquette, ni une démo.',
    },
  },
  price: {
    title: 'Le prix',
    note: 'Le prix final est fixé au cadrage, selon le périmètre.',
    schedule: {
      title: 'Paiement en trois fois',
      items: [
        { amount: '2 250 $', text: 'à la signature' },
        { amount: '3 000 $', text: 'à la validation du cadrage (J7)' },
        { amount: '2 250 $', text: 'à la mise en production (J21)' },
      ],
    },
    more: [
      {
        title: 'Le cadrage seul (semaine 1)',
        text: '1 500 $, déduits du prix si vous continuez.',
      },
      {
        title: 'Un périmètre fixe protège le prix',
        text: 'Ce qui n’est pas dans le périmètre validé au jour 7 est chiffré à part, ou passe en phase 2.',
      },
    ],
  },
  excluded: {
    eyebrow: "Les limites d’un MVP",
    title: "Ce qui n’est pas inclus",
    intro: "Un MVP est une première version : il fait une chose, et il la fait en production. Voici ce qu’il laisse de côté.",
    items: [
      {
        title: 'Ce qui est hors du cadrage',
        text: "Le périmètre est écrit, avec ce qui n’est pas inclus, et vous le validez au jour 7. Ce qui n’y figure pas n’entre pas dans les 21 jours.",
      },
      {
        title: 'Les fonctionnalités secondaires',
        text: "Le MVP couvre le parcours qui fait la valeur de votre produit, de l’inscription jusqu’au paiement. Le reste vient après.",
      },
      {
        title: 'Les frais de vos comptes',
        text: 'Hébergement, domaine, paiement : les comptes sont ouverts à votre nom, et vous les réglez directement. Vous voyez ce que vous payez, et à qui.',
      },
      {
        title: 'La suite, après le jour 21',
        text: "Les 21 jours se terminent par la mise en production et la passation. Faire évoluer le produit ensuite est une autre mission.",
      },
    ],
  },
  others: {
    eyebrow: 'Si les 21 jours ne sont pas votre cas',
    title: 'Les autres façons de travailler',
    intro: 'Si vous hésitez, décrivez simplement votre situation : je vous dirai laquelle convient.',
  },
  faq: {
    eyebrow: "Ce qu’on me demande souvent",
    title: 'Questions fréquentes',
    items: [
      {
        question: 'Combien ça coûte ?',
        answer:
          'À partir de 7 500 $ pour le MVP en 21 jours, payés en trois fois : à la signature, au jour 7 et au jour 21. Le prix final est fixé au cadrage, selon le périmètre. Les autres missions sont sur devis.',
      },
      {
        question: 'Que se passe-t-il avant le jour 1 ?',
        answer:
          'Un échange de 30 minutes. Vous décrivez votre besoin, et je vous dis si les 21 jours sont réalistes.',
      },
      {
        question: 'À qui appartient le code ?',
        answer:
          'À vous. Il est poussé dès le premier jour sur un dépôt qui vous appartient, avec un historique lisible.',
      },
      {
        question: 'Avec quels outils travaillez-vous ?',
        answer:
          'React / Next.js, Vue / Nuxt, Angular, TypeScript, NestJS, Laravel, PostgreSQL, Docker et CI/CD. Les choix techniques de votre produit se font pendant le cadrage.',
      },
      {
        question: 'Vous travaillez à distance ?',
        answer:
          "Oui. Je travaille depuis Dakar avec des équipes réparties sur plusieurs fuseaux horaires, et je m’aligne sur vos horaires de réunion.",
      },
      {
        question: 'Vous intervenez sur un projet déjà commencé ?',
        answer:
          "Oui, et c’est le cas le plus fréquent : reprendre un existant, le stabiliser, puis le faire évoluer sans tout arrêter. Ce n’est pas l’offre 21 jours, mais une mission longue ou un audit.",
      },
      {
        question: "Et si vous n’êtes pas la bonne personne ?",
        answer:
          "Je vous le dis dès le premier échange, et je vous oriente vers quelqu’un de plus adapté quand je le peux.",
      },
    ],
  },
  contact: {
    text: "Réservez un appel, ou écrivez-moi : le message est prérempli avec ce que vous voulez faire, pour quand, et le budget que vous avez en tête. Je vous réponds en moins de 24 heures ouvrées, avec une proposition ou le nom de quelqu’un de plus adapté.",
  },
};
