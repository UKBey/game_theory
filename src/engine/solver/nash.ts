import { dimensions } from '../core/payoff'
import type { NormalFormGame } from '../core/types'
import { bestResponseMap } from './bestResponse'

/** Saf strateji Nash dengesi: her iki oyuncunun da tek bir hamlede karar kıldığı hücre. */
export interface PureEquilibrium {
  readonly rowMove: number
  readonly colMove: number
  readonly rowPayoff: number
  readonly colPayoff: number
}

/**
 * Saf strateji Nash dengelerini bulur.
 *
 * Tanım gereği bir hücre, her iki oyuncu için de aynı anda en iyi tepkiyse
 * dengedir: kimse tek başına hamlesini değiştirerek kazancını artıramaz.
 * Bu yüzden en iyi tepki haritasının kesişimini alıyoruz.
 */
export function findPureEquilibria(game: NormalFormGame): PureEquilibrium[] {
  const { rows, cols } = dimensions(game)
  const responses = bestResponseMap(game)
  const equilibria: PureEquilibrium[] = []

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (responses.row[i]![j] && responses.col[i]![j]) {
        const cell = game.matrix[i]![j]!
        equilibria.push({ rowMove: i, colMove: j, rowPayoff: cell.row, colPayoff: cell.col })
      }
    }
  }

  return equilibria
}
