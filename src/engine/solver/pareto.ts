import { dimensions } from '../core/payoff'
import type { NormalFormGame } from '../core/types'
import { approxGreater, EPSILON } from './bestResponse'

export interface Outcome {
  readonly rowMove: number
  readonly colMove: number
  readonly rowPayoff: number
  readonly colPayoff: number
}

/**
 * Pareto optimal sonuçları bulur.
 *
 * Bir sonuç, başka bir sonuç tarafından "domine" ediliyorsa optimal değildir:
 * o diğer sonuçta kimse daha kötü durumda değil ve en az biri daha iyi.
 *
 * Mahkumun İkilemi'nin öğretici gücü buradan gelir — tek Nash dengesi olan
 * (İhanet, İhanet) Pareto optimal *değildir*; herkes işbirliği yapsa daha iyi
 * olurdu ama kimsenin tek başına oraya geçmeye teşviki yoktur.
 */
export function findParetoOptimal(game: NormalFormGame): Outcome[] {
  const { rows, cols } = dimensions(game)
  const outcomes: Outcome[] = []

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const cell = game.matrix[i]![j]!
      outcomes.push({ rowMove: i, colMove: j, rowPayoff: cell.row, colPayoff: cell.col })
    }
  }

  return outcomes.filter((candidate) => !outcomes.some((other) => dominates(other, candidate)))
}

/** `a`, `b`'yi Pareto anlamında domine ediyor mu? */
function dominates(a: Outcome, b: Outcome): boolean {
  const noWorse = a.rowPayoff >= b.rowPayoff - EPSILON && a.colPayoff >= b.colPayoff - EPSILON
  const strictlyBetter =
    approxGreater(a.rowPayoff, b.rowPayoff) || approxGreater(a.colPayoff, b.colPayoff)
  return noWorse && strictlyBetter
}
