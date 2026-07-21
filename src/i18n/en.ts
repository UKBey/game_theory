/**
 * İngilizce sözlük — referans (kaynak) sözlüktür.
 *
 * `Dictionary` tipi buradan türetilir; Türkçe sözlük bu tipe uymak zorundadır.
 * Böylece bir anahtar eklenip diğer dile yansıtılmazsa derleme hatası alınır.
 */
export const en = {
  app: {
    title: 'Game Theory Lab',
    tagline: 'Explore, simulate and solve strategic interactions',
  },
  nav: {
    home: 'Home',
    matrix: 'Matrix Games',
    ipd: 'Tournament',
    evolution: 'Evolution',
    spatial: 'Spatial',
  },
  modules: {
    matrix: {
      title: 'Matrix Games',
      summary: 'Payoff matrices, Nash equilibria, dominant strategies and Pareto optimality.',
    },
    ipd: {
      title: 'Iterated Tournament',
      summary: 'Round-robin tournaments between strategies, with noise and custom rules.',
    },
    evolution: {
      title: 'Evolutionary Dynamics',
      summary: 'Replicator dynamics, population shares over time and evolutionary stability.',
    },
    spatial: {
      title: 'Spatial Games',
      summary: 'Neighbours on a grid, imitation dynamics and the spread of cooperation.',
    },
  },
  home: {
    heading: 'Game theory, made visible',
    intro:
      'Build a payoff matrix, pit strategies against each other, or watch cooperation spread across a grid. Everything runs in your browser.',
    pickModule: 'Pick a module to begin',
  },
  games: {
    prisonersDilemma: "Prisoner's Dilemma",
    chicken: 'Chicken',
    stagHunt: 'Stag Hunt',
    battleOfTheSexes: 'Battle of the Sexes',
    matchingPennies: 'Matching Pennies',
  },
  moves: {
    cooperate: 'Cooperate',
    defect: 'Defect',
    swerve: 'Swerve',
    straight: 'Straight',
    stag: 'Stag',
    hare: 'Hare',
    opera: 'Opera',
    football: 'Football',
    heads: 'Heads',
    tails: 'Tails',
  },
  concepts: {
    nashEquilibrium: {
      term: 'Nash Equilibrium',
      explanation:
        'A combination of strategies where no player can improve their own payoff by unilaterally changing their move.',
    },
    dominantStrategy: {
      term: 'Dominant Strategy',
      explanation:
        'A strategy that gives a better payoff than every alternative, no matter what the opponent does.',
    },
    paretoOptimal: {
      term: 'Pareto Optimality',
      explanation:
        'An outcome where no player can be made better off without making another player worse off.',
    },
  },
  common: {
    comingSoon: 'Coming soon',
    plannedFor: 'Planned for phase {phase}',
    theme: 'Theme',
    language: 'Language',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
    notFound: 'Page not found',
    backHome: 'Back to home',
  },
}

/**
 * `as const` bilinçli olarak kullanılmadı: leaf'lerin `string` olarak
 * genişlemesi gerekiyor, aksi halde Türkçe sözlük İngilizce metinlerin
 * birebir aynısı olmak zorunda kalırdı.
 */
export type Dictionary = typeof en
