import type { Locale } from './config';

/**
 * Home page copy, French and English. Plain data: the poster components read it.
 * No availability text here: it comes from src/config/site.ts at render time.
 * No figure here that is not in a project file or a lab README.
 */

export type DayCell = { day: number; label: string; phase: 1 | 2 | 3 | 4 | 5 | 6 };

export type HomeCopy = {
  nav: {
    ariaLabel: string;
    days: string;
    work: string;
    lab: string;
    architecture: string;
    offers: string;
    book: string;
  };
  hero: {
    meta: string[];
    kicker: string;
    titleBefore: string;
    titleEmphasis: string;
    intro: { before: string; name: string; after: string };
    bigNumber: string;
    bigNumberUnit: string;
    primaryCta: string;
    secondaryCta: string;
    foot: { title: string; text: string }[];
  };
  days: {
    eyebrow: string;
    titleBefore: string;
    titleNumber: string;
    titleAfter: string;
    intro: string;
    dayPrefix: string;
    /** Spelled-out word read by screen readers before each day number */
    dayName: string;
    weeks: { title: string; note: string; cells: DayCell[] }[];
    steps: { range: string; title: string; text: string }[];
    owned: { title: string; items: { title: string; text: string }[] };
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    note: string;
    caseStudy: string;
  };
  lab: {
    eyebrow: string;
    title: string;
    intro: string;
    note: string;
    statusLabels: { live: string; private: string; 'in-progress': string };
    /** Chip before each entry number, e.g. "Expérience 01" */
    entryLabel: string;
    /** Read by screen readers after a link that opens a new tab */
    newTab: string;
    duo: { text: string; linkLabel: string };
  };
  build: {
    eyebrow: string;
    title: string;
    intro: { before: string; name: string; after: string };
    lead: string;
    scenario: string;
    spec: { term: string; detail: string }[];
    follow: { title: string; text: string; newsletter: string; linkedin: string };
    diagramLabel: string;
    diagramCaption: { title: string; note: string };
    /** Labels drawn inside the architecture diagram */
    diagram: {
      app: string;
      host: string;
      module: string;
      storage: string;
      queue: string;
      federation: string;
      sync: string;
      gateway: string;
      iam: string;
      processes: string;
      clinical: string;
      vm: string;
      compose: string;
    };
  };
  offers: {
    eyebrow: string;
    title: string;
    intro: string;
    quote: string;
    mainBadge: string;
    /** Label of the main offer's booking button */
    book: string;
    /** Link to the offer page (French only) */
    details: string;
    items: { title: string; text: string }[];
    filter: { title: string; items: { title: string; text: string }[] };
  };
  contact: {
    eyebrow: string;
    titleBefore: string;
    titleNumber: string;
    titleAfter: string;
    text: string;
    availabilityLead: string;
    book: string;
    /** Copy-to-clipboard button; the motion layer swaps in "copied" for the live region */
    copy: string;
    copied: string;
    linkedin: string;
    github: string;
    about: { title: string; text: string };
  };
  seo: { title: string; description: string };
};

export const homeCopy: Record<Locale, HomeCopy> = {
  fr: {
    nav: {
      ariaLabel: 'Navigation principale',
      days: 'Les 21 jours',
      work: 'Réalisations',
      lab: 'Le labo',
      architecture: 'Architecture',
      offers: 'Offres',
      book: 'Réserver un appel',
    },
    hero: {
      meta: [
        'Affiche n° 01 — MVP SaaS',
        'Ingénieur senior freelance',
        'Dakar, Sénégal',
        'Missions à distance',
      ],
      kicker: '1 semaine de cadrage + 2 semaines de développement',
      titleBefore: 'Votre MVP SaaS en ligne en ',
      titleEmphasis: '21 jours.',
      intro: {
        before: 'Je suis ',
        name: 'Adonai Nangui',
        after:
          ', ingénieur senior freelance : IA, santé numérique, architecture. Basé à Dakar, en mission à distance. On cadre ensemble la première semaine, je développe en deux. Vous repartez avec un produit en ligne, le code et les comptes à votre nom.',
      },
      bigNumber: '21',
      bigNumberUnit: 'jours',
      primaryCta: 'Réserver un appel de 30 min',
      secondaryCta: "Voir ce que j'ai livré",
      foot: [
        {
          title: 'Semaine 1 — J1 à J7',
          text: 'Cadrage : périmètre, maquettes, choix techniques. Vous validez avant tout développement.',
        },
        {
          title: 'Semaines 2 et 3 — J8 à J21',
          text: 'Développé en 2 semaines, avec une démo chaque semaine.',
        },
        { title: 'Jour 21', text: 'En production. Code, comptes et docs à votre nom.' },
      ],
    },
    days: {
      eyebrow: 'N° 02 — La méthode',
      titleBefore: 'Les ',
      titleNumber: '21',
      titleAfter: ' jours',
      intro:
        'Une semaine pour décider, deux semaines pour construire. Le produit est développé en 2 semaines parce que tout a été tranché avant. Chaque case est une journée.',
      dayPrefix: 'J',
      dayName: 'Jour',
      weeks: [
        {
          title: 'Semaine 1 — Cadrage',
          note: 'Aucun code avant votre accord',
          cells: [
            { day: 1, label: 'Périmètre', phase: 1 },
            { day: 2, label: 'Périmètre', phase: 1 },
            { day: 3, label: 'Maquettes', phase: 1 },
            { day: 4, label: 'Maquettes', phase: 1 },
            { day: 5, label: 'Choix techniques', phase: 1 },
            { day: 6, label: 'Comptes à créer', phase: 1 },
            { day: 7, label: 'Votre validation', phase: 3 },
          ],
        },
        {
          title: 'Semaine 2 — Développement',
          note: 'Fondations, puis le cœur',
          cells: [
            { day: 8, label: 'Fondations', phase: 2 },
            { day: 9, label: 'Authentification', phase: 2 },
            { day: 10, label: 'Base, déploiement', phase: 2 },
            { day: 11, label: 'Cœur du produit', phase: 4 },
            { day: 12, label: 'Cœur du produit', phase: 4 },
            { day: 13, label: 'Cœur du produit', phase: 4 },
            { day: 14, label: 'Démo n° 1', phase: 3 },
          ],
        },
        {
          title: 'Semaine 3 — Développement',
          note: 'Finir, mesurer, livrer',
          cells: [
            { day: 15, label: 'Cœur du produit', phase: 4 },
            { day: 16, label: 'Paiement', phase: 4 },
            { day: 17, label: 'Paiement', phase: 4 },
            { day: 18, label: 'Tests', phase: 5 },
            { day: 19, label: 'Mesures', phase: 5 },
            { day: 20, label: 'Corrections', phase: 5 },
            { day: 21, label: 'Démo n° 2, en production', phase: 6 },
          ],
        },
      ],
      steps: [
        {
          range: 'J1 – J6 · Cadrage',
          title: 'Tout décider avant de coder',
          text: 'Le périmètre écrit, les maquettes des écrans, les choix techniques et la liste des comptes à créer à votre nom.',
        },
        {
          range: 'J7 · Cadrage',
          title: 'Votre validation',
          text: 'Vous relisez et validez le cadrage. Aucun développement ne commence avant votre accord.',
        },
        {
          range: 'J8 – J10 · Développement',
          title: 'Fondations',
          text: 'Authentification, base de données, déploiement automatique. Le produit existe en ligne, encore vide mais réel.',
        },
        {
          range: 'J11 – J17 · Développement',
          title: 'Fonctionnalités cœur + paiement',
          text: "Le parcours qui fait la valeur de votre produit, de l'inscription jusqu'au paiement. Une démo chaque semaine, dans le vrai produit.",
        },
        {
          range: 'J18 – J20 · Développement',
          title: 'Tests et mesures',
          text: "Tests des parcours critiques, mesures de performance, corrections. Rien de nouveau n'entre : on solidifie.",
        },
        {
          range: 'J21 · Livraison',
          title: 'Mise en production + passation',
          text: 'Dernière démo, puis le produit est en ligne sur votre domaine. On parcourt ensemble le code, les comptes et la documentation.',
        },
      ],
      owned: {
        title: 'À la fin, tout est à vous.',
        items: [
          {
            title: 'Le code',
            text: "Le dépôt complet, à votre nom, avec son historique. Aucune dépendance à moi pour continuer.",
          },
          {
            title: 'Les comptes',
            text: 'Hébergement, domaine, paiement : ouverts à votre nom, sous votre contrôle.',
          },
          {
            title: 'Les docs',
            text: 'Comment lancer, déployer et faire évoluer le produit, écrit pour la personne qui prendra la suite.',
          },
        ],
      },
    },
    work: {
      eyebrow: 'N° 03 — Missions clients',
      title: "Ce que j'ai livré",
      intro:
        'Avant le freelance : ingénieur senior et tech lead sur des produits en service. Cinq missions, des systèmes que des gens utilisent pour travailler.',
      note: 'Faits tirés des études de cas de chaque mission — aucun témoignage inventé.',
      caseStudy: "Lire l'étude de cas",
    },
    lab: {
      eyebrow: 'N° 04 — Expérimentations santé & architecture',
      title: 'Le labo',
      intro:
        "Des projets personnels, menés par curiosité. Que se passe-t-il quand on confie un standard médical à un agent IA, et qu'un validateur a le dernier mot ? Les chiffres viennent de l'évaluation de chaque projet.",
      note: 'Expérimentations personnelles, pas des missions clients.',
      statusLabels: { live: 'En ligne', private: 'Privé', 'in-progress': 'En cours' },
      entryLabel: 'Expérience',
      newTab: 's’ouvre dans un nouvel onglet',
      duo: {
        text: "Duo — une application mobile de budget à deux, conçue comme un jeu coopératif (Expo, Supabase). Projet personnel en cours de développement, pas encore publié.",
        linkLabel: "Lire la fiche de Duo",
      },
    },
    build: {
      eyebrow: 'N° 05 — Le labo, suite · en cours, cadrage déc. 2026',
      title: 'Construit en public',
      intro: {
        before: '',
        name: 'OutbreakFlow',
        after:
          " — une expérience d'architecture que je documente au fur et à mesure. À ce jour, seul le cadrage existe : rien n'est livré, tout reste à prouver.",
      },
      lead: 'Une super app mobile pour la riposte aux épidémies, pensée pour les communautés à faible connectivité.',
      scenario:
        "Le scénario : une flambée de diphtérie, inspiré d'une épidémie réelle survenue à la fin de ma mission à l'Institut Pasteur de Dakar.",
      spec: [
        { term: 'Mobile', detail: 'React Native en micro-frontends (Re.Pack + Module Federation)' },
        { term: 'Processus', detail: 'Orchestrés par Flowable BPMN' },
        { term: 'Données cliniques', detail: 'HAPI FHIR R4' },
        { term: 'Identités', detail: 'Keycloak (IAM)' },
        { term: 'Passerelle', detail: 'WSO2 API gateway' },
        { term: 'Terrain', detail: 'Local-first, synchronisation hors ligne' },
        { term: 'Hébergement', detail: 'Une seule VM Oracle Cloud ARM, Docker Compose' },
      ],
      follow: {
        title: 'Suivre la construction',
        text: 'Décisions, impasses et schémas, publiés au fil de l’eau.',
        newsletter: "S'abonner à la newsletter",
        linkedin: 'Suivre sur LinkedIn',
      },
      diagramLabel:
        "Schéma d'architecture prévu pour OutbreakFlow : une super app mobile en micro-frontends, synchronisée hors ligne avec une passerelle WSO2, derrière laquelle se trouvent Keycloak, Flowable BPMN et HAPI FHIR R4, le tout sur une seule VM Oracle Cloud ARM.",
      diagramCaption: {
        title: 'OutbreakFlow — schéma de cadrage, v0',
        note: 'Susceptible de changer',
      },
      diagram: {
        app: 'Super app',
        host: 'Hôte React Native',
        module: 'Module fédéré',
        storage: 'Stockage local',
        queue: 'File de synchro',
        federation: 'Re.Pack + Module Federation',
        sync: 'Synchro hors ligne',
        gateway: 'WSO2 · Passerelle API',
        iam: 'Identités et accès (IAM)',
        processes: 'Orchestration des processus',
        clinical: 'Données cliniques',
        vm: '1 VM Oracle Cloud ARM',
        compose: 'Docker Compose',
      },
    },
    offers: {
      eyebrow: 'N° 06 — Quatre façons de commencer',
      title: 'Travailler ensemble',
      intro: 'Pas de grille tarifaire : chaque mission est chiffrée sur devis, après un premier appel.',
      quote: 'Sur devis',
      mainBadge: 'Nouveau — offre phare',
      book: 'Réserver un appel',
      details: "Le détail de l'offre",
      items: [
        {
          title: 'MVP SaaS en 21 jours',
          text: 'Une semaine de cadrage que vous validez, puis un produit développé en 2 semaines et mis en production au jour 21. Le code, les comptes et la documentation sont à votre nom.',
        },
        {
          title: 'Mission longue',
          text: "J'intègre votre équipe comme ingénieur senior ou tech lead, à distance, sur la durée.",
        },
        {
          title: "Accompagnement d'équipe",
          text: "Revues de code et décisions d'architecture, aux côtés de l'équipe qui construit.",
        },
        {
          title: 'Audit ou conseil',
          text: 'Un regard extérieur sur votre code ou votre architecture. Un rapport écrit en quelques jours.',
        },
      ],
      filter: {
        title: 'Pour un premier appel utile, trois informations suffisent.',
        items: [
          { title: 'Périmètre', text: 'Ce que le produit doit faire au premier jour.' },
          { title: 'Échéance', text: 'La date à laquelle il doit être en ligne.' },
          { title: 'Budget', text: "L'enveloppe que vous avez en tête." },
        ],
      },
    },
    contact: {
      eyebrow: 'N° 07 — Contact',
      titleBefore: 'Parlons de vos ',
      titleNumber: '21',
      titleAfter: ' jours.',
      text: "Trente minutes pour comprendre votre projet et vous dire si les 21 jours sont réalistes.",
      availabilityLead: 'Prochain créneau de démarrage :',
      book: 'Réserver un appel de 30 min',
      copy: "Copier l'adresse",
      copied: 'Adresse copiée',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      about: {
        title: 'À propos',
        text: "Ingénieur senior et tech lead, je construis des produits web et mobile depuis 2019 : d'abord chez Orange Sénégal, puis pour Gebeya, Socium et Djoubo, et en 2026 pour l'Institut Pasteur de Dakar, où j'ai bâti le service de formulaires d'un programme national de surveillance sanitaire. Basé à Dakar, je travaille à distance.",
      },
    },
    seo: {
      title: 'Adonai Nangui — MVP SaaS en ligne en 21 jours, freelance',
      description:
        'Freelance à Dakar : votre MVP SaaS en ligne en 21 jours. Ingénieur senior en santé numérique, IA et architecture, en mission à distance. Réservez un appel.',
    },
  },
  en: {
    nav: {
      ariaLabel: 'Main navigation',
      days: 'The 21 days',
      work: 'Work',
      lab: 'The lab',
      architecture: 'Architecture',
      offers: 'Offers',
      book: 'Book a call',
    },
    hero: {
      meta: [
        'Poster no. 01 — SaaS MVP',
        'Senior freelance engineer',
        'Dakar, Senegal',
        'Remote engagements',
      ],
      kicker: '1 week of scoping + 2 weeks of development',
      titleBefore: 'Your SaaS MVP live in ',
      titleEmphasis: '21 days.',
      intro: {
        before: "I'm ",
        name: 'Adonai Nangui',
        after:
          ', a senior freelance engineer: AI, digital health, architecture. Based in Dakar, working remotely. We scope together in the first week, then I build in two. You leave with a live product, the code and the accounts in your name.',
      },
      bigNumber: '21',
      bigNumberUnit: 'days',
      primaryCta: 'Book a 30-minute call',
      secondaryCta: "See what I've delivered",
      foot: [
        {
          title: 'Week 1 — D1 to D7',
          text: 'Scoping: scope, mockups, technical choices. You approve before any development starts.',
        },
        {
          title: 'Weeks 2 and 3 — D8 to D21',
          text: 'Built in 2 weeks, with a demo every week.',
        },
        { title: 'Day 21', text: 'In production. Code, accounts and docs in your name.' },
      ],
    },
    days: {
      eyebrow: 'No. 02 — The method',
      titleBefore: 'The ',
      titleNumber: '21',
      titleAfter: ' days',
      intro:
        'One week to decide, two weeks to build. The product is built in 2 weeks because everything was settled beforehand. Each cell is one day.',
      dayPrefix: 'D',
      dayName: 'Day',
      weeks: [
        {
          title: 'Week 1 — Scoping',
          note: 'No code before your approval',
          cells: [
            { day: 1, label: 'Scope', phase: 1 },
            { day: 2, label: 'Scope', phase: 1 },
            { day: 3, label: 'Mockups', phase: 1 },
            { day: 4, label: 'Mockups', phase: 1 },
            { day: 5, label: 'Technical choices', phase: 1 },
            { day: 6, label: 'Accounts to create', phase: 1 },
            { day: 7, label: 'Your approval', phase: 3 },
          ],
        },
        {
          title: 'Week 2 — Development',
          note: 'Foundations, then the core',
          cells: [
            { day: 8, label: 'Foundations', phase: 2 },
            { day: 9, label: 'Authentication', phase: 2 },
            { day: 10, label: 'Database, deployment', phase: 2 },
            { day: 11, label: 'Core of the product', phase: 4 },
            { day: 12, label: 'Core of the product', phase: 4 },
            { day: 13, label: 'Core of the product', phase: 4 },
            { day: 14, label: 'Demo no. 1', phase: 3 },
          ],
        },
        {
          title: 'Week 3 — Development',
          note: 'Finish, measure, ship',
          cells: [
            { day: 15, label: 'Core of the product', phase: 4 },
            { day: 16, label: 'Payment', phase: 4 },
            { day: 17, label: 'Payment', phase: 4 },
            { day: 18, label: 'Tests', phase: 5 },
            { day: 19, label: 'Measurements', phase: 5 },
            { day: 20, label: 'Fixes', phase: 5 },
            { day: 21, label: 'Demo no. 2, in production', phase: 6 },
          ],
        },
      ],
      steps: [
        {
          range: 'D1 – D6 · Scoping',
          title: 'Decide everything before coding',
          text: 'The written scope, the screen mockups, the technical choices and the list of accounts to open in your name.',
        },
        {
          range: 'D7 · Scoping',
          title: 'Your approval',
          text: 'You review and approve the scoping. No development starts before your go-ahead.',
        },
        {
          range: 'D8 – D10 · Development',
          title: 'Foundations',
          text: 'Authentication, database, automatic deployment. The product exists online, still empty but real.',
        },
        {
          range: 'D11 – D17 · Development',
          title: 'Core features + payment',
          text: 'The journey that gives your product its value, from sign-up to payment. A demo every week, in the real product.',
        },
        {
          range: 'D18 – D20 · Development',
          title: 'Tests and measurements',
          text: 'Tests of the critical journeys, performance measurements, fixes. Nothing new comes in: we make it solid.',
        },
        {
          range: 'D21 · Delivery',
          title: 'Go live + handover',
          text: 'One last demo, then the product is live on your domain. We walk through the code, the accounts and the documentation together.',
        },
      ],
      owned: {
        title: 'At the end, it all belongs to you.',
        items: [
          {
            title: 'The code',
            text: 'The full repository, in your name, with its history. No dependence on me to carry on.',
          },
          {
            title: 'The accounts',
            text: 'Hosting, domain, payment: opened in your name, under your control.',
          },
          {
            title: 'The docs',
            text: 'How to run, deploy and evolve the product, written for the person who takes over.',
          },
        ],
      },
    },
    work: {
      eyebrow: 'No. 03 — Client missions',
      title: "What I've delivered",
      intro:
        'Before freelancing: senior engineer and tech lead on products in service. Five missions, systems that people use to do their work.',
      note: 'Facts taken from the case study of each mission — no invented testimonials.',
      caseStudy: 'Read the case study',
    },
    lab: {
      eyebrow: 'No. 04 — Digital health & architecture experiments',
      title: 'The lab',
      intro:
        'Personal projects, driven by curiosity. What happens when you hand a medical standard to an AI agent, and a validator has the last word? The figures come from each project’s own evaluation.',
      note: 'Personal experiments, not client missions.',
      statusLabels: { live: 'Live', private: 'Private', 'in-progress': 'In progress' },
      entryLabel: 'Experiment',
      newTab: 'opens in a new tab',
      duo: {
        text: 'Duo — a mobile budgeting app for two, designed as a cooperative game (Expo, Supabase). A personal project in development, not yet published.',
        linkLabel: 'Read about Duo',
      },
    },
    build: {
      eyebrow: 'No. 05 — The lab, continued · in progress, scoping Dec. 2026',
      title: 'Built in public',
      intro: {
        before: '',
        name: 'OutbreakFlow',
        after:
          ' — an architecture experiment I document as I go. So far only the scoping exists: nothing is delivered, everything is still to be proven.',
      },
      lead: 'A mobile super app for epidemic response, designed for low-connectivity communities.',
      scenario:
        'The scenario: a diphtheria outbreak, inspired by a real epidemic that happened at the end of my mission at the Institut Pasteur de Dakar.',
      spec: [
        { term: 'Mobile', detail: 'React Native in micro-frontends (Re.Pack + Module Federation)' },
        { term: 'Processes', detail: 'Orchestrated by Flowable BPMN' },
        { term: 'Clinical data', detail: 'HAPI FHIR R4' },
        { term: 'Identities', detail: 'Keycloak (IAM)' },
        { term: 'Gateway', detail: 'WSO2 API gateway' },
        { term: 'Field', detail: 'Local-first, offline synchronisation' },
        { term: 'Hosting', detail: 'A single Oracle Cloud ARM VM, Docker Compose' },
      ],
      follow: {
        title: 'Follow the build',
        text: 'Decisions, dead ends and diagrams, published as they happen.',
        newsletter: 'Subscribe to the newsletter',
        linkedin: 'Follow on LinkedIn',
      },
      diagramLabel:
        'Planned architecture diagram for OutbreakFlow: a mobile super app built from micro-frontends, synchronised offline with a WSO2 gateway, behind which sit Keycloak, Flowable BPMN and HAPI FHIR R4, all on a single Oracle Cloud ARM VM.',
      diagramCaption: {
        title: 'OutbreakFlow — scoping diagram, v0',
        note: 'Subject to change',
      },
      diagram: {
        app: 'Super app',
        host: 'React Native host',
        module: 'Federated module',
        storage: 'Local storage',
        queue: 'Sync queue',
        federation: 'Re.Pack + Module Federation',
        sync: 'Offline sync',
        gateway: 'WSO2 · API gateway',
        iam: 'Identity and access (IAM)',
        processes: 'Process orchestration',
        clinical: 'Clinical data',
        vm: '1 Oracle Cloud ARM VM',
        compose: 'Docker Compose',
      },
    },
    offers: {
      eyebrow: 'No. 06 — Four ways to start',
      title: 'Working together',
      intro: 'No price list: every engagement is quoted after a first call.',
      quote: 'Quoted on request',
      mainBadge: 'New — flagship offer',
      book: 'Book a call',
      details: 'Offer details (in French)',
      items: [
        {
          title: 'SaaS MVP in 21 days',
          text: 'One week of scoping that you approve, then a product built in 2 weeks and in production on day 21. The code, the accounts and the documentation are in your name.',
        },
        {
          title: 'Long-term engagement',
          text: 'I join your team as a senior engineer or tech lead, remotely, for the long run.',
        },
        {
          title: 'Team coaching',
          text: 'Code reviews and architecture decisions, alongside the team that is building.',
        },
        {
          title: 'Audit or consulting',
          text: 'An outside view of your code or your architecture. A written report within a few days.',
        },
      ],
      filter: {
        title: 'For a useful first call, three pieces of information are enough.',
        items: [
          { title: 'Scope', text: 'What the product must do on day one.' },
          { title: 'Deadline', text: 'The date by which it must be live.' },
          { title: 'Budget', text: 'The envelope you have in mind.' },
        ],
      },
    },
    contact: {
      eyebrow: 'No. 07 — Contact',
      titleBefore: "Let's talk about your ",
      titleNumber: '21',
      titleAfter: ' days.',
      text: 'Thirty minutes to understand your project and tell you whether 21 days is realistic.',
      availabilityLead: 'Next start slot:',
      book: 'Book a 30-minute call',
      copy: 'Copy the address',
      copied: 'Address copied',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      about: {
        title: 'About',
        text: "Senior engineer and tech lead, I have been building web and mobile products since 2019: first at Orange Senegal, then for Gebeya, Socium and Djoubo, and in 2026 for the Institut Pasteur de Dakar, where I built the forms service of a national health surveillance programme. Based in Dakar, I work remotely.",
      },
    },
    seo: {
      title: 'Adonai Nangui — Your SaaS MVP live in 21 days, freelance',
      description:
        'Freelance in Dakar: your SaaS MVP live in 21 days. Senior engineer in digital health, AI and architecture, working remotely. Book a call to scope your project.',
    },
  },
};
