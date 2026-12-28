// Textes du CV. `**gras**` met un passage en évidence.
// Après une modification : `node tools/cv/build-cv.mjs`.

const contact = [
  ['phone', '+33 6 30 84 63 97', 'tel:+33630846397'],
  ['mail', 'brice.lecomte0@gmail.com', 'mailto:brice.lecomte0@gmail.com'],
  ['pin', 'Rennes, France'],
  ['globe', 'portfolio-brice.web.app', 'https://portfolio-brice.web.app/'],
  [
    'linkedin',
    'in/brice-lecomte',
    'https://www.linkedin.com/in/brice-lecomte/',
  ],
  ['github', 'github.com/Brice150', 'https://github.com/Brice150'],
];

export const fr = {
  lang: 'fr',
  file: 'CV Brice Lecomte.pdf',
  title: 'CV — Brice Lecomte',
  role: 'Développeur Full-Stack Confirmé',
  contact,
  h: {
    contact: 'Contact',
    education: 'Formation',
    languages: 'Langues',
    interests: 'Centres d’intérêt',
    profile: 'Profil',
    experience: 'Expérience professionnelle',
    projects: 'Projets personnels',
    services: 'Types d’intervention',
    values: 'Ce qui guide mon travail',
    strengths: 'Atouts d’ingénieur',
  },
  pages: ['Parcours', 'Compétences & projets'],
  education: [
    ['2024', 'Certification Angular', 'Angular Training'],
    ['2021', 'Certification Java', 'M2i Formation — à l’issue d’une POEI'],
    [
      '2017 — 2021',
      'Diplôme d’ingénieur & Master en Aérospatial',
      'ISAE-ENSMA, Poitiers — double diplôme',
    ],
  ],
  languages: [
    ['Français', ['Langue maternelle']],
    ['Anglais', ['C1 — TOEIC 945/990', 'Cambridge First Certificate']],
  ],
  abroad:
    '**4 mois en Suède** au KTH de Stockholm, travail et vie quotidienne entièrement en anglais.',
  interests: ['Ju-jitsu — ceinture verte', 'Fitness', 'Ukulélé', 'Voyage'],
  profile:
    'Ingénieur aérospatial devenu développeur, je conçois depuis **5 ans** des applications métier en **Angular et Java** pour des acteurs publics de premier plan : le ministère des Armées, puis la Direction générale des affaires maritimes, de la pêche et de l’aquaculture (DGAMPA). J’évolue dans des domaines fortement réglementés, où une règle de gestion mal traduite a des conséquences concrètes et où la qualité du code s’apprécie sur la durée. Référent frontend, je passe autant de temps à relire, débloquer et expliquer qu’à écrire du code.',
  stats: [
    ['clock', '5 ans', 'd’expérience Full-Stack'],
    ['briefcase', '4', 'missions en ESN'],
    ['users', '4', 'développeurs accompagnés'],
    ['rocket', '6', 'projets persos aboutis'],
  ],
  jobs: [
    {
      title: 'Développeur Full-Stack Confirmé',
      period: 'Mai 2026 — Aujourd’hui',
      company: 'Open, Rennes',
      client: 'DGAMPA',
      current: true,
      intro:
        'Refonte complète de l’outil de gestion des parcelles du **cadastre aquacole**, en Angular et Java.',
      bullets: [
        'Conception de **3 agents IA** sur GitHub Copilot, intégrés à la chaîne de livraison (développement, relecture de code, merge requests GitLab) : **2 jours de développement gagnés par semaine** en moyenne.',
        'Mise en œuvre du **DSFR**, le Design Système de l’État, comme socle d’interface.',
        'Conformité **RGAA** visée sur l’ensemble du périmètre, hors partie cartographique.',
        'Reprise directe du domaine métier maritime de la mission précédente.',
      ],
      tags: [
        'Angular',
        'TypeScript',
        'RxJS',
        'DSFR',
        'RGAA',
        'Java',
        'Spring Boot',
        'PostgreSQL',
        'GitHub Copilot',
        'Agents IA',
      ],
    },
    {
      title: 'Développeur Full-Stack Confirmé',
      period: 'Nov. 2024 — Avr. 2026',
      company: 'Capgemini, Rennes',
      client: 'DGAMPA',
      intro:
        'Un an et demi sur les applications de gestion des **navires de plaisance**. Un domaine réglementaire où chaque règle de gestion a une portée juridique.',
      bullets: [
        'Conception et évolution de plusieurs applications web de gestion des navires de plaisance.',
        'Développement complet de la **taxation 2026** : traduction d’un nouveau barème réglementaire en règles de calcul, en modèle de données et en interfaces de saisie et de contrôle.',
        'Maintenance évolutive et corrective sur un parc applicatif en production, au contact quotidien des utilisateurs métier.',
        '**Amélioration continue des performances** : identification des requêtes coûteuses, révision des stratégies de chargement.',
        'Encadrement d’un **alternant** et accompagnement des développeurs juniors de l’équipe.',
      ],
      tags: [
        'Angular',
        'TypeScript',
        'RxJS',
        'Java',
        'Spring Boot',
        'Oracle',
        'PostgreSQL',
        'Talend',
      ],
    },
    {
      title: 'Développeur Full-Stack',
      period: 'Juil. 2021 — Oct. 2024',
      company: 'Sopra Steria, Paris puis Rennes',
      client: 'Ministère des Armées',
      intro:
        '3 ans et 4 mois sur deux missions successives, avec une prise de responsabilité progressive jusqu’au rôle de **référent frontend**.',
      missions: [
        [
          'Développement Full-Stack',
          'Janv. 2023 à Oct. 2024',
          'Application web de gestion de la maintenance de **véhicules militaires terrestres**, de la conception au maintien en condition opérationnelle. Angular, Java / Spring Boot, Oracle.',
        ],
        [
          'Intégration de données',
          'Juil. 2021 à Déc. 2022',
          'Flux d’intégration Talend sur des données d’**aéronefs militaires** : reprises, transformations et contrôles de cohérence sur des volumes conséquents. Java, PostgreSQL, Talend.',
        ],
      ],
      bullets: [
        '**Référent frontend** : choix d’architecture, conventions, revues systématiques des développements de l’équipe.',
        '**Pilotage d’une équipe de 2 développeurs** pour tenir les jalons annoncés au client, et accompagnement d’un stagiaire.',
        'Montée en charge progressive sur le back Java / Spring, jusqu’à couvrir la chaîne complète.',
      ],
    },
  ],
  footers: [
    'Reconversion via une POEI Java en 2021 — CDI à la clé, sans passer par un stage de développement.',
    'Chaque projet est détaillé sur le portfolio : contexte, choix techniques et captures.',
  ],
  projectsIntro:
    'Je conçois, déploie et maintiens seul des applications web. C’est mon terrain d’essai des nouveautés d’Angular avant de les proposer en mission, et l’occasion de traiter des sujets qu’on n’aborde pas toujours en régie : RGPD, hébergement européen, sécurité côté serveur.',
  online: 'En ligne',
  projects: [
    [
      'Life Rise',
      '2025 — 2026',
      'https://life-rise.web.app/',
      'Toute la vie quotidienne dans une seule application : **22 espaces de gestion** reliés par un **assistant conversationnel** qui agit après confirmation. Jusqu’à 6 profils par compte, cache hors ligne et abonnement Stripe.',
      ['Angular', 'Firebase', 'IndexedDB', 'IA générative', 'Stripe'],
    ],
    [
      'Socle UI',
      '2026',
      'https://brice150.github.io/Socle-UI/',
      'Design system publié sur npm : **66 composants Angular** accessibles (RGAA), thèmes clair et sombre, documentés dans Storybook et partagés par mes cinq applications.',
      ['Angular CDK', 'Storybook', 'Vitest', 'npm'],
    ],
    [
      'Game Time',
      '2024 — 2026',
      'https://game-time-64133.web.app/',
      '**13 jeux multijoueur en temps réel**, joués dans un salon à code, avec des réponses **arbitrées côté serveur**.',
      ['Angular', 'Firebase', 'Cloud Functions'],
    ],
    [
      'Pick Me',
      '2023 — 2024',
      'https://pick-me-site.web.app/',
      'Application de rencontre construite de zéro, **front et back** : sélection par distance et affinité, messagerie, API Java / Spring Boot. Démo jouable sans compte, inscriptions fermées.',
      ['Angular', 'Java', 'Spring Boot', 'PostgreSQL'],
    ],
    [
      'Site d’entreprise',
      '2023',
      'https://vitrine-entreprise.web.app/',
      'Site vitrine dont tout le contenu est une donnée : une autre entreprise, c’est un autre fichier.',
      ['Angular', 'Firebase'],
    ],
    [
      'Mon portfolio',
      '2026',
      'https://portfolio-brice.web.app/',
      'Pages **prérendues**, détection de changement **sans Zone.js**, bilinguisme et accessibilité dès la conception.',
      ['Angular 21', 'SSR / Prerendering'],
    ],
  ],
  services: [
    [
      'Reprendre et faire évoluer un existant',
      'Le cœur de mes 5 dernières années : comprendre les règles métier avant d’y toucher, livrer sans casser ce qui tourne.',
    ],
    [
      'Construire une application métier de zéro',
      'Architecture Angular par domaine, API REST Spring Boot, premiers écrans en production plutôt qu’une maquette parfaite.',
    ],
    [
      'Reprendre la main sur les performances',
      'Bundle et lazy loading, passage en OnPush, requêtes coûteuses côté base, SSR quand c’est pertinent.',
    ],
    [
      'Mettre une application publique en conformité',
      'Parcours clavier, structure sémantique et rôles ARIA, contrastes, intégration du Design Système de l’État.',
    ],
  ],
  values: [
    [
      'La lisibilité avant l’astuce',
      'Un code relu sans effort vaut mieux qu’une élégance que personne n’ose modifier.',
    ],
    [
      'La performance se mesure',
      'Le temps perdu se profile, il ne se devine pas.',
    ],
    [
      'L’accessibilité n’est pas une option',
      'Sur les projets publics, le RGAA se traite dès le premier commit, pas en recette.',
    ],
    [
      'Le métier avant la technique',
      'Traduire un barème réglementaire en modèle de données suppose d’avoir compris la règle.',
    ],
    [
      'L’IA accélère, elle ne signe pas',
      'Prompts ciblés, contexte minimal. Le code livré reste relu, compris et assumé.',
    ],
    [
      'La transmission fait partie du travail',
      'Expliquer un choix technique oblige à le clarifier : l’équipe et celui qui explique y gagnent.',
    ],
  ],
  skills: [
    [
      'Frontend',
      [
        ['Angular (v12 → v21)', 95],
        ['TypeScript', 92],
        ['HTML sémantique & CSS', 90],
        ['Angular CDK', 88],
        ['Design system', 85],
        ['RxJS & Signals', 82],
        ['Accessibilité RGAA / WCAG', 82],
        ['DSFR', 75],
      ],
    ],
    [
      'Backend',
      [
        ['Java (8 → 21)', 88],
        ['Spring Boot (2 → 4)', 87],
        ['Conception d’API REST', 84],
        ['Tests & qualité (JUnit, Mockito)', 82],
        ['Hibernate / JPA', 75],
      ],
    ],
    [
      'Données',
      [
        ['Firebase / Firestore', 82],
        ['PostgreSQL', 82],
        ['Oracle', 72],
      ],
    ],
  ],
  toolsTitle: 'Outils & méthodes',
  tools: [
    'Agents IA',
    'IA générative',
    'Git — GitHub, GitLab',
    'GitLab CI / CD',
    'GitHub Actions',
    'IntelliJ IDEA',
    'VS Code',
    'Agilité — Scrum',
    'Talend',
  ],
  strengths: [
    [
      'La rigueur du calcul',
      'Vérifier les hypothèses avant de construire dessus.',
    ],
    ['La pensée système', 'Décomposer, isoler, tester chaque brique.'],
    ['Le goût du problème neuf', 'Absorber vite un domaine métier inconnu.'],
  ],
};

export const en = {
  lang: 'en',
  file: 'Brice Lecomte Resume.pdf',
  title: 'Resume — Brice Lecomte',
  role: 'Senior Full-Stack Developer',
  contact,
  h: {
    contact: 'Contact',
    education: 'Education',
    languages: 'Languages',
    interests: 'Interests',
    profile: 'Profile',
    experience: 'Professional experience',
    projects: 'Personal projects',
    services: 'How I can help',
    values: 'What guides my work',
    strengths: 'Engineering strengths',
  },
  pages: ['Career', 'Skills & projects'],
  education: [
    ['2024', 'Angular certification', 'Angular Training'],
    ['2021', 'Java certification', 'M2i Formation — Java conversion programme'],
    [
      '2017 — 2021',
      'Engineering degree & MSc in Aerospace',
      'ISAE-ENSMA, Poitiers — dual degree',
    ],
  ],
  languages: [
    ['French', ['Native speaker']],
    ['English', ['C1 — TOEIC 945/990', 'Cambridge First Certificate']],
  ],
  abroad:
    '**4 months in Sweden** at KTH Stockholm, working and living entirely in English.',
  interests: ['Ju-jitsu — green belt', 'Fitness', 'Ukulele', 'Travel'],
  profile:
    'An aerospace engineer turned developer, I have spent **5 years** building business applications in **Angular and Java** for major French public-sector bodies: the Ministry of the Armed Forces, then the Directorate General for Maritime Affairs, Fisheries and Aquaculture (DGAMPA). I work in heavily regulated domains, where a mistranslated business rule has concrete consequences and where code quality is judged over the long run. As frontend referent, I spend as much time reviewing, unblocking and explaining as I do writing code.',
  stats: [
    ['clock', '5 years', 'of Full-Stack experience'],
    ['briefcase', '4', 'consultancy assignments'],
    ['users', '4', 'developers mentored'],
    ['rocket', '6', 'personal projects shipped'],
  ],
  jobs: [
    {
      title: 'Senior Full-Stack Developer',
      period: 'May 2026 — Present',
      company: 'Open, Rennes',
      client: 'DGAMPA',
      current: true,
      intro:
        'Complete rebuild of the **aquaculture land registry** management tool, in Angular and Java.',
      bullets: [
        'Designed **3 AI agents** on GitHub Copilot, built into the delivery chain (development, code review, GitLab merge requests): **2 days of development time saved per week** on average.',
        'Adoption of the **DSFR**, the French State Design System, as the interface foundation.',
        '**RGAA** accessibility compliance targeted across the whole scope, apart from the mapping section.',
        'Picked the maritime business domain straight back up from the previous assignment.',
      ],
      tags: [
        'Angular',
        'TypeScript',
        'RxJS',
        'DSFR',
        'RGAA',
        'Java',
        'Spring Boot',
        'PostgreSQL',
        'GitHub Copilot',
        'AI agents',
      ],
    },
    {
      title: 'Senior Full-Stack Developer',
      period: 'Nov. 2024 — Apr. 2026',
      company: 'Capgemini, Rennes',
      client: 'DGAMPA',
      intro:
        'A year and a half on the **pleasure-craft** management applications. A regulated domain where every business rule carries legal weight.',
      bullets: [
        'Design and evolution of several pleasure-craft management web applications.',
        'Full development of the **2026 taxation scheme**: translating a new regulatory scale into calculation rules, a data model, and data-entry and control interfaces.',
        'Corrective and evolutive maintenance on a portfolio of applications in production, in daily contact with business users.',
        '**Continuous performance improvement**: identifying expensive queries, revising fetching strategies.',
        'Mentoring an **apprentice** and supporting the team’s junior developers.',
      ],
      tags: [
        'Angular',
        'TypeScript',
        'RxJS',
        'Java',
        'Spring Boot',
        'Oracle',
        'PostgreSQL',
        'Talend',
      ],
    },
    {
      title: 'Full-Stack Developer',
      period: 'Jul. 2021 — Oct. 2024',
      company: 'Sopra Steria, Paris then Rennes',
      client: 'French Ministry of the Armed Forces',
      intro:
        '3 years and 4 months across two successive assignments, with responsibility growing steadily up to the **frontend referent** role.',
      missions: [
        [
          'Full-Stack development',
          'Jan. 2023 to Oct. 2024',
          'Web application for managing the maintenance of **military ground vehicles**, from design through to operational upkeep. Angular, Java / Spring Boot, Oracle.',
        ],
        [
          'Data integration',
          'Jul. 2021 to Dec. 2022',
          'Talend integration flows on **military aircraft** data: migrations, transformations and consistency checks on substantial volumes. Java, PostgreSQL, Talend.',
        ],
      ],
      bullets: [
        '**Frontend referent**: architecture decisions, conventions, systematic review of the team’s work.',
        '**Leading a team of 2 developers** to meet the milestones committed to the client, and mentoring an intern.',
        'Gradual ramp-up on the Java / Spring back end, until covering the full chain.',
      ],
    },
  ],
  footers: [
    'Career change through a Java conversion programme in 2021 — a permanent contract at the end of it, with no development internship along the way.',
    'Every project is detailed on the portfolio: context, technical decisions and screenshots.',
  ],
  projectsIntro:
    'I design, deploy and maintain web applications on my own. They are my testing ground for new Angular features before I propose them on an assignment, and a chance to tackle subjects you do not always meet as a contractor: GDPR, European hosting, server-side security.',
  online: 'Live',
  projects: [
    [
      'Life Rise',
      '2025 — 2026',
      'https://life-rise.web.app/',
      'All of daily life in a single application: **22 management spaces** tied together by a **conversational assistant** that acts after confirmation. Up to 6 profiles per account, offline cache and Stripe subscription.',
      ['Angular', 'Firebase', 'IndexedDB', 'Generative AI', 'Stripe'],
    ],
    [
      'Socle UI',
      '2026',
      'https://brice150.github.io/Socle-UI/',
      'Design system published on npm: **66 accessible Angular components** (RGAA), light and dark themes, documented in Storybook and shared by my five applications.',
      ['Angular CDK', 'Storybook', 'Vitest', 'npm'],
    ],
    [
      'Game Time',
      '2024 — 2026',
      'https://game-time-64133.web.app/',
      '**13 real-time multiplayer games**, played in a code-protected room, with answers **arbitrated server-side**.',
      ['Angular', 'Firebase', 'Cloud Functions'],
    ],
    [
      'Pick Me',
      '2023 — 2024',
      'https://pick-me-site.web.app/',
      'A dating application built from scratch, **front and back**: selection by distance and affinity, messaging, Java / Spring Boot API. Demo playable without an account, sign-ups closed.',
      ['Angular', 'Java', 'Spring Boot', 'PostgreSQL'],
    ],
    [
      'Company website',
      '2023',
      'https://vitrine-entreprise.web.app/',
      'A showcase website whose whole content is data: another company is just another file.',
      ['Angular', 'Firebase'],
    ],
    [
      'My portfolio',
      '2026',
      'https://portfolio-brice.web.app/',
      '**Prerendered** pages, change detection **without Zone.js**, bilingual content and accessibility from the design stage.',
      ['Angular 21', 'SSR / Prerendering'],
    ],
  ],
  services: [
    [
      'Taking over and evolving an existing system',
      'The heart of my last 5 years: learn the business rules before touching them, ship without breaking what runs.',
    ],
    [
      'Building a business application from scratch',
      'Domain-driven Angular architecture, Spring Boot REST API, first screens in production over a perfect mock-up.',
    ],
    [
      'Getting performance back under control',
      'Bundle and lazy loading, move to OnPush, expensive database queries, SSR where it makes sense.',
    ],
    [
      'Bringing a public application into compliance',
      'Keyboard journeys, semantic structure and ARIA roles, contrast, integration of the French State Design System.',
    ],
  ],
  values: [
    [
      'Readability over cleverness',
      'Code read without effort beats elegance nobody dares to touch.',
    ],
    ['Performance is measured', 'Wasted time is profiled, not guessed at.'],
    [
      'Accessibility is not optional',
      'On public-sector projects, it is handled from the first commit, not during acceptance testing.',
    ],
    [
      'The domain before the technology',
      'Turning a regulatory scale into a data model means understanding the rule first.',
    ],
    [
      'AI accelerates, it does not sign',
      'Targeted prompts, minimal context. Shipped code is still reviewed, understood and owned.',
    ],
    [
      'Passing it on is part of the job',
      'Explaining a technical choice forces you to clarify it: the team gains, and so does whoever explains.',
    ],
  ],
  skills: [
    [
      'Frontend',
      [
        ['Angular (v12 → v21)', 95],
        ['TypeScript', 92],
        ['Semantic HTML & modern CSS', 90],
        ['Angular CDK', 88],
        ['Design system', 85],
        ['RxJS & Signals', 82],
        ['Accessibility RGAA / WCAG', 82],
        ['DSFR', 75],
      ],
    ],
    [
      'Backend',
      [
        ['Java (8 → 21)', 88],
        ['Spring Boot (2 → 4)', 87],
        ['REST API design', 84],
        ['Testing & quality (JUnit, Mockito)', 82],
        ['Hibernate / JPA', 75],
      ],
    ],
    [
      'Data',
      [
        ['Firebase / Firestore', 82],
        ['PostgreSQL', 82],
        ['Oracle', 72],
      ],
    ],
  ],
  toolsTitle: 'Tools & methods',
  tools: [
    'AI agents',
    'Generative AI',
    'Git — GitHub, GitLab',
    'GitLab CI / CD',
    'GitHub Actions',
    'IntelliJ IDEA',
    'VS Code',
    'Agile — Scrum',
    'Talend',
  ],
  strengths: [
    [
      'The rigour of calculation',
      'Check the assumptions before building on them.',
    ],
    ['Systems thinking', 'Break down, isolate, test each part.'],
    [
      'A taste for unfamiliar problems',
      'Absorb an unknown business domain quickly.',
    ],
  ],
};
