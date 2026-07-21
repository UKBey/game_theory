import { COOPERATE, DEFECT, type BinaryMove, type RoundResult, type Rng, type Strategy } from '../core/types'
import type { NormalFormGame } from '../core/types'
import { prisonersDilemma } from '../games/classic'

export interface MatchOptions {
  readonly rounds: number
  /** Hamlenin yanlışlıkla tersine dönme olasılığı (0–1). */
  readonly noise: number
  /** Maçta kullanılacak ödeme matrisi; varsayılan Mahkumun İkilemi. */
  readonly game?: NormalFormGame
}

export interface MatchResult {
  readonly scoreA: number
  readonly scoreB: number
  /** A'nın işbirliği yaptığı tur oranı (0–1). */
  readonly cooperationA: number
  readonly cooperationB: number
  readonly rounds: number
}

/**
 * İki stratejiyi belirtilen tur sayısı boyunca karşılaştırır.
 *
 * Her oyuncu yalnızca *kendi bakış açısından* geçmişi görür (`self`/`opponent`),
 * bu yüzden iki ayrı geçmiş tutuyoruz. Böylece stratejiler simetrik yazılabilir
 * ve hangi tarafta oynadıklarını bilmeleri gerekmez.
 */
export function playMatch(
  a: Strategy,
  b: Strategy,
  options: MatchOptions,
  rng: Rng,
): MatchResult {
  const game = options.game ?? prisonersDilemma
  const historyA: RoundResult[] = []
  const historyB: RoundResult[] = []

  let scoreA = 0
  let scoreB = 0
  let cooperateA = 0
  let cooperateB = 0

  for (let round = 0; round < options.rounds; round++) {
    const intendedA = a.decide({ rounds: historyA }, rng)
    const intendedB = b.decide({ rounds: historyB }, rng)

    // Gürültü niyetten *sonra* uygulanır: strateji ne oynamak istediğini bilir,
    // ama ortam hamleyi bozabilir. Rakip yalnızca gerçekleşen hamleyi görür.
    const actualA = applyNoise(intendedA, options.noise, rng)
    const actualB = applyNoise(intendedB, options.noise, rng)

    const cell = game.matrix[actualA]![actualB]!
    scoreA += cell.row
    scoreB += cell.col
    if (actualA === COOPERATE) cooperateA++
    if (actualB === COOPERATE) cooperateB++

    historyA.push({ self: actualA, opponent: actualB })
    historyB.push({ self: actualB, opponent: actualA })
  }

  const rounds = options.rounds
  return {
    scoreA,
    scoreB,
    cooperationA: rounds > 0 ? cooperateA / rounds : 0,
    cooperationB: rounds > 0 ? cooperateB / rounds : 0,
    rounds,
  }
}

function applyNoise(move: BinaryMove, noise: number, rng: Rng): BinaryMove {
  if (noise <= 0) return move
  return rng() < noise ? (move === COOPERATE ? DEFECT : COOPERATE) : move
}
