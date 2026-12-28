<div align="center">
  <img height="130" width="130" src="./src/assets/images/logo.webp" alt="Brice Lecomte">

  <h1>Portfolio de Brice Lecomte</h1>
  <p>Développeur Full-Stack Angular / Java · Angular 21 · zoneless · prérendu</p>

[![CI](https://github.com/Brice150/Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Brice150/Portfolio/actions/workflows/ci.yml)

</div>

---

## Le projet

Portfolio personnel entièrement statique, prérendu au build et hébergé sur Firebase
Hosting. Il sert autant de CV que de démonstration technique : les pratiques qu'il met
en avant sont celles qu'il applique à lui-même.

**En ligne :** [portfolio-brice.web.app](https://portfolio-brice.web.app/)

## Choix techniques

| Sujet                   | Choix                                        | Pourquoi                                                 |
| ----------------------- | -------------------------------------------- | -------------------------------------------------------- |
| Framework               | Angular 21, composants standalone            | Architecture par feature, aucun NgModule                 |
| Détection de changement | **Zoneless** + `OnPush` partout              | Pas de Zone.js dans le bundle, recalculs prévisibles     |
| État                    | Signals (`signal`, `computed`, `input`)      | Réactivité fine, interopérabilité RxJS via `toSignal`    |
| Rendu                   | `outputMode: static`, prerendering intégral  | Chaque route livrée en HTML, y compris les fiches projet |
| UI                      | Socle UI (`@brice150/socle-ui`) + CDK        | Mon design system, habillé par les jetons du portfolio   |
| Styles                  | CSS natif, `light-dark()`, container queries | Un seul jeu de tokens pour les deux thèmes               |
| Icônes                  | SVG inline maison                            | Zéro requête réseau, zéro police d'icônes                |
| Formulaire              | Reactive Forms typés + Formspree             | Pas de backend à maintenir                               |

Aucune dépendance de carrousel ni d'icônes : tout est fait main. Les notifications
viennent de `ngx-sonner`.

## Accessibilité

Le site vise le RGAA sans en faire une case à cocher en fin de projet :

- lien d'évitement, structure sémantique et points de repère ARIA,
- navigation clavier complète, y compris les onglets projets (flèches, `Home`, `End`)
  et les maquettes d'appareils, qui se défilent au clavier,
- `aria-current`, `aria-expanded`, `aria-pressed` et piège à focus sur le menu mobile,
- respect de `prefers-reduced-motion`, doublé d'un réglage explicite pour le visiteur,
- contrastes vérifiés dans les deux thèmes, cibles tactiles d'au moins 44 px.

## Préférences visiteur

Un panneau de réglages, mémorisé dans le stockage local et appliqué avant le premier
rendu pour éviter tout clignotement :

- thème clair / sombre / système,
- 4 couleurs d'accent (azur, violet, émeraude, ambre),
- animations activées ou réduites.

## Mesure d'audience et espace admin

Une mesure d'audience anonyme, sans cookie ni identifiant ni adresse IP : seuls des
compteurs par jour sont stockés dans Firestore (`analytics/AAAA-MM-JJ`).

- **Visites et origines** : une visite par onglet, classée d'après `utm_source` puis le
  `referrer` (Google, LinkedIn, GitHub, assistant IA, un de mes projets…). Un lien
  `?utm_source=cv` dans le CV apparaît tel quel.
- **Pages vues** : une clé par route, fiches projet comprises.
- **Page d'arrivée, appareil, langue** et visites **engagées** (une deuxième page ou un
  clic), d'où le taux de rebond.
- **Actions clés par origine** : CV téléchargé et message envoyé, une fois par visite,
  rapportés à l'origine de celle-ci.
- **Clics** : tout élément portant `data-track="clé"` (CV, LinkedIn, GitHub, email,
  démo et code de chaque projet, palette) et l'envoi réussi du formulaire.

Le SDK Firebase (Firestore « lite » et Auth) n'est chargé qu'à la demande : rien dans
le bundle initial. En local, pour un navigateur automatisé ou sur l'appareil de
l'admin, rien n'est compté.

La page `/admin` (hors sitemap et `noindex`) s'affiche seule, sans l'habillage du site :
d'abord un écran de connexion Google, puis les chiffres clés comparés à la période précédente,
les visites par jour, les origines avec ce qu'elles rapportent, les pages, les clics,
les appareils et les langues sur 7, 30 ou 90 jours, et un générateur de liens suivis. N'importe quel compte Google
peut tenter sa chance, mais seules les règles Firestore décident : elles ne laissent
lire que l'UID du compte admin (`firestore.rules`). Un autre compte est aussitôt supprimé
de Firebase Auth et renvoyé à l'écran de connexion (`ADMIN_UID` dans
`firebase.config.ts`, identique à celui des règles).

Mise en route, une fois :

1. Console Firebase : activer Firestore et le fournisseur Google dans Authentication.
2. Reporter la configuration de l'application Web dans
   `src/app/core/analytics/firebase.config.ts` (tant que `apiKey` est vide, le suivi
   est coupé).
3. Donner au compte de service de la CI (`FIREBASE_SERVICE_ACCOUNT`) le rôle
   « Administrateur Firebase Rules » : le déploiement sur `main` publie aussi
   `firestore.rules`.

## Structure

```
src/app/
├── core/
│   ├── analytics/    # compteurs Firestore, origines des visites
│   ├── interfaces/   # contrats de données partagés
│   └── services/     # SEO, préférences d’affichage, mesure d’audience
├── shared/
│   ├── components/   # entête, pied de page, réglages, icône, timeline,
│   │                 # maquettes d’appareils, entêtes de page et de section
│   ├── data/         # profil, compétences, parcours, projets, expertise, icônes
│   └── directives/   # révélation au défilement, copie presse-papier
├── home/             # hero, chiffres clés, bandeau tech, profil, projets phares
├── skills/  journey/  expertise/  contact/  not-found/
├── admin/            # statistiques de visite (privé)
└── projects/         # liste, carte projet, fiche détaillée
```

Une route égale un dossier à la racine de `app/`, chargé en lazy loading.
Les sous-composants vivent directement dans le dossier de leur feature.

## Installation

```bash
npm install
npm start
```

## Build et déploiement

```bash
npm run build     # build + prerendering + 404.html + sitemap.xml
npm run deploy    # build puis firebase deploy --only hosting
```

Le `postbuild` dérive `sitemap.xml` des routes réellement prérendues et recopie la page
« introuvable » en `404.html`, que Firebase sert avec un vrai statut HTTP 404.

## Captures des maquettes

Les visuels affichés dans les maquettes desktop et mobile de la page Projets sont
générés depuis les sites réels, en pilotant Chrome via le protocole DevTools :

```bash
node tools/capture-shots.mjs
```

Sans argument, l'outil recapture tous les projets. On peut aussi cibler un slug
(`node tools/capture-shots.mjs life-rise`). La capture du portfolio lui-même suppose
que `npm start` tourne.

Socle UI fait exception : c'est une bibliothèque, pas un site. Sa maquette desktop est
une capture du Storybook (`npm run build-storybook` dans le dépôt Socle-UI, servi en
local), et sa maquette mobile assemble des stories réelles rendues en thème sombre.

## CV

Les deux CV (`src/assets/files`) sont générés depuis `tools/cv/content.mjs` :

```bash
node tools/cv/build-cv.mjs
```

Chrome est nécessaire ; `CHROME_PATH` désigne un autre exécutable.

## Qualité

```bash
npm run format:check
npm run lint
npm run test:ci
```

ESLint impose notamment `OnPush` sur tous les composants, l'absence de `any` et les
règles d'accessibilité des templates Angular.

Les tests tournent sous Vitest, sur jsdom : 280 tests, sans navigateur à installer.
La couverture est verrouillée par un seuil, vérifié par la suite complète en local — 95 %
des instructions, des fonctions et des lignes, 88 % des branches. Les gabarits compilés
et le bootstrap en sont exclus : ce n'est pas du code qu'on teste, et les compter
diluerait le chiffre.

### Intégration continue

Une pull request prête déclenche un job unique : installation, vérification du
formatage Prettier, ESLint, tests des fichiers touchés (`npm run test:affected`),
puis build de production. La suite complète et ses seuils de couverture se lancent
en local. Un nouveau push sur la branche annule le run encore en cours.
