/**
 * Copy of the offer page, « MVP SaaS en 21 jours », in both languages: /fr/offre and /en/offer.
 * The English is a translation of the French: the same claims and the same figures.
 *
 * Only what the page says and the home page does not. The promise, the calendar, the phases,
 * the three things that are yours, the other offers, the missions and the booking label come
 * from src/i18n/home.ts and the project files: one source, so the two pages cannot disagree.
 * The price of the 21-day offer is here and in home.ts, as the user approved it on 2026-12-08:
 * no other figure, no discount, no tax wording, no guarantee.
 */
import type { Locale } from './config';

/** The starting price of the 21-day MVP, for the structured data of the page */
export const offerPrice = { min: 7500, currency: 'USD' } as const;

export type OfferCopy = {
  seo: { title: string; description: string; keywords: string[] };
  /** The share image of the page, under public/ */
  ogImage: string;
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

export const offerCopy: Record<Locale, OfferCopy> = {
  fr: {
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
    ogImage: '/images/og/offre-fr.jpg',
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
  },
  en: {
    seo: {
      title: 'SaaS MVP live in 21 days — the offer | Adonai Nangui',
      description:
        'Your SaaS MVP live in 21 days: a scoping you approve, then the go-live. The code, accounts and docs are in your name.',
      keywords: [
        'freelance SaaS MVP',
        'MVP developer',
        'launch a SaaS',
        'independent senior developer',
        'web technical audit',
      ],
    },
    ogImage: '/images/og/offre-en.jpg',
    hero: {
      lead: 'A scoping you approve, then a product in production on day 21, with the code, accounts and docs in your name.',
      secondaryCta: 'See the 21 days in detail',
    },
    audience: {
      eyebrow: 'Before you book',
      title: 'Who is it for?',
      intro: "I'll tell you plainly whether I'm the right person, or not.",
      fit: {
        title: "It's the right choice if",
        items: [
          'You are founding a company and you have an idea to launch.',
          'Your team has to ship a first version, fast.',
          'You can say what the product must do on day one.',
          'You can approve the scoping on day 7, then see a demo every week.',
        ],
      },
      unfit: {
        title: "It's not the right choice if",
        items: [
          'Your product already exists and moves forward continuously: a long-term engagement fits better.',
          'Your team is already building and you want an opinion on the code or the architecture: that is team coaching or an audit.',
          'The scope cannot be settled in one week: without an approved scoping, the 21 days do not hold.',
          'You are looking for a mockup or a demo, not a product in production.',
        ],
      },
    },
    days: { labels: ['Week 1', 'Weeks 2 and 3', 'Delivery'] },
    received: {
      eyebrow: 'What you receive',
      intro: 'You are never dependent on me: another developer can take over after me.',
      product: {
        title: 'The product',
        text: 'Live on day 21, on your domain. Not a mockup, not a demo.',
      },
    },
    price: {
      title: 'The price',
      note: 'The final price is set at the scoping, depending on the scope.',
      schedule: {
        title: 'Paid in three installments',
        items: [
          { amount: '$2,250', text: 'on signing' },
          { amount: '$3,000', text: 'when you approve the scoping (day 7)' },
          { amount: '$2,250', text: 'at go-live (day 21)' },
        ],
      },
      more: [
        {
          title: 'The scoping alone (week 1)',
          text: '$1,500, deducted from the price if you continue.',
        },
        {
          title: 'A fixed scope protects the price',
          text: 'Anything outside the scope approved on day 7 is quoted separately, or moves to phase 2.',
        },
      ],
    },
    excluded: {
      eyebrow: 'The limits of an MVP',
      title: 'What is not included',
      intro: 'An MVP is a first version: it does one thing, and it does it in production. Here is what it leaves aside.',
      items: [
        {
          title: 'What is outside the scoping',
          text: 'The scope is written down, along with what is not included, and you approve it on day 7. What is not in it is not part of the 21 days.',
        },
        {
          title: 'Secondary features',
          text: 'The MVP covers the journey that gives your product its value, from sign-up to payment. The rest comes later.',
        },
        {
          title: 'The fees of your accounts',
          text: 'Hosting, domain, payment: the accounts are opened in your name, and you pay for them directly. You see what you pay, and to whom.',
        },
        {
          title: 'What comes after day 21',
          text: 'The 21 days end with the go-live and the handover. Evolving the product afterwards is a separate engagement.',
        },
      ],
    },
    others: {
      eyebrow: 'If the 21 days are not your case',
      title: 'The other ways to work',
      intro: 'If you are unsure, simply describe your situation: I will tell you which one fits.',
    },
    faq: {
      eyebrow: 'What I am often asked',
      title: 'Common questions',
      items: [
        {
          question: 'How much does it cost?',
          answer:
            'From $7,500 for the 21-day MVP, paid in three installments: on signing, on day 7 and on day 21. The final price is set at the scoping, depending on the scope. The other engagements are quoted on request.',
        },
        {
          question: 'What happens before day 1?',
          answer:
            'A 30-minute call. You describe what you need, and I tell you whether 21 days is realistic.',
        },
        {
          question: 'Who owns the code?',
          answer:
            'You do. From day one it is pushed to a repository that belongs to you, with a readable history.',
        },
        {
          question: 'Which tools do you work with?',
          answer:
            'React / Next.js, Vue / Nuxt, Angular, TypeScript, NestJS, Laravel, PostgreSQL, Docker and CI/CD. The technical choices for your product are made during the scoping.',
        },
        {
          question: 'Do you work remotely?',
          answer:
            'Yes. I work from Dakar with teams spread across several time zones, and I align with your meeting hours.',
        },
        {
          question: 'Do you work on a project that has already started?',
          answer:
            'Yes, and it is the most common case: taking over an existing product, stabilising it, then evolving it without stopping everything. That is not the 21-day offer, but a long-term engagement or an audit.',
        },
        {
          question: 'What if you are not the right person?',
          answer:
            'I tell you on the first call, and I point you to someone better suited when I can.',
        },
      ],
    },
    contact: {
      text: 'Book a call, or write to me: the message is prefilled with what you want to do, by when, and the budget you have in mind. I reply within 24 business hours, with a proposal or the name of someone better suited.',
    },
  },
};
