import { l, ll } from '../../core/i18n/lang';
import { Project } from '../../core/interfaces/project';

export const projects: Project[] = [
  {
    slug: 'life-rise',
    name: l('Life Rise', 'Life Rise'),
    tagline: l(
      'Toute la vie quotidienne réunie dans une seule application',
      'All of daily life brought together in a single application',
    ),
    summary: l(
      '22 espaces de gestion — repas, sport, finances, tâches, inventaire, voyages — reliés par un assistant conversationnel et partageables entre profils.',
      '22 management spaces — meals, fitness, finances, tasks, inventory, travel — tied together by a conversational assistant and shareable between profiles.',
    ),
    year: '2025 - 2026',
    startYear: 2025,
    status: 'live',
    shots: {
      desktop: 'projects/life-rise-desktop.webp',
      mobile: 'projects/life-rise-mobile.webp',
    },
    stack: [
      'Angular',
      'TypeScript',
      'RxJS',
      'Socle UI',
      'Firebase',
      'Firestore',
      'IndexedDB',
      'IA générative',
      'Stripe',
    ],
    facts: [
      {
        label: l('Durée (temps libre)', 'Duration (spare time)'),
        value: l('1 an', '1 year'),
      },
      { label: l('Espaces', 'Spaces'), value: l('22', '22') },
      {
        label: l('Profils', 'Profiles'),
        value: l('6 par compte', '6 per account'),
      },
      {
        label: l('Assistant', 'Assistant'),
        value: l('IA intégrée', 'Built-in AI'),
      },
      {
        label: l('Détection', 'Detection'),
        value: l('Zoneless + OnPush', 'Zoneless + OnPush'),
      },
      {
        label: l('Hors ligne', 'Offline'),
        value: l('Cache IndexedDB', 'IndexedDB cache'),
      },
    ],
    context: l(
      'Gérer son quotidien suppose aujourd’hui de jongler entre une dizaine d’applications qui ne communiquent jamais entre elles. Life Rise part de ce constat : un seul endroit pour suivre ce qui compte, avec une donnée unifiée, une expérience cohérente d’un espace à l’autre, et la possibilité de partager avec son conjoint, sa famille ou sa colocation.',
      'Managing daily life now means juggling a dozen applications that never talk to one another. Life Rise starts from that observation: one place to track what matters, with unified data, a consistent experience from one space to the next, and the option to share with a partner, a family or a flatshare.',
    ),
    sections: [
      {
        title: l(
          'Une base commune, 22 espaces',
          'One shared foundation, 22 spaces',
        ),
        body: l(
          'Chaque domaine (nourriture, fitness, finance, organisation, inventaire, voyages, prévisions) est une feature Angular chargée en lazy loading, avec son propre modèle et ses propres services. Le noyau applicatif porte l’authentification, l’accès Firebase, le thème et les composants partagés. Ce découpage permet d’ajouter un espace sans toucher aux autres, et de garder un bundle initial léger malgré l’étendue fonctionnelle.',
          'Each domain (food, fitness, finance, organisation, inventory, travel, forecasts) is a lazy-loaded Angular feature with its own model and its own services. The application core carries authentication, Firebase access, theming and shared components. That split makes it possible to add a space without touching the others, and to keep the initial bundle light despite the functional breadth.',
        ),
      },
      {
        title: l(
          'Un assistant conversationnel qui agit vraiment',
          'A conversational assistant that actually acts',
        ),
        body: l(
          'Bob, l’assistant intégré, ne se contente pas de répondre : il crée, modifie ou supprime n’importe quel élément de l’application, après confirmation explicite de l’utilisateur. Il accepte la saisie vocale, et une fonction de complétion automatique remplit les champs vides d’un formulaire à partir du contexte. Le quota par profil est plafonné, ce qui impose de concevoir des appels précis plutôt que d’envoyer tout l’état de l’application à chaque requête, exactement la discipline que j’applique à mon usage professionnel de l’IA.',
          'Bob, the built-in assistant, does more than answer: it creates, edits or deletes any item in the application, after explicit confirmation from the user. It accepts voice input, and an auto-completion feature fills a form’s empty fields from context. The per-profile quota is capped, which forces precise calls rather than sending the whole application state with every request — exactly the discipline I apply to my professional use of AI.',
        ),
      },
      {
        title: l(
          'Le collectif, pas seulement le solo',
          'Built for groups, not just for one',
        ),
        body: l(
          'Jusqu’à 6 profils par compte, avec partage de recettes, de séances de sport et d’éléments d’inventaire, gestion à plusieurs des tâches et des repas, et une messagerie temps réel avec réactions. Les finances, elles, restent strictement personnelles à chaque profil. C’est la partie qui a demandé le plus de soin sur le modèle de données : décider, domaine par domaine, ce qui se partage et ce qui ne se partage pas.',
          'Up to 6 profiles per account, with sharing of recipes, workouts and inventory items, collaborative management of tasks and meals, and real-time messaging with reactions. Finances, by contrast, stay strictly private to each profile. That is the part that demanded the most care in the data model: deciding, domain by domain, what is shared and what is not.',
        ),
      },
      {
        title: l(
          'Une interface bâtie sur mon propre design system',
          'An interface built on my own design system',
        ),
        body: l(
          'Les écrans de Life Rise ne contiennent plus de composants d’interface maison : champs, volets, tableaux de données, filtres, graphiques et palette de commandes viennent de Socle UI, la bibliothèque que j’ai extraite de l’application puis publiée sur npm. Life Rise n’y déclare que sa marque et ses branchements (l’assistant Bob, la confirmation avant perte de saisie). L’accessibilité, les thèmes clair et sombre et les états de chargement sont hérités, testés une fois pour toutes, et partagés avec Game Time.',
          'Life Rise’s screens no longer hold home-grown UI components: fields, panels, data tables, filters, charts and the command palette come from Socle UI, the library I extracted from the application and then published on npm. Life Rise only declares its brand and its hooks (the Bob assistant, the confirmation before losing input). Accessibility, light and dark themes and loading states are inherited, tested once and for all, and shared with Game Time.',
        ),
      },
      {
        title: l(
          'Utilisable même sans réseau',
          'Usable even without a network',
        ),
        body: l(
          'Les données déjà consultées sont conservées dans IndexedDB, côté navigateur. L’application s’ouvre donc sur du contenu immédiat plutôt que sur un écran de chargement, la navigation reste possible quand la connexion tombe, et les modifications faites hors ligne repartent vers Firestore dès son retour. Sur un modèle facturé à la lecture, c’est aussi une économie directe : les mêmes documents ne sont pas rechargés à chaque changement d’écran.',
          'Data already viewed is kept in IndexedDB, in the browser. The application therefore opens on real content rather than a loading screen, navigation still works when the connection drops, and changes made offline are pushed back to Firestore as soon as it returns. On a pricing model billed per read, that is also a direct saving: the same documents are not fetched again on every screen change.',
        ),
      },
      {
        title: l('Un abonnement avec Stripe', 'A subscription through Stripe'),
        body: l(
          'Le paiement passe par Stripe Checkout, relié à Firebase par l’extension officielle : aucune donnée bancaire ne transite par l’application. L’abonné gère ensuite son abonnement depuis le portail client de Stripe. Côté administration, je crée les offres et les codes promo, je peux résilier ou relancer un abonnement et je suis les revenus.',
          'Payment goes through Stripe Checkout, connected to Firebase by the official extension: no card data passes through the application. Subscribers then manage their subscription from the Stripe customer portal. On the admin side, I create offers and promo codes, can cancel or resume a subscription and follow revenue.',
        ),
      },
      {
        title: l('Ce que le projet a apporté', 'What the project brought'),
        body: l(
          'Mener un produit seul de bout en bout, sans product owner pour arbitrer ni tech lead pour valider, oblige à décider vite et à assumer ses choix. C’est aussi le meilleur terrain pour éprouver les nouveautés d’Angular en conditions réelles avant de les proposer en mission, et pour traiter sérieusement des sujets qu’on n’aborde pas toujours en régie : conformité RGPD, hébergement européen des données et chiffrement.',
          'Running a product alone from end to end, with no product owner to arbitrate and no tech lead to sign off, forces you to decide quickly and own your choices. It is also the best ground for testing new Angular features in real conditions before proposing them on an assignment, and for seriously tackling subjects you do not always meet as a contractor: GDPR compliance, European data hosting and encryption.',
        ),
      },
    ],
    features: ll(
      [
        '22 espaces de gestion, du tableau de bord aux prévisions',
        'Assistant conversationnel capable de créer, modifier et supprimer après confirmation',
        'Complétion automatique des formulaires à partir du contexte',
        'Jusqu’à 6 profils par compte, avec partage d’éléments entre profils',
        'Finances strictement personnelles à chaque profil',
        'Messagerie temps réel avec réactions',
        'Dessin de schémas directement dans les notes',
        'Palette de commandes avec recherche dans tous les contenus, filtres à choix multiples',
        'Cache local IndexedDB : consultation et navigation possibles hors ligne',
        'Interface entièrement bâtie sur Socle UI, mon design system accessible clair et sombre',
        'Pages publiques prérendues au build, pour un premier affichage immédiat',
        'Données hébergées en Europe et conformité RGPD',
        'Règles Firestore testées sur émulateur et App Check exigé sur les fonctions',
        'Format, lint et build rejoués par la CI sur chaque pull request, puis déploiement automatique sur Firebase',
      ],
      [
        '22 management spaces, from the dashboard to forecasts',
        'A conversational assistant able to create, edit and delete after confirmation',
        'Automatic form completion from context',
        'Up to 6 profiles per account, with item sharing between profiles',
        'Finances kept strictly private to each profile',
        'Real-time messaging with reactions',
        'Diagrams drawn straight into notes',
        'Command palette searching all content, multi-choice filters',
        'Local IndexedDB cache: browsing and navigation possible offline',
        'Interface built entirely on Socle UI, my accessible light and dark design system',
        'Public pages prerendered at build time, for an instant first paint',
        'Data hosted in Europe and GDPR compliance',
        'Firestore rules tested on the emulator and App Check required on functions',
        'Formatting, linting and build replayed by CI on every pull request, then an automatic deployment to Firebase',
      ],
    ),
    links: {
      live: 'https://life-rise.web.app/',
      sourceRestricted: l(
        'Life Rise est un produit payant, avec des comptes et des données d’utilisateurs réels. Ouvrir les sources reviendrait à offrir le moyen d’en faire tourner une copie gratuite en local, sans les limites de l’abonnement. Le code reste donc privé.',
        'Life Rise is a paid product, with real user accounts and data. Opening the source would hand out the means to run a free local copy, without the subscription limits. The code therefore stays private.',
      ),
    },
  },
  {
    slug: 'gametime',
    name: l('Game Time', 'Game Time'),
    tagline: l(
      'Treize jeux à deviner, dessiner, bluffer ou mimer, en temps réel',
      'Thirteen games to guess, draw, bluff or mime, in real time',
    ),
    summary: l(
      'Treize jeux multijoueur en cinq familles, joués dans un salon à code : devinettes, imposteur, dessin, mots et jeux en vrai, avec des réponses arbitrées côté serveur.',
      'Thirteen multiplayer games in five families, played in a code-protected room: guessing, impostor, drawing, word and in-person games, with answers arbitrated server-side.',
    ),
    year: '2023 - 2026',
    startYear: 2023,
    status: 'live',
    shots: {
      desktop: 'projects/gametime-desktop.webp',
      mobile: 'projects/gametime-mobile.webp',
    },
    stack: [
      'Angular',
      'TypeScript',
      'RxJS',
      'Socle UI',
      'Firebase',
      'IndexedDB',
    ],
    facts: [
      {
        label: l('Durée (temps libre)', 'Duration (spare time)'),
        value: l('1 an', '1 year'),
      },
      { label: l('Jeux', 'Games'), value: l('13', '13') },
      {
        label: l('Détection', 'Detection'),
        value: l('Zoneless + OnPush', 'Zoneless + OnPush'),
      },
      {
        label: l('Arbitrage', 'Arbitration'),
        value: l('Côté serveur', 'Server-side'),
      },
      {
        label: l('Dictionnaire', 'Dictionary'),
        value: l('19 000 mots', '19,000 words'),
      },
    ],
    context: l(
      'Game Time est né en 2023 comme un Motus en ligne à deux joueurs. La refonte de 2025-2026 en a fait un jeu de soirée : treize jeux dans cinq familles, des parties dont l’issue ne dépend plus de ce que le navigateur déclare, et une application installable qui se met à jour sans interrompre une manche.',
      'Game Time started in 2023 as an online word game for two players. The 2025-2026 rewrite turned it into a party game: thirteen games in five families, sessions whose outcome no longer depends on the browser, and an installable application that updates without interrupting a round.',
    ),
    sections: [
      {
        title: l(
          'Cinq familles, des briques communes',
          'Five families, shared building blocks',
        ),
        body: l(
          'Devinettes (Motus, Anagrammes, Drapeaux, Capitales), Imposteur (L’Imposteur, La question piégée), Dessin (Pictionary, Concours de dessin), Mots (Le Bluff, Phrase à trous, Petit bac) et En vrai (Mimes, Bruits, à jouer dans la même pièce). Une famille partage son écran et ses règles, chaque jeu n’en est qu’une variante : salon, présence, points, médailles et classement sont communs. Des pouvoirs en option, redistribués à chaque manche, relancent quatre de ces jeux, et des bots complètent la table quand on n’est pas assez nombreux.',
          'Guessing (word guessing, anagrams, flags, capitals), Impostor (two social deduction games), Drawing (Pictionary, drawing contest), Words (bluffing, fill-in-the-blank, categories) and In person (miming and sound effects, played in the same room). A family shares its screen and rules, each game is only a variant: room, presence, points, medals and leaderboard are common. Optional powers, redealt every round, liven up four of these games, and bots fill the table when there are not enough players.',
        ),
      },
      {
        title: l(
          'Ne plus croire le client sur parole',
          'No longer trusting the client',
        ),
        body: l(
          'Au départ, le navigateur annonçait lui-même s’il avait gagné : il suffisait d’appeler la fonction avec « gagné » pour remplir son compteur sans jouer. Il envoie désormais le mot saisi, pas un verdict. Une Cloud Function le compare à la réponse dans une transaction, et écrit seule les médailles. Aux jeux à plusieurs, chaque joueur ne lit que sa propre carte. Les règles Firestore, testées sur émulateur, ferment au joueur ses statistiques, ses amis et son rôle, et App Check réserve les fonctions à l’application.',
          'At first the browser announced its own win: calling the function with “won” was enough to fill your counter without playing. It now sends the word typed, not a verdict. A Cloud Function compares it to the answer inside a transaction, and is alone in writing medals. In group games, each player only reads their own card. Firestore rules, tested on the emulator, close off a player’s own statistics, friends and role, and App Check reserves the functions for the application.',
        ),
      },
      {
        title: l('Le difficile, c’est le temps', 'The hard part is time'),
        body: l(
          'Tout le monde joue la même manche au même moment. Aux jeux à plusieurs, on réfléchit et on vote sans limite, mais l’hôte peut clore une phase qui s’éternise, et chacun le peut s’il est hors ligne : une partie ne reste jamais bloquée. Un retardataire entre en spectateur. À la fin, les trois premiers montent sur le podium et un vote désigne le jeu suivant.',
          'Everyone plays the same round at the same moment. In group games there is no limit for thinking and voting, but the host can close a phase that drags on, and anyone can if the host is offline: a game never stays stuck. A latecomer joins as a spectator. At the end, the top three step onto the podium and a vote picks the next game.',
        ),
      },
      {
        title: l(
          'Les détails qui font qu’on revient',
          'The details that bring people back',
        ),
        body: l(
          'Le code de salon fait quatre caractères, dont aucun ne prête à confusion à voix haute : ni O ni I, ni 0 ni 1. On rejoint par ce code, par un lien, par un QR code ou depuis sa liste d’amis, et la salle d’attente permet d’ajouter un joueur en ami d’un toucher. Une invitation déclenche un toast si l’onglet est ouvert, une notification système s’il est en arrière-plan, une push s’il est fermé. Un interrupteur de confidentialité masque ses parties sans rendre injoignable.',
          'The room code is four characters long, none of which can be confused when read aloud: no O, no I, no 0, no 1. You join with that code, a link, a QR code or from your friends list, and the waiting room lets you add a player as a friend in one tap. An invitation triggers a toast if the tab is open, a system notification if it is in the background, a push if it is closed. A privacy switch hides your games without making you unreachable.',
        ),
      },
      {
        title: l(
          'Les composants de Life Rise, l’identité de Game Time',
          'Life Rise’s components, Game Time’s identity',
        ),
        body: l(
          'Game Time partage avec Life Rise la même bibliothèque, Socle UI : modales, menus, onglets, champs, tableaux de classement et graphiques de statistiques sont les mêmes composants, avec la même accessibilité au clavier et aux lecteurs d’écran. L’application ne redéclare que quelques jetons (couleurs ambre, boutons plus arrondis, cartes plus douces) pour retrouver son identité de jeu. Une correction faite dans la bibliothèque profite aux deux applications à la version suivante.',
          'Game Time shares the same library as Life Rise, Socle UI: modals, menus, tabs, fields, leaderboard tables and statistics charts are the same components, with the same keyboard and screen-reader accessibility. The application only redeclares a few tokens (amber colours, rounder buttons, softer cards) to recover its game identity. A fix made in the library benefits both applications at the next version.',
        ),
      },
      {
        title: l('Zoneless, jusqu’au bout', 'Zoneless, all the way'),
        body: l(
          'L’application tourne sans Zone.js : aucune détection de changement implicite, des signaux pour l’état, OnPush sur tous les composants. Le reste suit : routes en chargement différé, préchargement conditionné à la qualité réseau mesurée, page d’accueil et pages de fonctionnalités prérendues au build, cache Firestore persistant en IndexedDB. La mise à jour du service worker, elle, attend la navigation suivante : jamais en pleine manche.',
          'The application runs without Zone.js: no implicit change detection, signals for state, OnPush on every component. The rest follows: lazy-loaded routes, preloading conditional on measured network quality, a home page and feature pages prerendered at build time, a persistent Firestore cache in IndexedDB. The service worker update waits for the next navigation: never mid-round.',
        ),
      },
    ],
    features: ll(
      [
        'Treize jeux multijoueur répartis en cinq familles',
        'Page d’accueil animée en motion design, avec un dessin qui se trace en direct, et une page par fonctionnalité',
        'Salon privé à code, rejoignable par lien ou QR code',
        'Règles affichées à la première partie et pouvoirs en option',
        'Réponses et cartes secrètes gardées côté serveur',
        'Dessin en direct au Pictionary et vote anonyme au concours',
        'Podium de fin de partie et vote pour le jeu suivant',
        'Médailles par jeu, succès et classement entre amis ou général',
        'Connexion par email, Google ou en invité, liable ensuite sans perte',
        'Application installable et invitations poussées en temps réel',
        'Emplacements publicitaires AdSense et recueil du consentement en place, pilotés depuis l’administration (publicité pas encore activée)',
        'Interface sur Socle UI, habillée aux couleurs du jeu par quelques jetons',
        'Format, lint, tests ciblés et build rejoués par la CI, puis déploiement automatique sur Firebase',
      ],
      [
        'Thirteen multiplayer games spread across five families',
        'Animated motion-design home page, with a drawing traced live, and one page per feature',
        'Private room with a code, joinable by link or QR code',
        'Rules shown on first play and optional powers',
        'Answers and secret cards kept server-side',
        'Live drawing in Pictionary and anonymous voting in the contest',
        'End-of-game podium and a vote for the next game',
        'Medals per game, achievements and a friends or global leaderboard',
        'Email, Google or guest sign-in, linkable later without loss',
        'Installable application and invitations pushed in real time',
        'AdSense ad slots and consent collection in place, driven from the admin panel (ads not switched on yet)',
        'Interface on Socle UI, dressed in the game’s colours with a few tokens',
        'Formatting, linting, targeted tests and build replayed by CI, then an automatic deployment to Firebase',
      ],
    ),
    links: {
      live: 'https://game-time-64133.web.app/',
      sourceRestricted: l(
        'Game Time a des joueurs réels, des classements et des médailles qui ne valent que si personne ne triche. Ouvrir les sources reviendrait à publier le détail de l’arbitrage côté serveur et des règles Firestore, donc le mode d’emploi pour les contourner. Le code reste donc privé.',
        'Game Time has real players, leaderboards and medals that only mean something if nobody cheats. Opening the source would publish the details of the server-side arbitration and the Firestore rules, and with them a manual for getting around them. The code therefore stays private.',
      ),
    },
  },
  {
    slug: 'simulateur-renovation',
    name: l('Simulateur de rénovation', 'Renovation grant simulator'),
    tagline: l(
      'Le montant de ses aides à la rénovation, en quelques questions',
      'Your renovation grant amount, in a handful of questions',
    ),
    summary: l(
      'Un simulateur d’aides à la rénovation énergétique, écrit en 2 jours pour dépanner une connaissance en alternance marketing qui en avait besoin pour son projet.',
      'A simulator for energy renovation grants, written in 2 days to help out an acquaintance on a marketing apprenticeship who needed it for their project.',
    ),
    year: '2023',
    startYear: 2023,
    status: 'live',
    shots: {
      desktop: 'projects/simulator-desktop.webp',
      mobile: 'projects/simulator-mobile.webp',
    },
    stack: ['Angular', 'TypeScript'],
    facts: [
      {
        label: l('Durée (temps libre)', 'Duration (spare time)'),
        value: l('2 jours', '2 days'),
      },
      { label: l('Nature', 'Nature'), value: l('Calculateur', 'Calculator') },
      {
        label: l('Contexte', 'Context'),
        value: l('Rendre service', 'Helping out'),
      },
      {
        label: l('Détection', 'Detection'),
        value: l('Zoneless + OnPush', 'Zoneless + OnPush'),
      },
    ],
    context: l(
      'Une connaissance en alternance marketing avait besoin d’un simulateur d’aides à la rénovation énergétique pour son projet, sans avoir les moyens de le faire développer. Le sujet était clair, le besoin réel et le délai court : deux jours pour livrer quelque chose d’utilisable plutôt qu’une maquette.',
      'An acquaintance on a marketing apprenticeship needed an energy renovation grant simulator for their project, without the budget to have one built. The subject was clear, the need real and the deadline short: two days to ship something usable rather than a mock-up.',
    ),
    sections: [
      {
        title: l(
          'Traduire un barème en calcul',
          'Turning a grant scale into a calculation',
        ),
        body: l(
          'Les dispositifs d’aide à la rénovation énergétique sont nombreux, cumulables et conditionnés à des seuils. L’essentiel du travail a consisté à transcrire ces barèmes en calculs justes à partir des informations saisies. Le même exercice, à une tout autre échelle, m’attendait 3 ans plus tard avec la taxation 2026 en mission.',
          'Energy renovation grants are numerous, can be combined and are conditional on thresholds. Most of the work consisted in transcribing those scales into correct calculations from the information entered. The same exercise, on an entirely different scale, was waiting for me 3 years later with the 2026 taxation scheme on assignment.',
        ),
      },
      {
        title: l(
          'Livrer vite, sans sur-concevoir',
          'Ship fast, without over-engineering',
        ),
        body: l(
          'Deux jours imposent des arbitrages : pas d’architecture élaborée, pas de fonctionnalité en trop, juste le chemin le plus court entre les questions posées et le montant affiché. C’est aussi un rappel utile qu’un outil simple qui rend service vaut mieux qu’un projet ambitieux jamais terminé.',
          'Two days force trade-offs: no elaborate architecture, no extra features, just the shortest path between the questions asked and the amount displayed. It is also a useful reminder that a simple tool that helps beats an ambitious project that never ships.',
        ),
      },
      {
        title: l(
          'Les mêmes pratiques, même en deux jours',
          'The same practices, even in two days',
        ),
        body: l(
          'Le simulateur suit les mêmes pratiques que le reste : détection de changement sans Zone.js, OnPush sur tous les composants, et pages prérendues au build servies en statique sur GitHub Pages, l’application prenant le relais côté navigateur. Le projet est resté assez simple pour les porter sans architecture supplémentaire.',
          'The simulator follows the same practices as the rest: change detection without Zone.js, OnPush on every component, and pages prerendered at build time then served statically on GitHub Pages, with the application taking over in the browser. The project stayed simple enough to carry them without any extra architecture.',
        ),
      },
    ],
    features: ll(
      [
        'Saisie des informations du foyer et du projet de rénovation',
        'Calcul des aides applicables à partir des barèmes en vigueur',
        'Résultat immédiat, sans compte ni installation',
        'Pages prérendues au build et servies en statique, sans serveur',
        'Développé en 2 jours pour répondre à un besoin concret',
        'Tests, lint et build rejoués par la CI à chaque push, puis déploiement automatique sur GitHub Pages',
      ],
      [
        'Entry of household and renovation project details',
        'Calculation of applicable grants from the scales in force',
        'Immediate result, with no account and no installation',
        'Pages prerendered at build time and served statically, with no server',
        'Built in 2 days to answer a concrete need',
        'Tests, linting and build replayed by CI on every push, then an automatic deployment to GitHub Pages',
      ],
    ),
    links: {
      live: 'https://brice150.github.io/Simulator/',
      github: 'https://github.com/Brice150/Simulator',
    },
  },
  {
    slug: 'pickme',
    name: l('Pick Me', 'Pick Me'),
    tagline: l(
      'Une application de rencontre construite de zéro, front et back',
      'A dating application built from scratch, front and back',
    ),
    summary: l(
      'Profils, préférences, système de correspondance réciproque et messagerie, sur une API Java/Spring Boot et une base relationnelle.',
      'Profiles, preferences, a mutual matching system and messaging, on a Java/Spring Boot API and a relational database.',
    ),
    year: '2023 - 2024',
    startYear: 2023,
    status: 'archive',
    shots: {
      desktop: 'projects/pickme-desktop.webp',
      mobile: 'projects/pickme-mobile.webp',
    },
    stack: [
      'Angular',
      'TypeScript',
      'RxJS',
      'Socle UI',
      'Java',
      'Spring Boot',
      'PostgreSQL',
    ],
    facts: [
      {
        label: l('Durée (temps libre)', 'Duration (spare time)'),
        value: l('1 an', '1 year'),
      },
      { label: l('Nature', 'Nature'), value: l('Full-stack', 'Full-stack') },
      {
        label: l('Périmètre', 'Scope'),
        value: l('Front, Back et BDD', 'Front, back and database'),
      },
      {
        label: l('Détection', 'Detection'),
        value: l('Zoneless + OnPush', 'Zoneless + OnPush'),
      },
      {
        label: l('Cœur du sujet', 'Core challenge'),
        value: l('Algorithme de sélection', 'Matching algorithm'),
      },
    ],
    context: l(
      'Le projet qui tient le front et le back en même temps : un front Angular exigeant en interactions, et un back Java/Spring avec une vraie modélisation relationnelle. Une application de rencontre est un excellent prétexte : elle concentre authentification, upload, filtrage, appariement et temps réel.',
      'The project that holds front and back at once: an Angular front end heavy on interaction, and a Java/Spring back end with genuine relational modelling. A dating application is an excellent pretext: it concentrates authentication, uploads, filtering, matching and real time.',
    ),
    sections: [
      {
        title: l('Modéliser la correspondance', 'Modelling the match'),
        body: l(
          'Le cœur du domaine est une relation many-to-many asymétrique : un utilisateur exprime un intérêt, la correspondance n’existe que s’il est réciproque. Traduire cette règle en schéma relationnel propre, puis en API qui ne laisse fuir aucune information sur les intentions de l’autre, a été la partie la plus intéressante.',
          'The heart of the domain is an asymmetric many-to-many relationship: a user expresses interest, and the match only exists if it is mutual. Translating that rule into a clean relational schema, then into an API that leaks nothing about the other person’s intentions, was the most interesting part.',
        ),
      },
      {
        title: l('La refonte', 'The rewrite'),
        body: l(
          'J’ai repris le projet sur trois points. Les photos, auparavant enregistrées en base64, sont devenues des images servies par le serveur, pour alléger les réponses et accélérer l’affichage. L’interface est passée sur Socle UI, ma bibliothèque de composants. Angular a été mis à jour et Angular Material retiré. Le front a aussi gagné des pages publiques prérendues et une démo jouable sans compte.',
          'I reworked the project on three fronts. Photos, previously stored as base64, are now images served by the server, which lightens responses and speeds up rendering. The interface moved to Socle UI, my component library. Angular was upgraded and Angular Material removed. The front end also gained prerendered public pages and a demo playable without an account.',
        ),
      },
      {
        title: l(
          'Pourquoi il n’est plus en ligne',
          'Why it is no longer online',
        ),
        body: l(
          'Il l’a été. Je l’ai retiré pour deux raisons : l’hébergement avait un coût que rien ne justifiait pour une application que je n’utilisais pas au quotidien, et les applications de rencontre actuelles vont plus loin : elles analysent les photos par intelligence artificielle pour établir un score d’attractivité, ce que mon algorithme ne fait pas. Le code reste ouvert en lecture sur GitHub.',
          'It was, for a while. I took it down for two reasons: hosting had a cost that nothing justified for an application I was not using day to day, and today’s dating applications go further — they analyse photos with AI to produce an attractiveness score, which my algorithm does not do. The code remains open to read on GitHub.',
        ),
      },
    ],
    features: ll(
      [
        'Inscription, authentification et gestion de profil',
        'Préférences de recherche et filtrage des profils',
        'Algorithme de sélection des profils selon la distance et les attributs',
        'Système de correspondance réciproque',
        'Messagerie entre profils correspondants',
        'API REST Java/Spring Boot sur base PostgreSQL',
        'Tests front, tests back et parcours de bout en bout, rejoués par la CI',
      ],
      [
        'Sign-up, authentication and profile management',
        'Search preferences and profile filtering',
        'Profile selection algorithm based on distance and attributes',
        'Mutual matching system',
        'Messaging between matched profiles',
        'Java/Spring Boot REST API on a PostgreSQL database',
        'Front-end tests, back-end tests and end-to-end journeys, replayed by CI',
      ],
    ),
    links: {
      github: 'https://github.com/Brice150/PICKME',
    },
  },
  {
    slug: 'portfolio',
    name: l('Ce portfolio', 'This portfolio'),
    tagline: l(
      'Un site qui applique à lui-même ce qu’il met en avant',
      'A site that applies to itself what it advocates',
    ),
    summary: l(
      'Une vitrine technique autant qu’un CV : pages prérendues, détection de changement sans Zone.js et accessibilité traitée dès la conception.',
      'A technical showcase as much as a CV: prerendered pages, change detection without Zone.js and accessibility handled from the design stage.',
    ),
    year: '2026',
    startYear: 2026,
    status: 'live',
    shots: {
      desktop: 'projects/portfolio-desktop.webp',
      mobile: 'projects/portfolio-mobile.webp',
    },
    stack: ['Angular', 'TypeScript', 'Socle UI'],
    facts: [
      {
        label: l('Durée (temps libre)', 'Duration (spare time)'),
        value: l('2 semaines', '2 weeks'),
      },
      { label: l('Thèmes', 'Themes'), value: l('8 variantes', '8 variants') },
      {
        label: l('Détection', 'Detection'),
        value: l('Zoneless + OnPush', 'Zoneless + OnPush'),
      },
      { label: l('Référentiel', 'Standard'), value: l('RGAA', 'RGAA') },
    ],
    context: l(
      'Un portfolio de développeur est le seul projet dont le visiteur inspectera le code source, l’onglet réseau et parfois le score Lighthouse. Il devait donc démontrer, sur lui-même, les pratiques défendues en mission.',
      'A developer’s portfolio is the one project whose source, network tab and sometimes Lighthouse score the visitor will actually inspect. It therefore had to demonstrate, on itself, the practices defended on assignment.',
    ),
    sections: [
      {
        title: l('Zoneless et signals', 'Zoneless and signals'),
        body: l(
          'L’application tourne sans Zone.js : l’état est porté par des signals et tous les composants sont en stratégie OnPush. Le résultat est un bundle plus léger et une détection de changement prévisible. C’est le parti pris que je tiens sur l’ensemble de mes développements personnels.',
          'The application runs without Zone.js: state is carried by signals and every component uses the OnPush strategy. The result is a lighter bundle and predictable change detection. It is the stance I hold across all my personal work.',
        ),
      },
      {
        title: l('Le contenu avant le JavaScript', 'Content before JavaScript'),
        body: l(
          'Chaque route, fiches projet comprises, est générée en HTML au moment du build. Firebase Hosting ne sert que des fichiers statiques, le contenu est visible immédiatement et indexable, puis l’application prend le relais côté navigateur.',
          'Every route, project case studies included, is generated as HTML at build time. Firebase Hosting serves nothing but static files, the content is visible immediately and indexable, and the application then takes over in the browser.',
        ),
      },
      {
        title: l(
          'Accessibilité dès la conception',
          'Accessibility from the design stage',
        ),
        body: l(
          'Structure sémantique, lien d’évitement, navigation clavier complète, contrastes vérifiés, préférences de mouvement respectées, et un panneau de réglages qui laisse la main au visiteur sur le thème, la couleur d’accent et les animations. Les règles d’accessibilité des templates sont vérifiées par ESLint à chaque build.',
          'Semantic structure, a skip link, full keyboard navigation, verified contrast, motion preferences honoured, and a settings panel that hands the visitor control over theme, accent colour and animations. Template accessibility rules are checked by ESLint on every build.',
        ),
      },
    ],
    features: ll(
      [
        'Thème clair, sombre ou système, avec 4 couleurs d’accent',
        'Réglage des animations, mémorisé entre les visites',
        'Maquettes desktop et mobile réellement défilables',
        'Routes prérendues, dont les fiches projet générées à partir des données',
        'Aucune dépendance d’icônes ni de carrousel : tout est fait main',
        'Tests, lint et build rejoués par la CI à chaque push, puis déploiement automatique sur Firebase',
      ],
      [
        'Light, dark or system theme, with 4 accent colours',
        'Animation setting, remembered between visits',
        'Desktop and mobile mock-ups that genuinely scroll',
        'Prerendered routes, including project pages generated from the data',
        'No icon or carousel dependency: everything is hand-made',
        'Tests, linting and build replayed by CI on every push, then an automatic deployment to Firebase',
      ],
    ),
    links: {
      github: 'https://github.com/Brice150/Portfolio',
    },
  },
  {
    slug: 'socle-ui',
    name: l('Socle UI', 'Socle UI'),
    tagline: l(
      'Le design system accessible qui fait tourner mes applications',
      'The accessible design system my applications run on',
    ),
    summary: l(
      'Une bibliothèque Angular de 66 composants conformes au RGAA, thèmes clair et sombre, publiée sur npm et partagée par Life Rise et Game Time.',
      'An Angular library of 66 RGAA-compliant components, light and dark themes, published on npm and shared by Life Rise and Game Time.',
    ),
    year: '2026',
    startYear: 2026,
    status: 'live',
    shots: {
      desktop: 'projects/socle-ui-desktop.webp',
      mobile: 'projects/socle-ui-mobile.webp',
    },
    stack: [
      'Angular',
      'TypeScript',
      'Angular CDK',
      'CSS moderne',
      'Storybook',
      'Vitest',
      'ng-packagr',
      'npm',
    ],
    facts: [
      {
        label: l('Composants', 'Components'),
        value: l('66 + 9 directives', '66 + 9 directives'),
      },
      { label: l('Tests', 'Tests'), value: l('598', '598') },
      { label: l('Référentiel', 'Standard'), value: l('RGAA', 'RGAA') },
      {
        label: l('Thèmes', 'Themes'),
        value: l('Clair et sombre', 'Light and dark'),
      },
      {
        label: l('Applications', 'Applications'),
        value: l('Life Rise, Game Time', 'Life Rise, Game Time'),
      },
      { label: l('Distribution', 'Distribution'), value: l('npm', 'npm') },
    ],
    context: l(
      'Life Rise et Game Time avaient chacune leurs boutons, leurs champs, leurs modales et leurs graphiques, écrits deux fois, testés deux fois et corrigés deux fois. Chaque amélioration d’accessibilité faite d’un côté manquait de l’autre. Socle UI sort ces briques des applications pour en faire un produit à part entière : une bibliothèque publiée sur npm, versionnée, documentée et testée, que chaque application installe d’une commande puis habille à ses couleurs. C’est le passage du développeur qui construit des écrans à celui qui outille ceux qui les construisent.',
      'Life Rise and Game Time each had their own buttons, fields, modals and charts, written twice, tested twice and fixed twice. Every accessibility improvement made on one side was missing on the other. Socle UI pulls those building blocks out of the applications and turns them into a product in its own right: a versioned, documented, tested library published on npm, which each application installs with one command and then dresses in its own colours. It is the step from building screens to equipping the people who build them.',
    ),
    sections: [
      {
        title: l(
          'Une API pensée pour ceux qui l’utilisent',
          'An API designed for the people who use it',
        ),
        body: l(
          'Une bibliothèque se juge à la facilité avec laquelle on s’en sert sans relire son code. Tous les champs de formulaire héritent d’un même socle : mêmes entrées (libellé, aide, erreur, désactivé), même branchement aux formulaires réactifs, mêmes états. Les composants qui dépendent de l’application (assistant, confirmation avant perte de saisie, fond de carte) ne l’importent jamais : ils déclarent des jetons d’injection que l’application fournit. Chaque composant a son propre point d’entrée, et une page ne charge que ce qu’elle utilise.',
          'A library is judged by how easily it can be used without reading its code. Every form field inherits from the same foundation: the same inputs (label, hint, error, disabled), the same wiring to reactive forms, the same states. Components that depend on the application (assistant, confirmation before losing input, map data) never import it: they declare injection tokens that the application provides. Every component has its own entry point, and a page only loads what it uses.',
        ),
      },
      {
        title: l(
          'L’accessibilité construite une fois, héritée partout',
          'Accessibility built once, inherited everywhere',
        ),
        body: l(
          'C’est le vrai gain d’un design system : un piège à focus correct dans la modale, et toutes les modales de toutes les applications le sont. Dialogues avec focus piégé puis rendu, menus et onglets au clavier selon les motifs ARIA, info-bulles survolables et fermées par Échap, graphiques doublés d’une alternative textuelle, tableaux avec vrais en-têtes, messages annoncés aux lecteurs d’écran, cible tactile de 44 px et animations coupées avec prefers-reduced-motion. Chaque story passe un audit axe-core dans Storybook.',
          'That is the real payoff of a design system: get the focus trap right in the modal once, and every modal in every application is right. Dialogs that trap and then restore focus, keyboard-operable menus and tabs following the ARIA patterns, hoverable tooltips closed with Escape, charts backed by a text alternative, tables with real headers, messages announced to screen readers, a 44 px touch target and animations cut off with prefers-reduced-motion. Every story goes through an axe-core audit in Storybook.',
        ),
      },
      {
        title: l(
          'Un thème, trois couches de jetons',
          'One theme, three layers of tokens',
        ),
        body: l(
          'Chaque couleur est déclarée une seule fois avec light-dark() : le mode sombre n’est pas une seconde feuille de style à maintenir. Les jetons se lisent en trois couches : la marque (couleur principale, police), que chaque application redéclare ; les jetons sémantiques (surfaces, textes, états), seuls lus par les composants ; et des jetons de composant facultatifs pour un ajustement ciblé. La couleur d’accent est dérivée de la couleur principale avec une luminosité bornée, pour garantir un contraste de 4,5:1 dans les deux thèmes quelle que soit la marque choisie. Life Rise et Game Time partagent les mêmes composants, mais pas la même identité.',
          'Every colour is declared once with light-dark(): dark mode is not a second stylesheet to maintain. Tokens come in three layers: the brand (primary colour, font), which each application redeclares; semantic tokens (surfaces, text, states), the only ones components read; and optional component tokens for targeted adjustments. The accent colour is derived from the primary colour with a bounded lightness, guaranteeing a 4.5:1 contrast in both themes whatever brand is chosen. Life Rise and Game Time share the same components, but not the same identity.',
        ),
      },
      {
        title: l(
          'Documenté, testé, versionné',
          'Documented, tested, versioned',
        ),
        body: l(
          'Storybook sert à la fois de catalogue et de contrat : chaque composant montre ses états sous les mêmes noms (avec aide, avec erreur, désactivé, vide, chargement), dans les deux thèmes, avec ses options documentées depuis le code. La CI rejoue format, lint, 598 tests, build du paquet et build de Storybook sur chaque pull request, puis publie la documentation à chaque fusion. Chaque version part sur npm sous le nom @brice150/socle-ui, et les applications la reçoivent par une simple mise à jour de dépendance. Les évolutions suivent le versionnement sémantique, avec un journal des changements et un guide de migration quand une API change de nom.',
          'Storybook is both the catalogue and the contract: every component shows its states under the same names (with hint, with error, disabled, empty, loading), in both themes, with its options documented from the code. CI replays formatting, linting, 598 tests, the package build and the Storybook build on every pull request, then publishes the documentation on every merge. Every release goes out on npm as @brice150/socle-ui, and the applications receive it through a plain dependency update. Changes follow semantic versioning, with a changelog and a migration guide whenever an API is renamed.',
        ),
      },
      {
        title: l('Ce que le projet a apporté', 'What the project brought'),
        body: l(
          'Concevoir pour d’autres développeurs change la façon de coder : une entrée mal nommée ou un comportement implicite ne se corrige plus dans un seul écran, il se paie dans chaque application qui l’utilise. C’est le même travail que celui d’un référent frontend en mission (poser des conventions, factoriser, rendre les bons choix faciles et les mauvais difficiles), mené ici jusqu’au paquet publié sur npm.',
          'Designing for other developers changes the way you code: a badly named input or an implicit behaviour is no longer fixed in a single screen, it is paid for in every application that uses it. It is the same work as a frontend referent on assignment (setting conventions, factoring out, making the right choices easy and the wrong ones hard), taken here all the way to a package published on npm.',
        ),
      },
    ],
    features: ll(
      [
        '66 composants et 9 directives : saisie, navigation, retours, volets, tableaux, graphiques, carte du monde',
        'Champs de formulaire sur un socle commun, branchés aux formulaires réactifs',
        'Limites de saisie (longueur, bornes, e-mail, adresse web) qui valent comme validateurs',
        'Accessibilité RGAA : motifs ARIA, focus maîtrisé, annonces aux lecteurs d’écran',
        'Thèmes clair et sombre déclarés une seule fois avec light-dark()',
        'Jetons de marque, sémantiques et de composant pour habiller chaque application',
        'Contraste de 4,5:1 garanti sur la couleur d’accent, quelle que soit la marque',
        'Un point d’entrée par composant : une page ne charge que ce qu’elle utilise',
        'Storybook avec audit axe-core sur chaque story et bascule de thème',
        'Publié sur npm (@brice150/socle-ui), avec journal des changements et guides de migration',
        'Format, lint, tests et builds rejoués par la CI sur chaque pull request, Storybook publié à chaque fusion',
      ],
      [
        '66 components and 9 directives: inputs, navigation, feedback, panels, tables, charts, world map',
        'Form fields on a shared foundation, wired to reactive forms',
        'Input limits (length, range, email, web address) that act as validators',
        'RGAA accessibility: ARIA patterns, managed focus, screen-reader announcements',
        'Light and dark themes declared once with light-dark()',
        'Brand, semantic and component tokens to dress each application',
        'A 4.5:1 contrast guaranteed on the accent colour, whatever the brand',
        'One entry point per component: a page only loads what it uses',
        'Storybook with an axe-core audit on every story and a theme switch',
        'Published on npm (@brice150/socle-ui), with a changelog and migration guides',
        'Formatting, linting, tests and builds replayed by CI on every pull request, Storybook published on every merge',
      ],
    ),
    links: {
      live: 'https://brice150.github.io/Socle-UI/',
      liveLabel: l('Voir le Storybook', 'Open the Storybook'),
      github: 'https://github.com/Brice150/Socle-UI',
      npm: 'https://www.npmjs.com/package/@brice150/socle-ui',
    },
  },
];

const lastYear = (project: Project): number => {
  const years = project.year.match(/\d{4}/g) ?? [];
  return Number(years.at(-1) ?? project.startYear);
};

export const projectsByDate = (): Project[] =>
  [...projects].sort(
    (a, b) => lastYear(b) - lastYear(a) || b.startYear - a.startYear,
  );

export const projectBySlug = (slug: string): Project | undefined =>
  projects.find((project) => project.slug === slug);
