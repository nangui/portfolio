/**
 * The technologies that have a page of their own, in the order of the home page. A page lists
 * the projects whose `stack` names the technology; `notes` says what he did with it there.
 * A project without a note is listed with its usual line.
 */
import { projects, type Project, type Titled } from './projects';

export type Tech = {
  slug: string;
  name: string;
  /** Names used in projects' `stack` that count as this technology */
  match: string[];
  /** The page's opening sentence: it starts with the search it answers */
  summary: string;
  description: string;
  usuallyWith: string;
  testedWith?: string;
  notes: Record<string, { label: string; text: string }>;
  how: Titled[];
  faq: Array<{ question: string; answer: string }>;
  /** An article on the subject, when there is one */
  read?: { label: string; href: string; lang?: string };
};

const where = 'Remotely from Dakar, on GMT, in English or in French. Part-time from January 2027.';

export const stack: Tech[] = [
  {
    slug: 'nextjs',
    name: 'Next.js',
    match: ['Next.js'],
    summary: 'Freelance Next.js developer. I have shipped it in production for four companies, from a first screen to a main app worked on by six developers.',
    description:
      'Freelance Next.js developer based in Dakar, working remotely. Next.js shipped in production at Pacify, Smili, Djoubo and Orange: layered architecture, tested, documented.',
    usuallyWith: 'React, TypeScript, Supabase or Prisma, PostgreSQL',
    testedWith: 'Vitest, Testing Library, Playwright',
    notes: {
      pacify: { label: 'The main web app, on the App Router', text: 'Pages, route handlers as the backend, server repositories, and a test suite beside the code.' },
      smili: { label: 'The web app of a payroll product', text: 'Billing, sign-in, settings and banking flows, with repositories between the screens and the API.' },
      djoubo: { label: 'The booking app for businesses and travellers', text: 'One of the front ends I chose and set up as tech lead.' },
      orange: { label: 'The proof of concept of a decoupled shop', text: 'A Next.js front end on a Drupal API, which brought React to the digital centre.' },
    },
    how: [
      { title: 'Layers you can test', text: 'Screens talk to repositories, repositories talk to the API. Each layer is tested on its own.' },
      { title: 'Adapters around third parties', text: 'Every outside service sits behind an interface, so it can be mocked today and replaced tomorrow.' },
      { title: 'Screens before the API', text: 'Mocked data in development, so the interface ships while the backend is still being written.' },
      { title: 'Written down', text: 'The architecture is in the repository as notes a new developer can read on day one.' },
    ],
    faq: [
      { question: 'Can you join a team that already has a Next.js app?', answer: 'Yes. That is how I worked at Pacify: inside an existing team and codebase, on the main app, with code review and a shared backlog.' },
      { question: 'Can you start one from nothing?', answer: 'Yes. For a founder I scope it, choose the platform and the stack with you, and put a first version in production at a fixed price.' },
      { question: 'Do you also handle the backend?', answer: 'Yes. Route handlers inside Next.js when that is enough, or a separate Node.js backend on NestJS or Express with PostgreSQL when it is not.' },
      { question: 'Where and when do you work?', answer: where },
    ],
    read: { label: 'Read: a Next.js architecture in layers (in French)', href: '/fr/blog/architecture-nextjs-couches-testabilite', lang: 'fr' },
  },
  {
    slug: 'react-native',
    name: 'React Native',
    match: ['React Native'],
    summary: 'Freelance React Native developer. Two apps of my own built with Expo, one of them on the App Store, and the mobile apps of a booking platform.',
    description:
      'Freelance React Native and Expo developer based in Dakar, working remotely. Kola Duo on the App Store, Kalabash on its way, and the iOS and Android apps of Djoubo.',
    usuallyWith: 'Expo, TypeScript, Reanimated, TanStack Query, Supabase',
    notes: {
      kalabash: { label: 'A match-3 game on Expo', text: 'The game core is plain TypeScript, and the app bundles every asset so it plays without a connection.' },
      'kola-duo': { label: 'A budgeting app for two, on the App Store', text: 'Entry that stays fast, updates shown before the server answers, and sends that never duplicate.' },
      djoubo: { label: 'The iOS and Android apps of a booking platform', text: 'Built alongside the web app, on the same backend.' },
    },
    how: [
      { title: 'Animate on the UI thread', text: 'Touch feedback goes through Reanimated, so a key responds even when JavaScript is busy.' },
      { title: 'Show the change first', text: 'The screen updates at once and the request follows. If it fails, the screen goes back and says so.' },
      { title: 'Sends that can be repeated', text: 'Each entry carries an identifier made on the device, so a retry never creates a duplicate.' },
      { title: 'Rules on the server', text: 'What must not be cheated is computed in the database, never in the app.' },
    ],
    faq: [
      { question: 'Have you taken an app through App Store review?', answer: 'Yes. Kola Duo is on the App Store, and Kalabash has builds on TestFlight.' },
      { question: 'Expo or bare React Native?', answer: 'Expo by default. It covers most products and keeps builds and updates simple. I leave it only when a native module requires it.' },
      { question: 'Can you build the backend too?', answer: 'Yes. Supabase with row-level security for a small product, or a Node.js backend with PostgreSQL.' },
      { question: 'Where and when do you work?', answer: where },
    ],
    read: { label: 'Read: the path of a tap in a React Native app (in French)', href: '/fr/blog/trajet-tap-react-native', lang: 'fr' },
  },
  {
    slug: 'vuejs',
    name: 'Vue.js',
    match: ['Vue.js', 'Nuxt'],
    summary: 'Freelance Vue.js and Nuxt developer. A public recruitment portal on Nuxt, made to be found by search engines, and a platform of my own that runs on entry-level phones.',
    description:
      'Freelance Vue.js and Nuxt developer based in Dakar, working remotely. A recruitment portal on Nuxt at Socium, Lisalisi, a platform of his own on Nuxt and Cloudflare, and a Chrome extension in Vue.',
    usuallyWith: 'Nuxt, TypeScript, a headless CMS or a Node.js API',
    notes: {
      socium: { label: 'The recruitment portal, on Nuxt', text: 'A public job site rendered on the server, with its content in a headless CMS.' },
      lisalisi: { label: 'A mutual-aid platform, on Nuxt', text: 'A guide, mentor pages and mentoring requests, rendered on the server for entry-level phones.' },
    },
    how: [
      { title: 'Rendered on the server', text: 'A public page arrives as HTML, so it is fast to read and easy to index.' },
      { title: 'Content apart from code', text: 'Editors publish in a headless CMS. No release is needed to change a page.' },
      { title: 'Typed from end to end', text: 'TypeScript in the components and in the data they receive.' },
    ],
    faq: [
      { question: 'Vue or React?', answer: 'I work in both. I follow what your team already uses, and on a new product I choose with you during the scoping.' },
      { question: 'Do you also handle the backend?', answer: 'Yes. At Socium the backends were on NestJS and Koa, with MongoDB.' },
      { question: 'Where and when do you work?', answer: where },
    ],
  },
  {
    slug: 'nodejs',
    name: 'Node.js',
    match: ['Node.js'],
    summary: 'Freelance Node.js backend developer. NestJS, Express and GraphQL services in production, and my own open-source framework for NestJS.',
    description:
      'Freelance Node.js backend developer based in Dakar, working remotely. NestJS, Express and GraphQL services in production, PostgreSQL, and Perch, an open-source framework for NestJS.',
    usuallyWith: 'NestJS or Express, TypeScript, PostgreSQL, Prisma, Docker',
    testedWith: 'Vitest or Jest, with in-memory doubles for what leaves the domain',
    notes: {
      perch: { label: 'My own framework, on NestJS', text: 'Seven packages that turn a TypeScript declaration into an admin panel.' },
      tecafrik: { label: 'Services behind a GraphQL schema', text: 'For TrueTMS, a transport management system, in a team of five developers.' },
      smili: { label: 'An API on Express and Prisma', text: 'Endpoints for the billing, settings and banking flows of a payroll product.' },
      'institut-pasteur-dakar': { label: 'A service that replaced a legacy one', text: 'On NestJS, route by route, with the same HTTP contract and no downtime window.' },
      socium: { label: 'The backends of an HR system', text: 'Document, payroll and performance modules on NestJS and Koa.' },
    },
    how: [
      { title: 'The domain in the middle', text: 'Business rules do not know the database or the framework. Everything else reaches them through a port.' },
      { title: 'The database as the source of truth', text: 'An event is written in the same transaction as the data, then published. A messaging outage loses nothing.' },
      { title: 'Tests that run anywhere', text: 'End-to-end tests run against in-memory doubles, with no database and no broker to start.' },
      { title: 'A contract before a rewrite', text: 'A service is replaced route by route behind the same contract, and each step can be undone.' },
    ],
    faq: [
      { question: 'Which framework do you use?', answer: 'NestJS for a product that will grow, Express or Hono for a small service. I follow what your team already runs.' },
      { question: 'Can you replace a service that is in production?', answer: 'Yes. At Institut Pasteur de Dakar the legacy service was replaced one route at a time, with no change in the client applications.' },
      { question: 'Do you also build the front end?', answer: 'Yes. Most of my missions are frontend-led: Next.js, React, Angular or Vue, with the Node.js backend behind.' },
      { question: 'Where and when do you work?', answer: where },
    ],
    read: { label: 'Read: replacing a service in production with no downtime window (in French)', href: '/fr/blog/migration-service-production-contrat-constant', lang: 'fr' },
  },
  {
    slug: 'typescript',
    name: 'TypeScript',
    match: ['TypeScript'],
    summary: 'Freelance TypeScript developer. It is the language of nearly everything I ship, from a game core to a NestJS framework.',
    description:
      'Freelance TypeScript developer based in Dakar, working remotely. TypeScript on the front end, the backend and mobile: Next.js, NestJS, React Native, and an open-source framework.',
    usuallyWith: 'Next.js, React Native, NestJS, Angular',
    notes: {
      kalabash: { label: 'A game core with no dependency', text: 'Rules, generator and replays in plain TypeScript, the same result from the same seed.' },
      perch: { label: 'A framework declared in types', text: 'A resource is a TypeScript declaration, and the admin panel follows from it.' },
      gebeya: { label: 'Types shared across 13 micro-frontends', text: 'A core module exports what the parts have in common.' },
    },
    how: [
      { title: 'Strict from the first commit', text: 'Strict mode on, and no escape hatch left in the code that ships.' },
      { title: 'Types at the edges', text: 'What comes from a form, an API or a database is checked where it enters.' },
      { title: 'Boundaries held by lint rules', text: 'Which package may import which is a rule the build enforces.' },
    ],
    faq: [
      { question: 'Can you move a JavaScript codebase to TypeScript?', answer: 'Yes, step by step: the build accepts both, and files move as they are touched.' },
      { question: 'Front end or backend?', answer: 'Both, in the same language: Next.js or React Native in front, NestJS or Express behind.' },
      { question: 'Where and when do you work?', answer: where },
    ],
  },
  {
    slug: 'laravel',
    name: 'Laravel',
    match: ['Laravel'],
    summary: 'Freelance Laravel developer. The backend and the back office of a booking platform, and APIs for Orange Sénégal.',
    description:
      'Freelance Laravel developer based in Dakar, working remotely. The Laravel backend and Filament back office of Djoubo, with four payment gateways, and APIs for Orange Sénégal.',
    usuallyWith: 'Filament, Reverb, PostgreSQL or MySQL, a React or Astro front end',
    notes: {
      djoubo: { label: 'The backend and the back office', text: 'An API for the web and mobile apps, four payment gateways, and administration on Filament.' },
      orange: { label: 'APIs for internal tools', text: 'Company sign-in, roles and reminders for a mood board, and services of an HR self-service.' },
    },
    how: [
      { title: 'A back office without front-end work', text: 'Filament gives the operations team its screens from PHP declarations.' },
      { title: 'One API for web and mobile', text: 'The same endpoints serve the React web app and the React Native apps.' },
      { title: 'Payments behind one interface', text: 'Each gateway is an implementation. Adding one does not touch the booking code.' },
    ],
    faq: [
      { question: 'Can you take over an existing Laravel project?', answer: 'Yes. Djoubo was a takeover: I modernised the code and the architecture while the product kept running.' },
      { question: 'Do you also build the front end?', answer: 'Yes: React, Next.js, Astro for a landing page, and React Native for mobile.' },
      { question: 'Where and when do you work?', answer: where },
    ],
  },
  {
    slug: 'angular',
    name: 'Angular',
    match: ['Angular'],
    summary: 'Freelance Angular developer. Thirteen micro-frontends at Gebeya, an HR system at Socium, and a component library shared by three applications.',
    description:
      'Freelance Angular developer and frontend architect based in Dakar, working remotely. Micro-frontends with Single-SPA at Gebeya, an HR system at Socium, a shared component library.',
    usuallyWith: 'TypeScript, RxJS, NgRx, a NestJS backend',
    testedWith: 'Jest',
    notes: {
      gebeya: { label: 'Thirteen micro-frontends', text: 'Angular and React side by side under Single-SPA, each part with its own deployment.' },
      socium: { label: 'The screens of an HR system', text: 'Document, payroll and performance modules.' },
      'institut-pasteur-dakar': { label: 'A component library for three applications', text: 'Nineteen components, an administration console and a form rendering engine.' },
      orange: { label: 'HR and fibre customer tools', text: 'The interface of an HR self-service, and modules for managing fibre customers.' },
    },
    how: [
      { title: 'Split where teams split', text: 'A micro-frontend follows a team’s boundary, and goes live without waiting for the others.' },
      { title: 'Extract before duplicating', text: 'A component used twice moves to a versioned library.' },
      { title: 'Load the framework once', text: 'Shared dependencies are served once to every part of the page.' },
    ],
    faq: [
      { question: 'When are micro-frontends worth it?', answer: 'When several teams ship to the same product and block each other. For one team they add cost without benefit, and I will say so.' },
      { question: 'Can Angular and React live in the same app?', answer: 'Yes. At Gebeya both ran in the same page under Single-SPA.' },
      { question: 'Where and when do you work?', answer: where },
    ],
  },
  {
    slug: 'astro',
    name: 'Astro',
    match: ['Astro'],
    summary: 'Freelance Astro developer. This site is built with it, and so is the landing page of Djoubo, which marketing publishes without a developer.',
    description:
      'Freelance Astro developer based in Dakar, working remotely. Static, fast, accessible sites: this portfolio, and the landing page of Djoubo, deployed apart from its app.',
    usuallyWith: 'TypeScript, plain CSS, Vercel or DigitalOcean',
    testedWith: 'axe, Lighthouse and Playwright, on every change',
    notes: {
      djoubo: { label: 'The landing page, apart from the app', text: 'It goes live on its own, loads fast, and the marketing team publishes without a developer.' },
    },
    how: [
      { title: 'HTML first', text: 'Pages are static files. JavaScript is added only where something reacts.' },
      { title: 'Accessible by test', text: 'Every page is checked against WCAG 2.2 AA in a real browser before it ships.' },
      { title: 'Fonts and images served from the site', text: 'No third-party request stands between the visitor and the first paint.' },
    ],
    faq: [
      { question: 'When is Astro the right choice?', answer: 'For a site that is read more than it is used: a landing page, documentation, a blog. For an application behind a sign-in I choose Next.js or Nuxt.' },
      { question: 'Can marketing edit the site without you?', answer: 'Yes. Content lives in files or in a headless CMS, and publishing does not need a developer.' },
      { question: 'Where and when do you work?', answer: where },
    ],
  },
];

export const techBySlug = (slug: string): Tech | undefined => stack.find((tech) => tech.slug === slug);

/** The projects built with a technology, in the order of the Work page */
export const projectsOf = (tech: Tech): Project[] =>
  projects.filter((project) => project.stack.some((name) => tech.match.includes(name)));

/** The technologies of a project that have a page */
export const techsOf = (project: Project): Tech[] =>
  stack.filter((tech) => project.stack.some((name) => tech.match.includes(name)));
