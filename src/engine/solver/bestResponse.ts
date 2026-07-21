import { dimensions } from '../core/payoff'
import type { NormalFormGame, PlayerId } from '../core/types'

/**
 * Kayan nokta karşılaştırmalarında kullanılan tolerans.
 *
 * Kullanıcı 0.1 + 0.2 gibi değerler girebildiği için tam eşitlik aramak
 * "eşit olması gereken" ödemeleri farklı gösterirdi.
 */
export const EPSILON = 1e-9

export function approxEqual(a: number, b: number): boolean {
  return Math.abs(a - b) < EPSILON
}

export function approxGreater(a: number, b: number): boolean {
  return a - b > EPSILON
}

/**
 * Satır oyuncusunun, sütun oyuncusu `colMove` oynadığındaki en iyi tepkileri.
 * Beraberlik olabileceği için indeks listesi döner.
 */
export function rowBestResponses(game: NormalFormGame, colMove: number): number[] {
  const { rows } = dimensions(game)
  let best = -Infinity
  const responses: number[] = []

  for (let i = 0; i < rows; i++) {
    const value = game.matrix[i]![colMove]!.row
    if (approxGreater(value, best)) {
      best = value
      responses.length = 0
      responses.push(i)
    } else if (approxEqual(value, best)) {
      responses.push(i)
    }
  }
  return responses
}

/** Sütun oyuncusunun, satır oyuncusu `rowMove` oynadığındaki en iyi tepkileri. */
export function colBestResponses(game: NormalFormGame, rowMove: number): number[] {
  const { cols } = dimensions(game)
  let best = -Infinity
  const responses: number[] = []

  for (let j = 0; j < cols; j++) {
    const value = game.matrix[rowMove]![j]!.col
    if (approxGreater(value, best)) {
      best = value
      responses.length = 0
      responses.push(j)
    } else if (approxEqual(value, best)) {
      responses.push(j)
    }
  }
  return responses
}

/**
 * Her hücre için "bu hücre ilgili oyuncunun en iyi tepkisi mi?" bilgisi.
 * UI matriste en iyi tepkileri işaretlemek için bunu kullanır — Nash dengesinin
 * neden denge olduğunu görsel olarak anlatmanın en doğrudan yolu.
 */
export interface BestResponseMap {
  /** `row[i][j]` — satır oyuncusu için (i, j) en iyi tepki mi? */
  readonly row: readonly (readonly boolean[])[]
  /** `col[i][j]` — sütun oyuncusu için (i, j) en iyi tepki mi? */
  readonly col: readonly (readonly boolean[])[]
}

export function bestResponseMap(game: NormalFormGame): BestResponseMap {
  const { rows, cols } = dimensions(game)
  const row = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false))
  const col = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false))

  for (let j = 0; j < cols; j++) {
    for (const i of rowBestResponses(game, j)) row[i]![j] = true
  }
  for (let i = 0; i < rows; i++) {
    for (const j of colBestResponses(game, i)) col[i]![j] = true
  }

  return { row, col }
}

export function bestResponsesFor(
  game: NormalFormGame,
  player: PlayerId,
  opponentMove: number,
): number[] {
  return player === 0 ? rowBestResponses(game, opponentMove) : colBestResponses(game, opponentMove)
}
