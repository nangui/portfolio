---
slug: "duo-en"
title_fr: "Kola Duo - Application mobile de budget à deux"
title_en: "Kola Duo - A Budgeting App for Two"
description_fr: "Projet personnel : une application mobile où un couple ou un foyer tient son budget ensemble, comme un jeu coopératif. Bêta ouverte sur iPhone, en revue chez Apple pour l'App Store. Conception du produit, application Expo et backend Supabase."
description_en: "Personal project: a mobile app where a couple or a household keeps its budget together, as a cooperative game. Open beta on iPhone, in review with Apple for the App Store. Product design, Expo app and Supabase backend."
stack: ["React Native", "Expo", "TypeScript", "Reanimated", "Skia", "TanStack Query", "Supabase", "PostgreSQL"]
featured: false
role_fr: "Conception et développement - Projet personnel"
role_en: "Design and Development - Personal Project"
period_fr: "Septembre 2026 - Aujourd'hui"
period_en: "September 2026 - Present"
image: "/images/projects/duo-tap.png"
imageAlts_en: ["Isometric figure of an expense travelling through Kola Duo: keypad, amount display, local cache, send queue and server vault, linked by cables"]
demoUrl: "https://koladuo.app"
demoKind: "site"
decisions_fr:
  - title: "Calculer le jeu côté serveur, jamais dans l'app"
    text: "Série, expérience et quêtes sont calculées par des fonctions Postgres. L'app envoie une dépense et reçoit une récompense. Cela demande des fonctions SQL à tester, mais un client ne peut pas s'attribuer de points, et la série dépend de ce que fait l'autre membre du foyer, que le téléphone ne connaît pas de façon fiable."
  - title: "Stocker l'argent en entiers, avec la devise du foyer"
    text: "Les montants sont des entiers en plus petite unité (centimes, ou francs CFA sans décimale). Aucun flottant, ni à l'écran, ni sur le réseau, ni en base. La saisie s'adapte : sans décimales, la touche virgule devient une touche « 000 »."
  - title: "Générer l'identifiant de chaque dépense sur l'appareil"
    text: "Sur mobile, une requête peut échouer après avoir réussi. Chaque saisie porte un identifiant unique créé avant tout appel réseau : un renvoi ne crée jamais de doublon."
  - title: "Animer sur le thread UI"
    text: "Les retours tactiles et les animations passent par Reanimated et Skia, sans rendu React par image. Une touche réagit même quand le thread JavaScript est occupé. En contrepartie, ce code s'écrit autrement et doit rester petit."
  - title: "Coopératif, jamais compétitif"
    text: "Pas de classement entre les membres d'un foyer, pas de message qui désigne qui a trop dépensé. Le jeu récompense la régularité de la saisie, jamais le montant. C'est une règle de produit, et elle est écrite dans les consignes du dépôt au même titre que les règles techniques."
decisions_en:
  - title: "Compute the game on the server, never in the app"
    text: "Streak, experience and quests are computed by Postgres functions. The app sends an expense and receives a reward. It means SQL functions to test, but a client cannot award itself points, and the streak depends on what the other household member did, which the phone does not reliably know."
  - title: "Store money as integers, with the household's currency"
    text: "Amounts are integers in the smallest unit (cents, or CFA francs with no decimals). No floats, on screen, on the network or in the database. Entry adapts: without decimals, the comma key becomes a “000” key."
  - title: "Generate each expense's identifier on the device"
    text: "On mobile, a request can fail after it succeeded. Every entry carries a unique identifier created before any network call: a retry never creates a duplicate."
  - title: "Animate on the UI thread"
    text: "Touch feedback and animations go through Reanimated and Skia, with no React render per frame. A key responds even when the JavaScript thread is busy. In return, this code is written differently and has to stay small."
  - title: "Cooperative, never competitive"
    text: "No leaderboard between household members, no message pointing at who spent too much. The game rewards the habit of logging, never the amount. It is a product rule, written in the repository's guidelines alongside the technical ones."
---

## Context

Kola Duo is a personal project: a mobile app for keeping a budget as a pair. Every expense logged moves the household forward, with a shared streak, quests and a creature that grows. Entry is manual and fast, with no bank link, so it suits cash and mobile money as well as cards.

**Project status.** Open beta on iPhone (TestFlight), in review with Apple for the App Store release; Android next. Site: [koladuo.app](https://koladuo.app).

## My role

I design and build all of it: the product document, the mobile app and the backend.

## What is built

- **Mobile app** with Expo and Expo Router: onboarding, sign-in, household creation, quick entry, history, quests, statistics and settings, in French and English.
- **Supabase backend**: 8 SQL migrations, row-level security on every table, and 5 Edge Functions (invitations, notifications, subscription, account deletion).
- **QR code invitation** to link two accounts into one household.
- **Tests**: 19 unit test files on the app side and 199 pgTAP assertions on the database side, covering access rules and game rules.

## Going further

I described the path of one entry, from the finger to the server, in an article with an interactive figure (in French): <a href="/fr/blog/trajet-tap-react-native" hreflang="fr" lang="fr">Le trajet d'un tap dans une app React Native</a>.
