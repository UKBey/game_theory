import { dimensions } from '../core/payoff'
import type { NormalFormGame, PlayerId } from '../core/types'
import { approxGreater, EPSILON } from './bestResponse'

export type DominanceKind = 'strict' | 'weak'

export interface DominanceRelation {
  /** Üstün gelen hamlenin indeksi. */
  readonly dominant: number
  /** Alt kalan hamlenin indeksi. */
  readonly dominated: number
  readonly kind: DominanceKind
}

export interface PlayerDominance {
  /** Diğer tüm hamlelere kesin üstün gelen hamle (varsa). */
  readonly strictlyDominant: number | null
  /** Diğer tüm hamlelere en az zayıf üstün gelen hamle (varsa). */
  readonly weaklyDominant: number | null
  /** Başka bir hamle tarafından alt edilen hamlelerin indeksleri. */
  readonly dominated: readonly number[]
  /** Tespit edilen ikili ilişkiler — UI'da "A, B'yi eziyor" diye gösterilir. */
  readonly relations: readonly DominanceRelation[]
}

/** Bir oyuncunun `move` hamlesini oynadığında rakibin her hamlesine karşı aldığı ödemeler. */
function payoffRow(game: NormalFormGame, player: PlayerId, move: number): number[] {
  const { rows, cols } = dimensions(game)
  if (player === 0) {
    return Array.from({ length: cols }, (_, j) => game.matrix[move]![j]!.row)
  }
  return Array.from({ length: rows }, (_, i) => game.matrix[i]![move]!.col)
}

/**
 * `a` hamlesi `b` hamlesini alt ediyor mu?
 *
 * - **Kesin (strict):** rakip ne yaparsa yapsın `a` her zaman daha iyi.
 * - **Zayıf (weak):** `a` hiçbir durumda daha kötü değil ve en az bir durumda daha iyi.
 *
 * Ayrım önemli: kesin baskın strateji her zaman oynanır, zayıf baskın olan
 * ise bazı durumlarda kayıtsızlık bırakır.
 */
function compareMoves(a: number[], b: number[]): DominanceKind | null {
  let strictlyBetterSomewhere = false

  for (let k = 0; k < a.length; k++) {
    if (a[k]! < b[k]! - EPSILON) return null // bir yerde daha kötüyse alt edemez
    if (approxGreater(a[k]!, b[k]!)) strictlyBetterSomewhere = true
  }

  if (!strictlyBetterSomewhere) return null // her yerde eşit — ilişki yok
  return a.every((value, k) => approxGreater(value, b[k]!)) ? 'strict' : 'weak'
}

export function analyzeDominance(game: NormalFormGame, player: PlayerId): PlayerDominance {
  const { rows, cols } = dimensions(game)
  const moveCount = player === 0 ? rows : cols
  const payoffs = Array.from({ length: moveCount }, (_, move) => payoffRow(game, player, move))

  const relations: DominanceRelation[] = []
  const dominated = new Set<number>()

  for (let a = 0; a < moveCount; a++) {
    for (let b = 0; b < moveCount; b++) {
      if (a === b) continue
      const kind = compareMoves(payoffs[a]!, payoffs[b]!)
      if (kind) {
        relations.push({ dominant: a, dominated: b, kind })
        dominated.add(b)
      }
    }
  }

  const dominatesAll = (move: number, kinds: DominanceKind[]) =>
    relations.filter((r) => r.dominant === move && kinds.includes(r.kind)).length === moveCount - 1

  const strictlyDominant =
    moveCount > 1
      ? (Array.from({ length: moveCount }, (_, m) => m).find((m) => dominatesAll(m, ['strict'])) ??
        null)
      : null

  const weaklyDominant =
    moveCount > 1
      ? (Array.from({ length: moveCount }, (_, m) => m).find((m) =>
          dominatesAll(m, ['strict', 'weak']),
        ) ?? null)
      : null

  return {
    strictlyDominant,
    weaklyDominant,
    dominated: [...dominated].sort((x, y) => x - y),
    relations,
  }
}
