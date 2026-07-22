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
  gameDescriptions: {
    prisonersDilemma:
      'Two suspects are questioned in separate rooms. Betraying pays more whatever the other does, so both betray — and both end up worse off than if they had kept quiet. The tragedy: the only stable outcome is one nobody wants.',
    chicken:
      'Two drivers speed toward each other. Whoever swerves loses face, but if neither swerves they both crash. There is no single right move — the best choice is whatever the other player won’t do.',
    stagHunt:
      'Hunting a stag together feeds everyone, but only if both commit. Chasing a hare alone is safe and small. Both mutual choices are stable, so the outcome turns on trust rather than on incentives.',
    battleOfTheSexes:
      'A couple wants to spend the evening together but prefers different events. Agreeing matters more than getting your way — yet each would rather agree on their own favourite, so coordination itself becomes the contest.',
    matchingPennies:
      'One player wins when the coins match, the other when they differ. Any predictable habit is instantly punished, so no pure strategy survives — the only stable play is to randomise.',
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
  strategies: {
    titForTat: { name: 'Tit for Tat', description: 'Cooperate first, then copy the opponent’s last move.' },
    alwaysCooperate: { name: 'Always Cooperate', description: 'Never defects, whatever happens.' },
    alwaysDefect: { name: 'Always Defect', description: 'Never cooperates, whatever happens.' },
    grudger: { name: 'Grudger', description: 'Cooperates until betrayed once — then defects forever.' },
    pavlov: { name: 'Pavlov', description: 'Win-stay, lose-shift: repeats a move that paid off, switches otherwise.' },
    titForTwoTats: { name: 'Tit for Two Tats', description: 'Retaliates only after two defections in a row.' },
    generousTitForTat: { name: 'Generous Tit for Tat', description: 'Like Tit for Tat, but forgives one defection in ten.' },
    suspiciousTitForTat: { name: 'Suspicious Tit for Tat', description: 'Tit for Tat that opens with a defection.' },
    alternator: { name: 'Alternator', description: 'Alternates between cooperating and defecting.' },
    random: { name: 'Random', description: 'Coin flip every round — a baseline for comparison.' },
  },
  traits: {
    nice: 'Nice',
    retaliatory: 'Retaliatory',
    forgiving: 'Forgiving',
    aggressive: 'Aggressive',
    random: 'Random',
    hint: 'Axelrod found that almost every winning strategy was nice — it never defected first.',
  },
  tournament: {
    setup: 'Setup',
    strategies: 'Strategies',
    selectAll: 'Select all',
    clearAll: 'Clear',
    rounds: 'Rounds',
    repetitions: 'Repeats',
    noise: 'Noise',
    seed: 'Seed',
    // Alanların altında tek satır: etiketler kısa kalsın, hizalama bozulmasın.
    paramsHint:
      'Every pair plays this many rounds, repeated and averaged. Noise is the chance a move flips by mistake; the same seed reproduces the same tournament.',
    includeSelfPlay: 'Play against a copy of itself',
    run: 'Run tournament',
    running: 'Running…',
    cancel: 'Cancel',
    cancelled: 'Tournament cancelled.',
    needTwo: 'Pick at least two strategies.',
    error: 'Something went wrong: {message}',
    results: {
      title: 'Results',
      rank: '#',
      strategy: 'Strategy',
      averageScore: 'Avg / round',
      totalScore: 'Total',
      cooperation: 'Cooperation',
      record: 'W / D / L',
      empty: 'Run a tournament to see the ranking.',
      chartTitle: 'Average score per round',
      headToHead: 'Head to head',
      headToHeadHint: 'Row strategy’s average score per round against the column strategy.',
      matches: '{count} matches played',
    },
  },
  evolution: {
    intro:
      'A whole population, not two players. Each strategy’s share grows when it earns more than the population average — winners reproduce, losers fade.',
    source: 'Population of',
    sources: { game: 'Classic game', ecology: 'Tournament strategies' },
    game: 'Game',
    ecologyHint:
      'Strategies from the tournament module play each other, and the results become the payoff matrix. This is Axelrod’s ecological simulation: who wins keeps changing as the population changes.',
    initialShares: 'Starting shares',
    equalise: 'Make equal',
    duration: 'Time span',
    rounds: 'Rounds per match',
    noise: 'Noise',
    chartTitle: 'Population shares over time',
    finalShares: 'Final shares',
    extinct: 'Extinct',
    ess: {
      title: 'Evolutionary stability',
      explanation:
        'A strategy is evolutionarily stable if a small group of mutants playing anything else cannot spread in a population using it.',
      pure: '{strategy} is evolutionarily stable',
      none: 'No strategy is evolutionarily stable on its own.',
      mixedStable: 'Stable mix: {strategy} settles at {share}',
      mixedUnstable:
        'Tipping point at {share} {strategy} — the population falls to one side or the other.',
      onlyPairs: 'Mixed equilibria are computed for two-strategy games.',
    },
    phase: {
      title: 'Phase portrait',
      lineHint:
        'Arrows show which way the population drifts. Filled dots attract, hollow dots repel.',
      simplexHint: 'Each corner is a pure population; the path shows how the mix travels over time.',
      unsupported: 'The portrait is drawn for two- and three-strategy games.',
    },
    games: {
      hawkDoveName: 'Hawk–Dove',
      hawkDove:
        'Hawks escalate, doves back down. Hawks thrive while rare and destroy each other when common, so neither type wins outright — the population settles at a mix.',
      prisonersDilemma:
        'Defection earns more against anything, so its share only grows. Cooperation cannot survive without some structure protecting it.',
      stagHunt:
        'Both pure populations are stable. The interior point is not a resting place but a threshold: start above it and trust wins, below it and caution does.',
      rockPaperScissorsName: 'Rock–Paper–Scissors',
      rockPaperScissors:
        'Every strategy beats one and loses to another, so nothing is stable. The population never settles — it circles forever.',
    },
    moves: {
      hawk: 'Hawk',
      dove: 'Dove',
      rock: 'Rock',
      paper: 'Paper',
      scissors: 'Scissors',
    },
  },
  spatial: {
    intro:
      'Every cell plays the Prisoner’s Dilemma with its neighbours, then copies whoever scored best nearby. Cooperation has no global protection here — it survives only by forming clusters.',
    controls: 'Controls',
    play: 'Play',
    pause: 'Pause',
    step: 'Step',
    reset: 'Reset',
    randomize: 'New world',
    generation: 'Generation',
    cooperation: 'Cooperation',
    speed: 'Speed',
    size: 'Grid size',
    temptation: 'Temptation (b)',
    temptationHint:
      'Payoff for defecting against a cooperator; mutual cooperation pays 1. Above roughly 1.8 cooperation collapses.',
    neighborhood: 'Neighbourhood',
    neighborhoods: { moore: '8 neighbours', vonNeumann: '4 neighbours' },
    updateRule: 'Update rule',
    updateRules: { imitateBest: 'Copy the best', fermi: 'Probabilistic' },
    initialPattern: 'Start from',
    initialPatterns: { random: 'Random mix', singleDefector: 'One defector' },
    cooperatorRatio: 'Cooperators at start',
    legend: {
      title: 'Cell colours',
      stayedCooperate: 'Kept cooperating',
      stayedDefect: 'Kept defecting',
      turnedDefect: 'Turned to defection',
      turnedCooperate: 'Turned to cooperation',
    },
    canvasLabel: 'Grid at generation {generation}; {cooperation}% cooperating',
    chartTitle: 'Cooperation over time',
  },
  rules: {
    title: 'Custom strategies',
    intro: 'Build a strategy from ordered rules — the first matching rule wins.',
    add: 'New strategy',
    addRule: 'Add rule',
    removeRule: 'Remove rule',
    remove: 'Delete strategy',
    namePlaceholder: 'Strategy name',
    ifLabel: 'If',
    thenLabel: 'then',
    otherwise: 'Otherwise',
    empty: 'No custom strategies yet.',
    ruleOrderHint: 'Rules are checked top to bottom.',
    moveUp: 'Move up',
    moveDown: 'Move down',
    conditions: {
      always: 'always',
      firstRound: 'it is the first round',
      opponentLastMove: 'opponent’s last move was {move}',
      myLastMove: 'my last move was {move}',
      opponentDefectedEver: 'opponent has ever defected',
      opponentDefectedInLast: 'opponent defected in the last {n} rounds',
      opponentDefectedAllLast: 'opponent defected in all of the last {n} rounds',
      opponentDefectRateAtLeast: 'opponent’s defection rate is at least {rate}',
      roundAtLeast: 'the round number is at least {round}',
      randomChance: 'with probability {probability}',
    },
    actions: {
      cooperate: 'cooperate',
      defect: 'defect',
      copyOpponentLast: 'copy opponent’s last move',
      repeatMyLast: 'repeat my last move',
      oppositeOfMyLast: 'do the opposite of my last move',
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
  share: {
    action: 'Share',
    hint: 'Copies a link that reproduces this exact experiment.',
    copied: 'Link copied',
    failed: 'Copy failed — the link is in the address bar',
  },
  common: {
    theme: 'Theme',
    language: 'Language',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
    skipToContent: 'Skip to content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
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
