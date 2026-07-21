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
  matrix: {
    presets: 'Preset games',
    custom: 'Custom game',
    rowPlayer: 'Row player',
    colPlayer: 'Column player',
    payoffOrder: 'Each cell shows the row player’s payoff first, then the column player’s.',
    editHint: 'Click any number or label to edit it — the analysis updates instantly.',
    addRow: 'Add row',
    removeRow: 'Remove row',
    addCol: 'Add column',
    removeCol: 'Remove column',
    reset: 'Reset',
    legend: {
      title: 'Legend',
      rowBest: 'Best response for the row player',
      colBest: 'Best response for the column player',
      nash: 'Pure Nash equilibrium (both are best responses)',
      pareto: 'Pareto optimal outcome',
    },
    analysis: {
      title: 'Analysis',
      pureNash: 'Pure Nash equilibria',
      noPureNash: 'No pure Nash equilibrium — look at the mixed strategy below.',
      mixedNash: 'Mixed strategy equilibrium',
      mixedPlays: '{player} plays {move} with probability {probability}',
      expectedPayoff: 'Expected payoff',
      mixedNone: {
        notTwoByTwo: 'Mixed equilibria are currently computed for 2×2 games only.',
        degenerate: 'The indifference equations have no unique solution for this matrix.',
        outsideRange:
          'No fully mixed equilibrium exists here — the equilibrium is in pure strategies.',
      },
      dominance: 'Dominance',
      strictlyDominant: '{move} is strictly dominant',
      weaklyDominant: '{move} is weakly dominant',
      dominatedMoves: 'Dominated: {moves}',
      noDominance: 'No dominant strategy',
      pareto: 'Pareto optimal outcomes',
      nashNotPareto:
        'Note: the equilibrium is not Pareto optimal — everyone could do better, yet no one gains by moving alone.',
    },
  },
  concepts: {
    nashEquilibrium: {
      term: 'Nash Equilibrium',
      explanation:
        'A combination of strategies where no player can improve their own payoff by unilaterally changing their move.',
    },
    bestResponse: {
      term: 'Best Response',
      explanation:
        'The move that gives a player the highest payoff, given what the opponent is doing.',
    },
    mixedStrategy: {
      term: 'Mixed Strategy',
      explanation:
        'Instead of always playing one move, a player randomises between moves with fixed probabilities.',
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
