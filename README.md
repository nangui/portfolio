# Portfolio - Adonai Nangui

Site d'Adonai Nangui, ingénieur senior freelance à Dakar. La promesse du site : **« Votre MVP SaaS en ligne en 21 jours »**. Une semaine de cadrage, deux semaines de développement, un produit en production au jour 21.

Le design s'appelle « L'affiche » : une page d'accueil composée comme une affiche, en thème clair uniquement. Les missions clients servent de preuve, les projets de santé numérique servent de laboratoire.

## Stack

- **Framework** : [Astro 7](https://astro.build), pages statiques, déployées avec l'adaptateur Vercel
- **Styles** : [Tailwind CSS 4](https://tailwindcss.com) (plugin Vite), jetons dans `src/styles/global.css`, styles de l'affiche dans `src/styles/poster.css`
- **Polices** : Archivo (fichiers locaux), Instrument Sans et DM Mono, servies depuis le site
- **Animations** : [GSAP](https://gsap.com) et [Lenis](https://lenis.darkroom.engineering), chargés après le premier rendu et coupés si l'utilisateur demande moins de mouvement
- **Code des articles** : Shiki, avec un thème aux couleurs de l'affiche
- **Langage** : TypeScript
- **Tests** : Vitest, Playwright avec axe-core, Lighthouse CI

## Objectifs de qualité

- Lighthouse 100 sur mobile dans les quatre catégories (performance, accessibilité, bonnes pratiques, SEO)
- WCAG 2.2 niveau AA
- Site en français et en anglais (`/fr`, `/en`) ; le blog et la page d'offre sont en français

## Structure du projet

```
portfolio/
├── src/
│   ├── components/
│   │   ├── poster/     # Sections de la page d'accueil (Hero, Days21, Work, Offers, Lab, Contact)
│   │   ├── blog/       # Composants du blog
│   │   ├── projects/   # Schémas des études de cas
│   │   └── ui/         # Navigation, pied de page, image optimisée
│   ├── config/         # Réglages du site (site.ts)
│   ├── content/        # Contenu Markdown : blog, projects (missions), lab (expériences)
│   ├── design/         # Palette et thème du code
│   ├── i18n/           # Textes français et anglais
│   ├── layouts/        # Gabarits de page
│   ├── pages/          # Pages du site
│   ├── scripts/        # Animations et scripts de page
│   ├── styles/         # Styles globaux et styles de l'affiche
│   └── utils/          # Utilitaires
├── tests/              # unit, build, a11y
├── scripts/            # Scripts de build et serveur local pour Lighthouse CI
└── public/             # Fichiers statiques (images, favicon)
```

## Commandes

Toutes les commandes sont exécutées depuis la racine du projet :

| Commande          | Action                                                                  |
| :---------------- | :---------------------------------------------------------------------- |
| `pnpm install`    | Installe les dépendances                                                |
| `pnpm dev`        | Démarre le serveur de développement                                     |
| `pnpm build`      | Construit le site, puis règle le cache des fichiers et les en-têtes de sécurité |
| `pnpm preview`    | Prévisualise le build localement                                        |

## Tests

Lancez-les dans cet ordre. Les trois derniers lisent le site construit, donc `pnpm build` passe avant.

| Commande          | Ce qu'elle vérifie                                                      |
| :---------------- | :---------------------------------------------------------------------- |
| `pnpm check`      | Types TypeScript et fichiers Astro (`astro check`)                      |
| `pnpm test`       | Tests unitaires (`tests/unit`)                                          |
| `pnpm build`      | Le build de production                                                  |
| `pnpm test:build` | Le HTML produit : pages, polices, page d'accueil, offre (`tests/build`) |
| `pnpm test:a11y`  | Accessibilité dans un vrai navigateur : axe, clavier, espacement du texte, ancres (`tests/a11y`) |
| `pnpm lhci`       | Lighthouse CI sur 5 pages, 5 passages chacune, score médian de 100 exigé |

`pnpm test:a11y` et `pnpm lhci` ont besoin de Chrome. `pnpm lhci` démarre son propre serveur local en HTTPS (`scripts/lhci-server.mjs`), qui a besoin d'`openssl`.

La même suite tourne sur chaque pull request (`.github/workflows/quality.yml`).

## Réglages du site

Les réglages à remplir sont dans `src/config/site.ts` :

- `bookingUrl` : le lien de réservation de l'appel de 30 minutes. Avec `null`, les boutons ouvrent un e-mail prérempli
- `availability` : la disponibilité affichée, par langue. Avec `null`, rien ne s'affiche
- `newsletterUrl` : le lien de la newsletter. Avec `null`, le lien « suivre » du laboratoire pointe vers LinkedIn

## Déploiement

Le site est déployé sur **Vercel** et accessible à l'adresse : [https://adonainangui.dev](https://adonainangui.dev)

## Contenu

### Ajouter un article de blog

1. Créer un fichier `.md` dans `src/content/blog/`
2. Ajouter le frontmatter avec les métadonnées :
   ```markdown
   ---
   title: "Titre de l'article"
   slug: "slug-de-l-article"
   description: "Description de l'article"
   pubDate: 2025-01-15T00:00:00.000Z
   tags: ["Tag1", "Tag2"]
   image: "/images/article.png"
   ---
   ```
3. Écrire le contenu en Markdown

### Ajouter un projet

1. Créer deux fichiers dans `src/content/projects/`, un par langue : `nom-du-projet.fr.md` et `nom-du-projet.en.md`
2. Ajouter le frontmatter avec les métadonnées (ici le fichier français) :
   ```markdown
   ---
   slug: "nom-du-projet-fr"
   title_fr: "Titre du projet"
   title_en: "Project title"
   description_fr: "Description du projet"
   description_en: "Project description"
   stack: ["Tech1", "Tech2"]
   featured: true
   role_fr: "Rôle dans le projet"
   period_fr: "Janvier 2024 - Décembre 2025"
   poster_fr:
     figure: "4"
     caption: "passerelles de paiement"
     order: 3
   demoUrl: "https://demo.com"
   image: "/images/projects/project.png"
   ---
   ```
3. Écrire l'étude de cas en Markdown

Le bloc `poster_fr` (ou `poster_en`) donne le grand chiffre affiché sur la page d'accueil. Chaque chiffre doit se retrouver dans le texte de la fiche. Le schéma complet est dans `src/content.config.ts`.

### Ajouter une expérience du laboratoire

Créer `nom.fr.md` et `nom.en.md` dans `src/content/lab/`. Le champ `figures` liste les chiffres affichés, et le champ `source` indique le fichier d'où ils viennent.

## Personnalisation

Les couleurs sont définies dans `src/design/palette.ts` et `src/styles/global.css`. Le site n'a pas de mode sombre.

Chaque section de la page d'accueil est un composant séparé dans `src/components/poster/`. Les textes de la page d'accueil sont dans `src/i18n/home.ts`.

## Développement

### Prérequis

- Node.js 24
- pnpm 10

### Installation

```bash
# Cloner le repository
git clone https://github.com/nangui/portfolio.git

# Installer les dépendances
pnpm install

# Démarrer le serveur de développement
pnpm dev
```

Le site sera accessible sur `http://localhost:4321`

## Auteur

**Adonai Nangui**

- Portfolio: [https://adonainangui.dev](https://adonainangui.dev)
- GitHub: [@nangui](https://github.com/nangui)
- Email: adonainangui03@gmail.com
