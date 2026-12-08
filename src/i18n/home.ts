import type { Locale } from './config';

/**
 * Home page copy, French and English. Plain data: the poster components read it.
 * No availability text here: it comes from src/config/site.ts at render time.
 * No figure here that is not in a project file or a lab README.
 */

export type DayCell = { day: number; label: string; phase: 1 | 2 | 3 | 4 | 5 | 6 };

/** Node ids of the OutbreakFlow container diagram */
export type DiagramNodeId =
  | 'app'
  | 'miniApps'
  | 'store'
  | 'admin'
  | 'caddy'
  | 'nginx'
  | 'keycloak'
  | 'wso2'
  | 'coreApi'
  | 'hapi'
  | 'pgCore'
  | 'pgFhir'
  | 'pgKeycloak'
  | 'resend';

/** Relation labels of the OutbreakFlow container diagram */
export type DiagramRelId =
  | 'loads'
  | 'readsWrites'
  | 'bundles'
  | 'pkce'
  | 'syncPush'
  | 'syncPull'
  | 'api'
  | 'routeMini'
  | 'routeAuth'
  | 'routeGw'
  | 'keyManager'
  | 'apiCalls'
  | 'jwt'
  | 'fhirRest'
  | 'sql'
  | 'smtp';

export type DiagramBoundaryId = 'field' | 'browser' | 'vm' | 'internal';

export type DiagramLegendId = 'sync' | 'deferred' | 'auth' | 'boundary' | 'container' | 'database' | 'external' | 'flow';

export type OutbreakFlowDiagramCopy = {
  /** <title> of both SVGs */
  title: string;
  /** <desc> of both SVGs: the whole diagram in prose */
  desc: string;
  /** Title block, bottom right of the drawing */
  cartouche: { title: string; version: string; note: string };
  boundaries: Record<DiagramBoundaryId, string>;
  nodes: Record<DiagramNodeId, { name: string; tech: string; resp: string }>;
  rels: Record<DiagramRelId, string>;
  legendTitle: string;
  legend: Record<DiagramLegendId, string>;
  flowsTitle: string;
  /** Flows 1 to 4, in order */
  flows: [string, string, string, string];
};

export type HomeCopy = {
  nav: {
    ariaLabel: string;
    days: string;
    work: string;
    lab: string;
    offers: string;
  };
  /** The one booking label of the page (hero, offers, contact, mobile menu); `bookShort` only in the desktop bar */
  cta: { book: string; bookShort: string };
  hero: {
    meta: string[];
    kicker: string;
    titleBefore: string;
    titleEmphasis: string;
    intro: { before: string; name: string; after: string };
    bigNumber: string;
    bigNumberUnit: string;
    secondaryCta: string;
    /** The button that pauses the breathing of the sun's halo, and its label once paused */
    sunPause: { pause: string; resume: string };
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
    /** The six phases, which are also the legend of the calendar: `phase` is the cell style they explain */
    steps: { range: string; title: string; text: string; phase: DayCell['phase'] }[];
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
    statusLabels: { live: string; private: string; 'in-progress': string };
    /** Chip before each entry number, e.g. "Expérience 01" */
    entryLabel: string;
    /** Read by screen readers after a link that opens a new tab */
    newTab: string;
    /** Kola Duo, a lab card like the others; `proof` is what it shows a client, in plain words */
    duo: { title: string; status: string; proof: string; text: string; linkLabel: string };
  };
  /** OutbreakFlow, the part of the lab that is in progress */
  build: {
    eyebrow: string;
    /** The project name */
    title: string;
    /** What it is meant to show a client, in plain words */
    proof: string;
    intro: string;
    lead: string;
    scenario: string;
    spec: { term: string; detail: string }[];
    follow: { title: string; text: string; newsletter: string; linkedin: string };
    /** The OutbreakFlow C4 container diagram. Every label comes from OutbreakFlow-contexte-projet.md, sections 3 and 4 */
    diagram: OutbreakFlowDiagramCopy;
    /** Summary of the <details> that holds the diagram on narrow screens */
    diagramToggle: string;
  };
  offers: {
    eyebrow: string;
    title: string;
    intro: string;
    mainBadge: string;
    /** Link to the offer page (French only) */
    details: string;
    /** `price`: the 21-day MVP shows its starting price (approved 2026-12-08), the others are quoted */
    items: { title: string; text: string; price: string }[];
    filter: { title: string; items: { title: string; text: string }[] };
  };
  contact: {
    eyebrow: string;
    titleBefore: string;
    titleNumber: string;
    titleAfter: string;
    text: string;
    availabilityLead: string;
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
      offers: 'Travailler ensemble',
    },
    cta: { book: 'Réserver un appel de 30 min', bookShort: 'Réserver un appel' },
    hero: {
      meta: [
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
          ', ingénieur senior freelance : IA, santé numérique, architecture. Basé à Dakar, en mission à distance. Vous repartez avec un produit en ligne, le code et les comptes à votre nom.',
      },
      bigNumber: '21',
      bigNumberUnit: 'jours',
      secondaryCta: "Voir ce que j'ai livré",
      sunPause: { pause: "Mettre l'animation en pause", resume: "Reprendre l'animation" },
      foot: [
        {
          title: 'Cadrage',
          text: 'Périmètre, maquettes, choix techniques. Vous validez avant tout développement.',
        },
        { title: 'Développement', text: 'Une démo chaque semaine, dans le vrai produit.' },
        { title: 'Jour 21', text: 'En production. Code, comptes et docs à votre nom.' },
      ],
    },
    days: {
      eyebrow: 'La méthode',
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
          phase: 1,
          title: 'Tout décider avant de coder',
          text: 'Le périmètre écrit, les maquettes des écrans, les choix techniques et la liste des comptes à créer à votre nom.',
        },
        {
          range: 'J7 · Cadrage',
          phase: 3,
          title: 'Votre validation',
          text: 'Vous relisez et validez le cadrage. Aucun développement ne commence avant votre accord.',
        },
        {
          range: 'J8 – J10 · Développement',
          phase: 2,
          title: 'Fondations',
          text: 'Authentification, base de données, déploiement automatique. Le produit existe en ligne, encore vide mais réel.',
        },
        {
          range: 'J11 – J17 · Développement',
          phase: 4,
          title: 'Fonctionnalités cœur + paiement',
          text: "Le parcours qui fait la valeur de votre produit, de l'inscription jusqu'au paiement. Une démo chaque semaine, dans le vrai produit.",
        },
        {
          range: 'J18 – J20 · Développement',
          phase: 5,
          title: 'Tests et mesures',
          text: "Tests des parcours critiques, mesures de performance, corrections. Rien de nouveau n'entre : on solidifie.",
        },
        {
          range: 'J21 · Livraison',
          phase: 6,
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
      eyebrow: 'Missions clients',
      title: "Ce que j'ai livré",
      intro:
        'Avant le freelance : ingénieur senior et tech lead sur des produits en service. Cinq missions, des systèmes que des gens utilisent pour travailler.',
      note: 'Faits tirés des études de cas de chaque mission — aucun témoignage inventé.',
      caseStudy: "Lire l'étude de cas",
    },
    lab: {
      eyebrow: 'Expérimentations santé & architecture',
      title: 'Le labo',
      intro:
        "Des projets personnels, pas des missions clients. Que se passe-t-il quand on confie un standard médical à un agent IA, et qu'un validateur a le dernier mot ? Les chiffres viennent de l'évaluation de chaque projet.",
      statusLabels: { live: 'En ligne', private: 'Privé', 'in-progress': 'En cours' },
      entryLabel: 'Expérience',
      newTab: 's’ouvre dans un nouvel onglet',
      duo: {
        title: 'Kola Duo',
        status: 'Bêta ouverte',
        proof: "Montre que je mène une application mobile de l'idée jusqu'à la bêta publique et à la revue de l'App Store.",
        text: "Une application mobile de budget à deux, conçue comme un jeu coopératif (Expo, Supabase). Bêta ouverte sur iPhone, en revue chez Apple pour l'App Store.",
        linkLabel: 'Lire la fiche de Kola Duo',
      },
    },
    build: {
      eyebrow: 'Construit en public · en cours, cadrage déc. 2026',
      title: 'OutbreakFlow',
      proof:
        "Doit montrer qu'une application de terrain peut fonctionner sans réseau, puis se synchroniser.",
      intro:
        "Une expérience d'architecture que je documente au fur et à mesure. À ce jour, seul le cadrage existe : rien n'est livré, tout reste à prouver.",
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
      diagram: {
        title: 'OutbreakFlow — vue conteneurs (C4 niveau 2)',
        desc: "Vue conteneurs C4 d'OutbreakFlow, au stade du cadrage. Hors ligne sur le terrain : la super app mobile React Native (hôte Re.Pack), ses mini-apps en Module Federation et son stockage local op-sqlite chiffré par SQLCipher, avec une outbox de commandes. Dans le navigateur : l'admin web Nuxt 4. Sur une VM Oracle Cloud ARM64 sous Docker Compose, Caddy termine le HTTPS et route vers WSO2 API Manager, Keycloak et Nginx (bundles des mini-apps). Mobile et admin se connectent à Keycloak en OIDC Authorization Code + PKCE. WSO2, avec Keycloak pour Key Manager, transmet les appels à core-api (Spring Boot 4, Flowable 8 intégré), qui valide les JWT Keycloak. Sur un réseau interne non exposé : HAPI FHIR R4, appelé par core-api en FHIR REST, et PostgreSQL avec trois bases, core, fhir et keycloak. Keycloak envoie le code à usage unique des patients par Resend.",
        cartouche: {
          title: 'OutbreakFlow — vue conteneurs (C4 niveau 2)',
          version: 'v0 · cadrage du 7 déc. 2026',
          note: 'susceptible de changer',
        },
        boundaries: {
          field: 'Terrain — fonctionne hors ligne',
          browser: 'Navigateur',
          vm: 'Oracle Cloud VM · ARM64 · Docker Compose',
          internal: 'Réseau interne — non exposé',
        },
        nodes: {
          app: {
            name: 'Super app mobile',
            tech: '[React Native, Re.Pack host]',
            resp: 'Shell : base locale, outbox, synchro, authentification',
          },
          miniApps: { name: 'Mini-apps', tech: '[Module Federation]', resp: 'Pros et patient' },
          store: { name: 'Stockage local', tech: '[op-sqlite + SQLCipher]', resp: 'Outbox de commandes' },
          admin: { name: 'Admin web', tech: '[Nuxt 4, PrimeVue, bpmn-js]', resp: 'Cas, FHIR, questionnaires' },
          caddy: { name: 'Caddy', tech: '[reverse proxy HTTPS]', resp: 'Route gw. · auth. · mini.' },
          nginx: { name: 'Nginx', tech: '[bundles des mini-apps, versionnés]', resp: 'Sert les bundles Re.Pack' },
          keycloak: { name: 'Keycloak', tech: '[IAM, OIDC]', resp: 'Identités, rôles, jetons' },
          wso2: { name: 'WSO2 API Manager', tech: '[passerelle API]', resp: 'Reçoit les appels API' },
          coreApi: {
            name: 'core-api',
            tech: '[Spring Boot 4, Flowable 8 intégré]',
            resp: 'Façade métier, orchestration BPMN',
          },
          hapi: { name: 'HAPI FHIR', tech: '[R4, JPA]', resp: 'Donnée clinique, source de vérité' },
          pgCore: { name: 'core', tech: '[PostgreSQL]', resp: 'État Flowable, stocks, messages, audit' },
          pgFhir: { name: 'fhir', tech: '[PostgreSQL]', resp: 'Base de HAPI FHIR' },
          pgKeycloak: { name: 'keycloak', tech: '[PostgreSQL]', resp: 'Base de Keycloak' },
          resend: { name: 'Resend', tech: '[e-mail, externe]', resp: 'Code à usage unique patient' },
        },
        rels: {
          loads: 'charge',
          readsWrites: 'lit · écrit',
          bundles: 'HTTPS · bundles des mini-apps',
          pkce: 'OIDC Authorization Code + PKCE',
          syncPush: 'push : outbox, commandes idempotentes',
          syncPull: 'pull?cursor=',
          api: 'HTTPS · appels API',
          routeMini: 'mini.<domaine>',
          routeAuth: 'auth.<domaine>',
          routeGw: 'gw.<domaine>',
          keyManager: 'Key Manager',
          apiCalls: 'appels API · /api/sync',
          jwt: 'valide les JWT Keycloak',
          fhirRest: 'FHIR REST interne',
          sql: 'SQL',
          smtp: 'SMTP · code à usage unique',
        },
        legendTitle: 'Légende',
        legend: {
          sync: 'requête synchrone',
          deferred: 'synchro différée',
          auth: 'authentification',
          boundary: 'frontière',
          container: 'conteneur',
          database: 'base de données',
          external: 'conteneur externe',
          flow: 'flux numéroté',
        },
        flowsTitle: 'Flux numérotés',
        flows: [
          "Un signalement est saisi hors ligne et écrit dans l'outbox locale.",
          "Au retour du réseau, la synchro pousse l'outbox via WSO2 vers core-api.",
          'core-api fait avancer le processus Flowable et écrit la ressource FHIR.',
          'La tâche suivante redescend au téléphone par pull.',
        ],
      },
      diagramToggle: "Voir le schéma d'architecture",
    },
    offers: {
      eyebrow: 'Quatre façons de commencer',
      title: 'Travailler ensemble',
      intro: 'Le MVP en 21 jours démarre à 7 500 $ ; les autres missions sont chiffrées après un premier appel.',
      mainBadge: 'Offre phare',
      details: "Le détail de l'offre",
      items: [
        {
          title: 'MVP SaaS en 21 jours',
          text: 'Un cadrage que vous validez, puis un produit mis en production au jour 21. Le code, les comptes et la documentation sont à votre nom.',
          price: 'À partir de 7 500 $',
        },
        {
          title: 'Mission longue',
          text: "J'intègre votre équipe comme ingénieur senior ou tech lead, à distance, sur la durée.",
          price: 'Sur devis',
        },
        {
          title: "Accompagnement d'équipe",
          text: "Revues de code et décisions d'architecture, aux côtés de l'équipe qui construit.",
          price: 'Sur devis',
        },
        {
          title: 'Audit ou conseil',
          text: 'Un regard extérieur sur votre code ou votre architecture. Un rapport écrit en quelques jours.',
          price: 'Sur devis',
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
      eyebrow: 'Contact',
      titleBefore: 'Parlons de vos ',
      titleNumber: '21',
      titleAfter: ' jours.',
      text: "Trente minutes pour comprendre votre projet et vous dire si les 21 jours sont réalistes.",
      availabilityLead: 'Prochain créneau de démarrage :',
      copy: "Copier l'adresse",
      copied: 'Adresse copiée',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      about: {
        title: 'À propos',
        text: "Ingénieur senior et tech lead, je construis des produits web et mobile depuis 2016 : notamment chez Orange Sénégal, puis pour Gebeya, Socium et Djoubo, et en 2026 pour l'Institut Pasteur de Dakar, où j'ai bâti le service de formulaires d'un programme national de surveillance sanitaire. Basé à Dakar, je travaille à distance.",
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
      offers: 'Work together',
    },
    cta: { book: 'Book a 30-min call', bookShort: 'Book a call' },
    hero: {
      meta: [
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
          ', a senior freelance engineer: AI, digital health, architecture. Based in Dakar, working remotely. You leave with a live product, the code and the accounts in your name.',
      },
      bigNumber: '21',
      bigNumberUnit: 'days',
      secondaryCta: "See what I've delivered",
      sunPause: { pause: 'Pause the animation', resume: 'Resume the animation' },
      foot: [
        {
          title: 'Scoping',
          text: 'Scope, mockups, technical choices. You approve before any development starts.',
        },
        { title: 'Development', text: 'A demo every week, in the real product.' },
        { title: 'Day 21', text: 'In production. Code, accounts and docs in your name.' },
      ],
    },
    days: {
      eyebrow: 'The method',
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
          phase: 1,
          title: 'Decide everything before coding',
          text: 'The written scope, the screen mockups, the technical choices and the list of accounts to open in your name.',
        },
        {
          range: 'D7 · Scoping',
          phase: 3,
          title: 'Your approval',
          text: 'You review and approve the scoping. No development starts before your go-ahead.',
        },
        {
          range: 'D8 – D10 · Development',
          phase: 2,
          title: 'Foundations',
          text: 'Authentication, database, automatic deployment. The product exists online, still empty but real.',
        },
        {
          range: 'D11 – D17 · Development',
          phase: 4,
          title: 'Core features + payment',
          text: 'The journey that gives your product its value, from sign-up to payment. A demo every week, in the real product.',
        },
        {
          range: 'D18 – D20 · Development',
          phase: 5,
          title: 'Tests and measurements',
          text: 'Tests of the critical journeys, performance measurements, fixes. Nothing new comes in: we make it solid.',
        },
        {
          range: 'D21 · Delivery',
          phase: 6,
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
      eyebrow: 'Client missions',
      title: "What I've delivered",
      intro:
        'Before freelancing: senior engineer and tech lead on products in service. Five missions, systems that people use to do their work.',
      note: 'Facts taken from the case study of each mission — no invented testimonials.',
      caseStudy: 'Read the case study',
    },
    lab: {
      eyebrow: 'Digital health & architecture experiments',
      title: 'The lab',
      intro:
        'Personal projects, not client missions. What happens when you hand a medical standard to an AI agent, and a validator has the last word? The figures come from each project’s own evaluation.',
      statusLabels: { live: 'Live', private: 'Private', 'in-progress': 'In progress' },
      entryLabel: 'Experiment',
      newTab: 'opens in a new tab',
      duo: {
        title: 'Kola Duo',
        status: 'Open beta',
        proof: 'Shows I take a mobile app from the idea to a public beta and App Store review.',
        text: 'A mobile budgeting app for two, designed as a cooperative game (Expo, Supabase). Open beta on iPhone, in review with Apple for the App Store.',
        linkLabel: 'Read about Kola Duo',
      },
    },
    build: {
      eyebrow: 'Built in public · in progress, scoped Dec. 2026',
      title: 'OutbreakFlow',
      proof: 'Meant to show that a field app can work without a network, then sync.',
      intro: 'An architecture experiment I document as I go. So far only the scoping exists: nothing is delivered, everything is still to be proven.',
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
      diagram: {
        title: 'OutbreakFlow — container view (C4 level 2)',
        desc: 'C4 container view of OutbreakFlow, at the scoping stage. Offline in the field: the React Native mobile super app (Re.Pack host), its Module Federation mini-apps and its op-sqlite local storage encrypted with SQLCipher, holding a command outbox. In the browser: the Nuxt 4 web admin. On an Oracle Cloud ARM64 VM running Docker Compose, Caddy terminates HTTPS and routes to WSO2 API Manager, Keycloak and Nginx (mini-app bundles). Mobile and admin sign in with Keycloak using OIDC Authorization Code + PKCE. WSO2, with Keycloak as Key Manager, forwards the calls to core-api (Spring Boot 4, embedded Flowable 8), which validates the Keycloak JWTs. On an internal network that is not exposed: HAPI FHIR R4, called by core-api over FHIR REST, and PostgreSQL with three databases, core, fhir and keycloak. Keycloak e-mails the patient one-time code through Resend.',
        cartouche: {
          title: 'OutbreakFlow — container view (C4 level 2)',
          version: 'v0 · scoping of 7 Dec. 2026',
          note: 'subject to change',
        },
        boundaries: {
          field: 'Field — works offline',
          browser: 'Browser',
          vm: 'Oracle Cloud VM · ARM64 · Docker Compose',
          internal: 'Internal network — not exposed',
        },
        nodes: {
          app: {
            name: 'Mobile super app',
            tech: '[React Native, Re.Pack host]',
            resp: 'Shell: local database, outbox, sync, authentication',
          },
          miniApps: { name: 'Mini-apps', tech: '[Module Federation]', resp: 'Health staff, patient' },
          store: { name: 'Local storage', tech: '[op-sqlite + SQLCipher]', resp: 'Command outbox' },
          admin: { name: 'Web admin', tech: '[Nuxt 4, PrimeVue, bpmn-js]', resp: 'Cases, FHIR, questionnaires' },
          caddy: { name: 'Caddy', tech: '[reverse proxy HTTPS]', resp: 'Routes gw. · auth. · mini.' },
          nginx: { name: 'Nginx', tech: '[mini-app bundles, versioned]', resp: 'Serves the Re.Pack bundles' },
          keycloak: { name: 'Keycloak', tech: '[IAM, OIDC]', resp: 'Identities, roles, tokens' },
          wso2: { name: 'WSO2 API Manager', tech: '[API gateway]', resp: 'Receives the API calls' },
          coreApi: {
            name: 'core-api',
            tech: '[Spring Boot 4, Flowable 8 embedded]',
            resp: 'Business facade, BPMN orchestration',
          },
          hapi: { name: 'HAPI FHIR', tech: '[R4, JPA]', resp: 'Clinical data, source of truth' },
          pgCore: { name: 'core', tech: '[PostgreSQL]', resp: 'Flowable state, stock, messages, audit' },
          pgFhir: { name: 'fhir', tech: '[PostgreSQL]', resp: 'HAPI FHIR database' },
          pgKeycloak: { name: 'keycloak', tech: '[PostgreSQL]', resp: 'Keycloak database' },
          resend: { name: 'Resend', tech: '[e-mail, external]', resp: 'Patient one-time code' },
        },
        rels: {
          loads: 'loads',
          readsWrites: 'read · write',
          bundles: 'HTTPS · mini-app bundles',
          pkce: 'OIDC Authorization Code + PKCE',
          syncPush: 'push: outbox, idempotent commands',
          syncPull: 'pull?cursor=',
          api: 'HTTPS · API calls',
          routeMini: 'mini.<domain>',
          routeAuth: 'auth.<domain>',
          routeGw: 'gw.<domain>',
          keyManager: 'Key Manager',
          apiCalls: 'API calls · /api/sync',
          jwt: 'validates Keycloak JWTs',
          fhirRest: 'internal FHIR REST',
          sql: 'SQL',
          smtp: 'SMTP · one-time code',
        },
        legendTitle: 'Legend',
        legend: {
          sync: 'synchronous request',
          deferred: 'deferred sync',
          auth: 'authentication',
          boundary: 'boundary',
          container: 'container',
          database: 'database',
          external: 'external container',
          flow: 'numbered flow',
        },
        flowsTitle: 'Numbered flows',
        flows: [
          'A case report is entered offline and written to the local outbox.',
          'When the network returns, sync pushes the outbox through WSO2 to core-api.',
          'core-api advances the Flowable process and writes the FHIR resource.',
          'The next task comes back down to the phone through pull.',
        ],
      },
      diagramToggle: 'See the architecture diagram',
    },
    offers: {
      eyebrow: 'Four ways to start',
      title: 'Work together',
      intro: 'The 21-day MVP starts at $7,500; the other engagements are quoted after a first call.',
      mainBadge: 'Flagship offer',
      details: 'Offer details (in French)',
      items: [
        {
          title: 'SaaS MVP in 21 days',
          text: 'A scoping that you approve, then a product in production on day 21. The code, the accounts and the documentation are in your name.',
          price: 'From $7,500',
        },
        {
          title: 'Long-term engagement',
          text: 'I join your team as a senior engineer or tech lead, remotely, for the long run.',
          price: 'Quoted on request',
        },
        {
          title: 'Team coaching',
          text: 'Code reviews and architecture decisions, alongside the team that is building.',
          price: 'Quoted on request',
        },
        {
          title: 'Audit or consulting',
          text: 'An outside view of your code or your architecture. A written report within a few days.',
          price: 'Quoted on request',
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
      eyebrow: 'Contact',
      titleBefore: "Let's talk about your ",
      titleNumber: '21',
      titleAfter: ' days.',
      text: 'Thirty minutes to understand your project and tell you whether 21 days is realistic.',
      availabilityLead: 'Next start slot:',
      copy: 'Copy the address',
      copied: 'Address copied',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      about: {
        title: 'About',
        text: "Senior engineer and tech lead, I have been building web and mobile products since 2016: notably at Orange Senegal, then for Gebeya, Socium and Djoubo, and in 2026 for the Institut Pasteur de Dakar, where I built the forms service of a national health surveillance programme. Based in Dakar, I work remotely.",
      },
    },
    seo: {
      title: 'Adonai Nangui — Your SaaS MVP live in 21 days, freelance',
      description:
        'Freelance in Dakar: your SaaS MVP live in 21 days. Senior engineer in digital health, AI and architecture, working remotely. Book a call to scope your project.',
    },
  },
};
