/**
 * Every project shown on the site, in the order of the Work page. Each fact here was checked
 * against the repository's history or confirmed by Adonai. Rules that hold for every entry:
 * a team size is the one he gave, never a count of git authors; a client's own customer is not
 * named without its agreement; nothing about a project that has not been cleared for display.
 */
export type Titled = { title: string; text: string };

export type Project = {
  slug: string;
  name: string;
  /** 'own' for his own products, 'client' for missions */
  kind: 'own' | 'client';
  /** Row label on the lists, then the sentence under it */
  label: string;
  line: string;
  /** Short form for the lists ("2025 – 2026"), long form for the page */
  years: string;
  period: string;
  role: string;
  where?: string;
  team?: string;
  stack: string[];
  /** One sentence, the first thing the page says */
  summary: string;
  /** Meta description of the page */
  description: string;
  built: Titled[];
  decisions?: Titled[];
  /** What stays after the mission; `figure` is drawn on the accent colour */
  left?: Array<Titled & { figure?: string }>;
  links?: Array<{ label: string; href: string }>;
  /** Files of src/assets/work, with what each one shows */
  images?: Array<{ file: string; alt: string }>;
  /** Shown in the hover preview when the project has no image */
  fact?: string;
  /** Position among the six projects of the home page */
  home?: number;
};

export const projects: Project[] = [
  {
    slug: 'kalabash',
    name: 'Kalabash',
    kind: 'own',
    label: 'My own match-3 game across Africa',
    line: '306 levels, 38 places, 29 countries. Coming to the App Store.',
    years: '2026',
    period: '2026, in progress',
    role: 'Design and development, my own product',
    where: 'Dakar',
    stack: ['React Native', 'Expo', 'TypeScript', 'three.js', 'Blender', 'Python'],
    summary: 'A match-3 game that travels across Africa, one real place at a time. I design it, build it and draw its places.',
    description:
      'Kalabash, my own match-3 game across Africa: 306 levels, 38 places, 29 countries. An Expo app with a deterministic game core in TypeScript and places rendered from Blender.',
    built: [
      { title: 'A deterministic game core', text: 'Rules, level generator and replays in plain TypeScript, with no dependency. The same seed always gives the same game.' },
      { title: 'The Expo app', text: 'The iPhone app, with every asset bundled so it plays without a connection.' },
      { title: 'Places drawn from research', text: 'Each place is researched first, then modelled and rendered by a Blender pipeline written in Python.' },
      { title: 'Music by place', text: 'Each place plays in the musical genre it is known for.' },
    ],
    decisions: [
      { title: 'Keep the rules apart from the screen', text: 'The core imports nothing. The renderer reads its state and sends it actions, and a lint rule fails the build if that boundary is crossed.' },
      { title: 'Replays as tests', text: 'Recorded games are replayed on every change. If a rule moves by accident, a replay stops matching.' },
      { title: 'Write decisions down', text: 'Each architecture decision is a short record in the repository. A change of mind is a new record, never an edit.' },
    ],
    images: [
      { file: 'kalabash-goree.jpg', alt: 'Kalabash level art seen from above: the island of Gorée, with its houses and the sea around it' },
      { file: 'kalabash-dakar.jpg', alt: 'Kalabash level art seen from above: a market square in Dakar, with stalls and people' },
      { file: 'kalabash-lagos.jpg', alt: 'Kalabash level art seen from above: a street in Lagos' },
    ],
    links: [{ label: 'The game’s page', href: '/kalabash' }],
    home: 1,
  },
  {
    slug: 'perch',
    name: 'Perch',
    kind: 'own',
    label: 'My own open-source framework',
    line: 'An admin panel for NestJS, declared in TypeScript. Seven packages on npm.',
    years: '2026',
    period: 'August 2026, in progress',
    role: 'Author and maintainer',
    stack: ['NestJS', 'Node.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'React'],
    summary: 'An open-source framework for NestJS: declare a resource in TypeScript and get a full admin panel, without writing front-end code.',
    description:
      'Perch, an open-source admin panel framework for NestJS by Adonai Nangui: resources declared in TypeScript, seven packages published on npm under @perchjs.',
    built: [
      { title: 'Seven packages, one version', text: 'Published on npm under @perchjs and released together.' },
      { title: 'Forms and tables from a declaration', text: 'Eighteen field types, eleven table columns, filters, actions and bulk actions, drawn from the TypeScript that declares the resource.' },
      { title: 'Relations and nested forms', text: 'Relation managers, and a nested repeater saved in one transaction.' },
      { title: 'Dashboards, search and export', text: 'Charts and figures on a dashboard, one search across every resource, and a table exported to CSV.' },
      { title: 'Open to extension', text: 'A third-party module can extend a form it does not own.' },
    ],
    decisions: [
      { title: 'Acceptance milestones held by tests', text: 'Each milestone of a release is a named test. The release is closed when they pass.' },
      { title: 'A decision record for each choice', text: 'Fifty-one records, each with the rule that would reopen it.' },
      { title: 'Publish without a token', text: 'The packages are published through npm trusted publishing.' },
    ],
    left: [{ figure: '51', title: 'decision records', text: 'Each one says what was chosen, why, and what would make it worth reopening.' }],
    images: [
      { file: 'perch-dashboard.png', alt: 'Perch dashboard of a bird-sightings panel: four figures, sightings by month as curves, and a ring chart of how certain they were' },
      { file: 'perch-table.png', alt: 'Perch table of bird sightings: search, filters, sortable columns, coloured badges and switches' },
      { file: 'perch-form.png', alt: 'Perch form that edits one bird sighting: species, observer, site, date, count and certainty' },
    ],
    links: [
      { label: 'Guide and one-minute video', href: 'https://nangui.github.io/perch/' },
      { label: 'Perch on GitHub', href: 'https://github.com/nangui/perch' },
      { label: 'Perch on npm', href: 'https://www.npmjs.com/package/@perchjs/nest' },
    ],
    home: 2,
  },
  {
    slug: 'pacify',
    name: 'Pacify',
    kind: 'client',
    label: 'Frontend-led fullstack developer, United States',
    line: 'Second-largest contributor to the main web app, in a team of six developers.',
    years: '2025 – 2026',
    period: 'October 2025 to August 2026',
    role: 'Frontend-led fullstack developer',
    where: 'United States, remote, via MassKode',
    team: 'Six developers, a designer, a PM, a DevOps, a hands-on CTO',
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase'],
    summary: 'Second-largest contributor to the main web app of a care platform that connects patients, practitioners and administrators.',
    description:
      'Pacify: ten months as a frontend-led fullstack developer on the main Next.js web app of a US care platform. Admin console, onboarding, scheduling, design system, and 31 documents left behind.',
    built: [
      { title: 'Admin console', text: 'Half of its commits, then its merge into the main app.' },
      { title: 'Onboarding and sign-in', text: 'The sign-up flow, and one sign-in that knows each role.' },
      { title: 'Visit notes', text: 'Notes written after a call, signed, and synced in the background.' },
      { title: 'Scheduling', text: 'Availability, bookings, and every calendar on one component.' },
      { title: 'Back office', text: 'List and detail views for the support and operations teams.' },
      { title: 'Design system', text: 'Storybook, visual regression tests, components split by level.' },
    ],
    decisions: [
      { title: 'Build without the backend', text: 'An adapter layer and mocked data, so screens ship before the API exists.' },
      { title: 'Catch visual changes', text: 'Storybook with self-hosted visual regression in the delivery pipeline.' },
      { title: 'One sign-in per workspace', text: 'An authentication layer that separates each audience cleanly.' },
      { title: 'One pattern for data', text: 'I rolled out the repository pattern the lead had seeded, and wrote its reference.' },
    ],
    left: [
      {
        figure: '31',
        title: 'documents in the repository',
        text: 'Architecture notes, migration notes, test guides, a cutover runbook and setup guides for new developers.',
      },
    ],
    fact: '31 documents left behind',
    home: 3,
  },
  {
    slug: 'tecafrik',
    name: 'Tecafrik',
    kind: 'client',
    label: 'Fullstack developer, in a team of five developers',
    line: 'TrueTMS, a transport management system for liquid freight and fleets: web app, services and GraphQL schema.',
    years: '2026',
    period: 'February to August 2026',
    role: 'Fullstack developer',
    where: 'United States, remote',
    team: 'Five developers, a QA, a product owner, two project managers',
    stack: ['React', 'Node.js', 'TypeScript', 'GraphQL'],
    summary: 'Six months inside the team that builds TrueTMS, a transport management system for liquid freight and fleet operations in the United States.',
    description:
      'Tecafrik: six months as a fullstack developer on TrueTMS, a US transport management system for liquid freight and fleets. React web app, Node.js services and GraphQL schema.',
    built: [
      { title: 'Web app', text: 'Screens of the two React applications, one for liquid freight and one for fleets, that logistics operators work in.' },
      { title: 'Services', text: 'Node.js services behind those screens, and integrations with accounting and telematics partners.' },
      { title: 'The business in the model', text: 'Tankers, pricing, routes and invoicing, modelled the way operators talk about them.' },
      { title: 'GraphQL schema', text: 'The contract between the two, kept in step with both sides.' },
    ],
    fact: 'TrueTMS: web, services, GraphQL',
    home: 4,
  },
  {
    slug: 'djoubo',
    name: 'Djoubo',
    kind: 'client',
    label: 'Tech lead, France',
    line: 'Chose the platform and the stack, then built the web and mobile apps.',
    years: '2025',
    period: 'January to December 2025',
    role: 'Tech lead and fullstack developer',
    where: 'France, remote',
    stack: ['Laravel', 'React', 'React Native', 'Next.js', 'Astro', 'Filament', 'DigitalOcean'],
    summary: 'A platform to book a vehicle with a driver, to or from an airport. As tech lead I chose where it runs and what it is built with, then built it.',
    description:
      'Djoubo: tech lead for a vehicle booking platform declared in France. Platform and stack chosen, web and mobile apps built, four payment gateways, three apps deployed apart.',
    built: [
      { title: 'Web and mobile apps', text: 'The booking app on the web, and the iOS and Android apps in React Native.' },
      { title: 'Four payment gateways', text: 'Stripe, PayPal, Mollie and Wave, so each region pays the way it is used to.' },
      { title: 'Back office', text: 'The administration interface, on Laravel Filament.' },
      { title: 'Real-time updates', text: 'Booking information kept in step between travellers, drivers and the back office.' },
    ],
    decisions: [
      { title: 'DigitalOcean as the platform', text: 'For its cost, and because a small team can run it without a dedicated operations person.' },
      { title: 'The landing page in Astro, apart from the app', text: 'It loads fast, goes live on its own, and the marketing team publishes without a developer.' },
      { title: 'Three apps deployed apart', text: 'The landing page, the app and the back office each go live separately. A change to one does not wait for the others.' },
    ],
    left: [{ figure: '3', title: 'apps deployed apart', text: 'The landing page, the app and the back office go live separately, so marketing publishes without a developer.' }],
    links: [{ label: 'Visit djoubo.eu', href: 'https://djoubo.eu' }],
    images: [{ file: 'djoubo-landing.png', alt: 'Djoubo home page: three-step booking form with departure, destination, date and time' }],
    home: 5,
  },
  {
    slug: 'socium',
    name: 'Socium',
    kind: 'client',
    label: 'Senior software engineer, Senegal',
    line: 'An HR system: documents, payroll, performance.',
    years: '2022 – 2024',
    period: 'November 2022 to September 2024',
    role: 'Senior software engineer',
    where: 'Senegal',
    stack: ['NestJS', 'Node.js', 'Angular', 'Vue.js', 'Nuxt', 'Strapi', 'Koa', 'TypeScript', 'MongoDB'],
    summary: 'A human resources information system: three modules and a recruitment portal, on Node.js backends.',
    description:
      'Socium: senior software engineer on a human resources information system in Senegal. Document, payroll and performance modules on NestJS and Angular, and a recruitment portal on Nuxt.',
    built: [
      { title: 'Documents', text: 'Where a company keeps and organises its HR documents.' },
      { title: 'Payroll', text: 'Payroll calculations, payslips and social declarations.' },
      { title: 'Performance', text: 'Objectives, evaluations and career planning for managers and HR.' },
      { title: 'Recruitment portal', text: 'A public job portal on Nuxt with a headless CMS, built to be found by search engines.' },
    ],
    decisions: [
      { title: 'Modules that stand on their own', text: 'Documents, payroll and performance share a base and evolve separately.' },
      { title: 'A decoupled recruitment portal', text: 'The public site is apart from the HR system, so content changes do not touch it.' },
    ],
    links: [{ label: 'Visit sociumjob.com', href: 'https://sociumjob.com' }],
    images: [{ file: 'socium-landing.png', alt: 'Socium home page: job search by keyword, country and contract type, followed by the latest offers on the market' }],
    home: 6,
  },
  {
    slug: 'smili',
    name: 'Smili',
    kind: 'client',
    label: 'Fullstack developer, via MassKode',
    line: 'The web app of a payroll product, and part of its API.',
    years: '2026',
    period: 'January to March 2026',
    role: 'Fullstack developer',
    where: 'Remote, via MassKode',
    stack: ['Next.js', 'React', 'TypeScript', 'Node.js', 'Express', 'Prisma', 'PostgreSQL'],
    summary: 'Three months on a payroll product: most of the commits of its web app, and part of its API.',
    description:
      'Smili: fullstack developer on a payroll product, via MassKode. Billing, sign-in, settings and banking flows in a Next.js web app, with an Express and Prisma API.',
    built: [
      { title: 'Web app', text: 'Billing, sign-in, settings and banking flows.' },
      { title: 'A layer between screens and API', text: 'Repositories sit between the pages and the API, so each side is tested on its own.' },
      { title: 'API', text: 'Endpoints on Express and Prisma for the flows above.' },
    ],
    fact: 'Web app and API',
  },
  {
    slug: 'institut-pasteur-dakar',
    name: 'Institut Pasteur de Dakar',
    kind: 'client',
    label: 'Fullstack software engineer, consultant',
    line: 'A legacy service replaced route by route, with no downtime window.',
    years: '2026',
    period: 'March to August 2026',
    role: 'Fullstack software engineer, consultant',
    where: 'Senegal',
    stack: ['NestJS', 'Node.js', 'Angular', 'TypeScript', 'PostgreSQL', 'Docker'],
    summary: 'The forms service of a national surveillance programme, designed and put in place of the legacy one, one route at a time.',
    description:
      'Institut Pasteur de Dakar: design and progressive replacement of the forms service of a national surveillance programme. NestJS, Angular, PostgreSQL. Four forms put into service in Senegal.',
    built: [
      { title: 'Forms service', text: 'The core of the platform, written to replace the legacy service one route at a time.' },
      { title: 'Shared component library', text: 'Nineteen components shared by three applications: extract rather than duplicate.' },
      { title: 'Administration console', text: 'Where forms are designed, versioned and published, without a developer.' },
      { title: 'Field data entry app', text: 'A custom form rendering engine for a web app that works offline.' },
      { title: 'Infrastructure and delivery', text: 'Per-environment configuration, integration and deployment pipelines.' },
    ],
    decisions: [
      { title: 'Reproduce the legacy HTTP contract exactly', text: 'The switchover happens route by route, every step is reversible, and no client application had to change.' },
      { title: 'Write events to the database before publishing them', text: 'One more worker to operate, against the guarantee that a messaging outage never reaches the person entering data in the field.' },
      { title: 'In-memory doubles rather than test containers', text: 'Anything leaving the domain goes through a port, and the end-to-end suite runs anywhere, with no database and no messaging.' },
      { title: 'Declare behaviour in the form schema', text: 'A new form no longer requires a developer, nor a redeployment of the backend.' },
      { title: 'Extract components before duplicating them', text: 'Three applications, one versioned library: a fix made once benefits all three.' },
    ],
    left: [{ figure: '4', title: 'forms put into service', text: 'In service in Senegal. The fourth needed no new code.' }],
    fact: 'Replaced route by route',
  },
  {
    slug: 'kola-duo',
    name: 'Kola Duo',
    kind: 'own',
    label: 'My own budgeting app for two',
    line: 'A couple keeps its budget together, as a cooperative game. On the App Store.',
    years: '2026',
    period: 'September 2026, in progress',
    role: 'Design and development, my own product',
    stack: ['React Native', 'Expo', 'TypeScript', 'Reanimated', 'Skia', 'TanStack Query', 'Supabase', 'PostgreSQL'],
    summary: 'A mobile app where a couple or a household keeps its budget together, as a cooperative game. I design and build all of it.',
    description:
      'Kola Duo, my own budgeting app for two, available on the App Store. An Expo app with a Supabase backend: game rules computed on the server, money stored as integers, entries that never duplicate.',
    built: [
      { title: 'Mobile app', text: 'Onboarding, sign-in, household creation, quick entry, history, quests, statistics and settings, in English and French.' },
      { title: 'Supabase backend', text: 'Row-level security on every table, and edge functions for invitations, notifications, subscription and account deletion.' },
      { title: 'QR code invitation', text: 'Two accounts linked into one household.' },
      { title: 'Tests on both sides', text: 'Unit tests in the app, and 199 assertions in the database on access rules and game rules.' },
    ],
    decisions: [
      { title: 'Compute the game on the server, never in the app', text: 'The app sends an expense and receives a reward. A client cannot award itself points.' },
      { title: 'Store money as integers', text: 'Amounts are integers in the smallest unit of the household’s currency. No floats, on screen, on the network or in the database.' },
      { title: 'Generate each identifier on the device', text: 'On mobile, a request can fail after it succeeded. A retry never creates a duplicate.' },
      { title: 'Animate on the UI thread', text: 'A key responds even when the JavaScript thread is busy.' },
      { title: 'Cooperative, never competitive', text: 'No leaderboard between household members. The game rewards the habit of logging, never the amount.' },
    ],
    links: [
      { label: 'Kola Duo on the App Store', href: 'https://apps.apple.com/app/id6823402560' },
      { label: 'Visit koladuo.app', href: 'https://koladuo.app' },
    ],
    images: [{ file: 'duo.jpg', alt: 'Isometric figure of an expense travelling through Kola Duo: keypad, amount display, local cache, send queue and server vault, linked by cables' }],
  },
  {
    slug: 'lisalisi',
    name: 'Lisalisi',
    kind: 'own',
    label: 'My own mutual-aid platform',
    line: 'A free guide and mentors for Congolese students and newcomers arriving in Senegal.',
    years: '2026',
    period: 'September 2026, in progress',
    role: 'Design, development, hosting and moderation',
    where: 'Dakar',
    stack: ['Nuxt', 'Vue.js', 'TypeScript', 'Drizzle', 'Cloudflare D1', 'Playwright'],
    summary: 'A free, independent platform that helps Congolese students and newcomers settle in Senegal: paperwork, housing, university enrolment, daily life.',
    description:
      'Lisalisi, a free mutual-aid platform by Adonai Nangui for Congolese newcomers in Senegal: a dated guide and volunteer mentors. Nuxt on Cloudflare, built for entry-level phones.',
    built: [
      { title: 'A guide with dated pages', text: 'Each page of the guide is written in Markdown and shows the date it was last checked.' },
      { title: 'Mentor pages', text: 'Volunteer mentors in Dakar, each with a public page that shows no contact detail.' },
      { title: 'Mentoring requests', text: 'A newcomer asks for help with a code sent by email, and a mentor accepts or passes. Built and tested, not opened yet.' },
      { title: 'Admin space', text: 'Where mentors are validated, and unanswered requests and reports are followed.' },
    ],
    decisions: [
      { title: 'Store no identity document', text: 'The platform helps prepare a file. It never holds a copy of one.' },
      { title: 'A mentor’s number is never public', text: 'It is revealed only after the mentor has accepted a request, and a test fails if it leaks into a page.' },
      { title: 'A code by email, no password', text: 'Nothing to remember, and nothing to steal.' },
      { title: 'Built for entry-level phones', text: 'Pages are rendered on the server and stay light on a slow connection.' },
      { title: 'More than one route from the start', text: 'The data model carries an origin and a destination country, with one route open at launch.' },
    ],
    links: [{ label: 'Visit lisalisi.org', href: 'https://lisalisi.org' }],
    fact: 'A guide and its mentors',
  },
  {
    slug: 'luffy',
    name: 'Luffy',
    kind: 'own',
    label: 'A product built with two colleagues',
    line: 'I built what it runs on: Kubernetes charts, delivery pipelines, containers and documentation.',
    years: '2026',
    period: 'May 2026',
    role: 'Infrastructure and delivery',
    team: 'Three people',
    stack: ['Kubernetes', 'Helm', 'Docker', 'GitHub Actions'],
    summary: 'A platform for phone loan programmes, built with two colleagues. My part is everything it runs on.',
    description:
      'Luffy: a platform for phone loan programmes built with two colleagues. Adonai Nangui built its infrastructure: Helm charts on Kubernetes, CI/CD pipelines, Docker images and documentation.',
    built: [
      { title: 'Helm charts', text: 'Each service of the platform described and deployed on Kubernetes.' },
      { title: 'Delivery pipelines', text: 'Build, test and deployment run on every change.' },
      { title: 'Containers', text: 'A Docker image for each service.' },
      { title: 'Documentation', text: 'How the platform is laid out and how to deploy it, in the repository.' },
    ],
    fact: 'Charts, pipelines, containers',
  },
  {
    slug: 'gebeya',
    name: 'Gebeya',
    kind: 'client',
    label: 'Senior frontend developer, Ethiopia',
    line: 'One SaaS platform split into 13 micro-frontends, each deployed on its own.',
    years: '2023 – 2025',
    period: 'March 2023 to April 2025',
    role: 'Senior frontend developer',
    where: 'Ethiopia, remote',
    stack: ['Angular', 'React', 'Single-SPA', 'TypeScript', 'RxJS', 'NgRx', 'Webpack', 'Firebase', 'Jest'],
    summary: 'A multi-tenant SaaS platform made of 13 micro-frontends in Angular and React, serving three kinds of users.',
    description:
      'Gebeya: senior frontend developer on a multi-tenant SaaS platform in Ethiopia. Thirteen micro-frontends in Angular and React orchestrated with Single-SPA, each with its own deployment pipeline.',
    built: [
      { title: 'Thirteen micro-frontends', text: 'Orchestrated by three Single-SPA root applications, one for each kind of user.' },
      { title: 'Angular and React side by side', text: 'Both frameworks run in the same page and talk to each other.' },
      { title: 'Five shared modules', text: 'Core micro-frontends reused by the three applications.' },
      { title: 'Thirteen delivery pipelines', text: 'One per micro-frontend, with its own versioning and rollback.' },
    ],
    decisions: [
      { title: 'Deploy one part without rebuilding the rest', text: 'Each micro-frontend has its pipeline, and the map of what to load is generated after each build.' },
      { title: 'Share the heavy dependencies', text: 'The frameworks are loaded once for all thirteen, not once in each.' },
      { title: 'Share types across the parts', text: 'A core module exports the TypeScript types the micro-frontends have in common.' },
    ],
    left: [{ figure: '13', title: 'micro-frontends', text: 'One SaaS platform split into parts that each team deploys on its own.' }],
    images: [
      { file: 'aws-landing-page.png', alt: 'Home page of the AWS and Gebeya Talent Cloud: “Bringing AWS Cloud Training to Africa”, with a login button' },
      { file: 'microsoft-landing-page.png', alt: 'Home page of the Microsoft Talent Cloud: “Access Microsoft opportunities to boost your network”, with Courses and Jobs sections' },
    ],
  },
  {
    slug: 'orange',
    name: 'Orange',
    kind: 'client',
    label: 'Fullstack engineer, Senegal',
    line: 'Five projects for Orange Sénégal, from its online shop to internal HR tools.',
    years: '2019 – 2022',
    period: 'July 2019 to November 2022',
    role: 'Fullstack engineer, consultant',
    where: 'Dakar, Senegal, via Gebeya',
    stack: ['React', 'Next.js', 'Angular', 'Laravel', 'Symfony', 'Drupal', 'Nx', 'Module Federation'],
    summary: 'Three years as a consultant for Orange Sénégal: five projects, and the introduction of React to its digital centre.',
    description:
      'Orange Sénégal: three years as a fullstack consultant. The online shop on a decoupled Drupal and Next.js architecture, and HR and wholesale tools on Laravel, Symfony and Angular.',
    built: [
      { title: 'Online shop', text: 'Drupal modules and theme first, then a proof of concept that decoupled the shop: a Drupal API with a Next.js front end.' },
      { title: 'Wholesale orders', text: 'An order management application for enterprise customers, in React on a Drupal backend.' },
      { title: 'HR self-service', text: 'Workflows, skills and evaluations, on Laravel and Symfony services with an Angular interface.' },
      { title: 'Mood board API', text: 'A Laravel API with company sign-in, roles and end-of-day reminders.' },
      { title: 'Fibre customers', text: 'Angular modules for managing fibre customers.' },
    ],
    decisions: [
      { title: 'Decouple the shop from its CMS', text: 'The proof of concept that brought React to the digital centre.' },
      { title: 'Try micro-frontends on a small scale first', text: 'A proof of concept with Nx, Module Federation and Web Components, presented to the internal team.' },
    ],
    left: [{ figure: '5', title: 'projects delivered', text: 'And a team trained on the architectures introduced along the way.' }],
    links: [{ label: 'Visit boutique.orange.sn', href: 'https://boutique.orange.sn' }],
    images: [{ file: 'orange-landing.png', alt: 'Home page of the Orange Sénégal online shop: promotional banner, phone brands, search by category and products on offer' }],
  },
];

export const projectBySlug = (slug: string): Project | undefined => projects.find((project) => project.slug === slug);

export const homeProjects = (): Project[] =>
  projects.filter((project) => project.home !== undefined).sort((a, b) => a.home! - b.home!);

/**
 * Earlier periods, as his CV gives them. They have a line on the Work page and no page of
 * their own: the dates and the names are the CV's, nothing is added to them.
 */
export type Earlier = { name: string; label: string; line: string; years: string };

export const earlier: Earlier[] = [
  {
    name: 'Gebeya, freelance',
    label: 'Fullstack engineer on several products',
    // Kada and Codou K Health may be named; the payment widget's product may not
    line: 'Kada, a crowdfunding product on Express, React and React Native, Codou K Health, a Laravel API with a React front end, and a payment widget on Laravel.',
    years: '2019 – 2023',
  },
  {
    name: 'Guindy Technology and PonDaTech',
    label: 'Fullstack developer, where I started',
    line: 'Business applications for a cinema and a school, a coworking platform on a Node.js API, and La Météo de Riad, a weather app for Dakar on AngularJS and Ionic.',
    years: '2016 – 2018',
  },
];
