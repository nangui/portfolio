# Portfolio - Adonai Nangui

Site d'Adonai Nangui, développeur fullstack et product engineer freelance à Dakar. Le site est en anglais uniquement. Il dit ce qu'il conçoit, construit et met en ligne, et le prouve par ses produits et ses missions.

Le design tient en peu de choses : un fond papier, une encre, un seul accent orange, deux polices. Les titres sont en très grandes capitales. Deux éléments réagissent au curseur : le jeu de cartes de la page d'accueil et l'aperçu qui apparaît à côté d'un projet survolé.

## Stack

- **Framework** : [Astro 7](https://astro.build), pages statiques, déployées avec l'adaptateur Vercel
- **Styles** : CSS simple, dans `src/styles/site.css`. Trois mesures d'espacement (`--sec`, `--head`, `--row`) tiennent le rythme de toutes les pages
- **Polices** : Anybody (fichier local) pour les titres, Instrument Sans pour le texte, DM Mono pour le code, servies depuis le site
- **Scripts** : TypeScript sans bibliothèque (`src/scripts/`). Rien ne bouge si le visiteur demande moins de mouvement
- **Code des articles** : Shiki, avec un thème aux couleurs du site
- **Tests** : Vitest, Playwright avec axe-core, Lighthouse CI

## Objectifs de qualité

- Lighthouse 100 sur mobile dans les quatre catégories (performance, accessibilité, bonnes pratiques, SEO)
- WCAG 2.2 niveau AA, vérifié à chaque changement dans un vrai navigateur
- Une page par projet et une page par technologie, chacune avec son titre et sa description

## Pages

| Adresse | Contenu |
| :-- | :-- |
| `/` | Accueil |
| `/work`, `/work/<projet>` | Tous les projets, puis une fiche par projet |
| `/stack/<technologie>` | Une page par technologie : où elle a été mise en production, comment, questions fréquentes |
| `/offer` | L'offre MVP en 21 jours |
| `/kalabash`, `/kalabash/support`, `/kalabash/privacy` | Le jeu Kalabash pour ses joueurs : présentation, assistance, politique de confidentialité en anglais puis en français. La fiche de l'App Store pointe vers ces pages |
| `/lab` | Expériences et articles |
| `/fr/blog/<article>` | Les articles, encore en français |

Les adresses de l'ancien site (`/fr`, `/en`, `/fr/projects/...`) redirigent vers les nouvelles : `src/data/redirects.mjs`.

## Structure du projet

```
portfolio/
├── src/
│   ├── assets/         # Police des titres, images des projets (work/)
│   ├── components/     # En-tête, pied de page, liste de projets, bloc de contact
│   ├── config/         # Réglages du site (site.ts)
│   ├── content/        # Markdown : blog (articles), lab (expériences)
│   ├── data/           # Projets, technologies, redirections
│   ├── design/         # Thème du code
│   ├── layouts/        # Gabarit de page (Base.astro)
│   ├── pages/          # Pages du site
│   ├── scripts/        # Scripts de page
│   └── styles/         # site.css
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
| `pnpm og`         | Redessine les images de partage (`public/images/og`) d'après les projets et les technologies ; a besoin de Chrome |

## Tests

Lancez-les dans cet ordre. Les trois derniers lisent le site construit, donc `pnpm build` passe avant.

| Commande          | Ce qu'elle vérifie                                                      |
| :---------------- | :---------------------------------------------------------------------- |
| `pnpm check`      | Types TypeScript et fichiers Astro (`astro check`)                      |
| `pnpm test`       | Tests unitaires (`tests/unit`)                                          |
| `pnpm build`      | Le build de production                                                  |
| `pnpm test:build` | Le HTML produit : pages, titres, liens, plan du site, redirections (`tests/build`) |
| `pnpm test:a11y`  | Accessibilité dans un vrai navigateur : axe, clavier, affichage à 320 px, mouvement (`tests/a11y`) |
| `pnpm lhci`       | Lighthouse CI sur 6 pages, 5 passages chacune, score médian de 100 exigé |

`pnpm test:a11y` et `pnpm lhci` ont besoin de Chrome. `pnpm lhci` démarre son propre serveur local en HTTPS (`scripts/lhci-server.mjs`), qui a besoin d'`openssl`.

La même suite tourne sur chaque pull request (`.github/workflows/quality.yml`).

## Réglages du site

Les réglages à remplir sont dans `src/config/site.ts` :

- `bookingUrl` : le lien de réservation de l'appel de 30 minutes. Avec `null`, les boutons ouvrent un e-mail prérempli
- `availability` : la disponibilité affichée. Avec `null`, rien ne s'affiche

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

Ajouter une entrée dans `src/data/projects.ts`. Le type `Project` décrit chaque champ. Les images vont dans `src/assets/work/`, avec un texte qui dit ce qu'elles montrent. Règles à tenir :

- une taille d'équipe est celle qu'Adonai a donnée, jamais un décompte des auteurs git ;
- le client d'un client n'est pas nommé sans son accord ;
- un projet qui n'a pas été autorisé à l'affichage n'apparaît pas.

Lancer ensuite `pnpm og` : chaque fiche a son image de partage, et un test de construction échoue si elle manque. Les périodes plus anciennes, sans fiche, sont dans `earlier` du même fichier ; leurs dates sont celles du CV.

### Pages Kalabash

Les chiffres du jeu et la date de la politique de confidentialité sont dans `src/data/kalabash.ts`. Le texte de la politique suit le jeu : toute nouvelle collecte de données (achats, classement, analytique, publicité personnalisée) se décrit ici avant la sortie de la version qui l'apporte, et la date change avec le texte. Le fichier `public/app-ads.txt` porte l'identifiant d'éditeur AdMob du compte du jeu : il autorise Google à vendre les publicités de l'application, et un test refuse un identifiant d'exemple.

### Ajouter une technologie

Ajouter une entrée dans `src/data/stack.ts`. La page liste d'elle-même les projets dont le champ `stack` cite la technologie ; `notes` précise ce qui a été fait avec elle sur un projet.

### Ajouter une expérience du Lab

Créer `nom.en.md` dans `src/content/lab/`. Le champ `source` indique le fichier d'où viennent les chiffres.

## Personnalisation

Les couleurs et les mesures d'espacement sont en tête de `src/styles/site.css`. Le site n'a pas de mode sombre. Le texte de la page d'offre a été validé : il ne se change qu'avec l'accord d'Adonai.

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
