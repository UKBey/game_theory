import { p } from '../core/payoff'
import type { NormalFormGame } from '../core/types'

/**
 * Klasik 2x2 oyunlar.
 *
 * `nameKey` ve hamle etiketleri çeviri anahtarıdır; görünen metin i18n
 * sözlüğünden çözülür (bkz. `src/i18n`).
 */

/** Mahkumun İkilemi — tek Nash dengesi (İhanet, İhanet), Pareto-optimal değil. */
export const prisonersDilemma: NormalFormGame = {
  id: 'prisoners-dilemma',
  nameKey: 'games.prisonersDilemma',
  descriptionKey: 'gameDescriptions.prisonersDilemma',
  rowMoves: ['moves.cooperate', 'moves.defect'],
  colMoves: ['moves.cooperate', 'moves.defect'],
  matrix: [
    [p(3, 3), p(0, 5)],
    [p(5, 0), p(1, 1)],
  ],
}

/** Tavuk Oyunu — iki saf Nash dengesi, karşılıklı inat en kötü sonuç. */
export const chicken: NormalFormGame = {
  id: 'chicken',
  nameKey: 'games.chicken',
  descriptionKey: 'gameDescriptions.chicken',
  rowMoves: ['moves.swerve', 'moves.straight'],
  colMoves: ['moves.swerve', 'moves.straight'],
  matrix: [
    [p(0, 0), p(-1, 1)],
    [p(1, -1), p(-10, -10)],
  ],
}

/** Geyik Avı — iki saf Nash dengesi; işbirliği hem verimli hem riskli. */
export const stagHunt: NormalFormGame = {
  id: 'stag-hunt',
  nameKey: 'games.stagHunt',
  descriptionKey: 'gameDescriptions.stagHunt',
  rowMoves: ['moves.stag', 'moves.hare'],
  colMoves: ['moves.stag', 'moves.hare'],
  matrix: [
    [p(4, 4), p(0, 3)],
    [p(3, 0), p(3, 3)],
  ],
}

/** Cinsiyet Savaşı — koordinasyon oyunu, iki dengede de taraflar farklı şey ister. */
export const battleOfTheSexes: NormalFormGame = {
  id: 'battle-of-the-sexes',
  nameKey: 'games.battleOfTheSexes',
  descriptionKey: 'gameDescriptions.battleOfTheSexes',
  rowMoves: ['moves.opera', 'moves.football'],
  colMoves: ['moves.opera', 'moves.football'],
  matrix: [
    [p(2, 1), p(0, 0)],
    [p(0, 0), p(1, 2)],
  ],
}

/** Eşleşen Kuruşlar — saf Nash dengesi yok, yalnızca karma denge (1/2, 1/2). */
export const matchingPennies: NormalFormGame = {
  id: 'matching-pennies',
  nameKey: 'games.matchingPennies',
  descriptionKey: 'gameDescriptions.matchingPennies',
  rowMoves: ['moves.heads', 'moves.tails'],
  colMoves: ['moves.heads', 'moves.tails'],
  matrix: [
    [p(1, -1), p(-1, 1)],
    [p(-1, 1), p(1, -1)],
  ],
}

export const classicGames: readonly NormalFormGame[] = [
  prisonersDilemma,
  stagHunt,
  chicken,
  battleOfTheSexes,
  matchingPennies,
]

export function findGame(id: string): NormalFormGame | undefined {
  return classicGames.find((game) => game.id === id)
}
