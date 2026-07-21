import { dimensions } from '../core/payoff'
import type { NormalFormGame } from '../core/types'
import { EPSILON } from './bestResponse'

export interface MixedEquilibrium {
  /** Satır oyuncusunun ilk hamlesini oynama olasılığı. */
  readonly rowProbability: number
  /** Sütun oyuncusunun ilk hamlesini oynama olasılığı. */
  readonly colProbability: number
  /** Bu karma dengede beklenen ödemeler. */
  readonly rowPayoff: number
  readonly colPayoff: number
}

/** Karma denge bulunamadığında nedenini taşır (UI kullanıcıya açıklasın diye). */
export type MixedResult =
  | { readonly kind: 'found'; readonly equilibrium: MixedEquilibrium }
  | { readonly kind: 'none'; readonly reason: 'notTwoByTwo' | 'degenerate' | 'outsideRange' }

/**
 * 2x2 oyunlar için içsel (tam karma) Nash dengesi.
 *
 * Fikir kayıtsızlık (indifference) ilkesidir: bir oyuncunun iki hamlesini de
 * pozitif olasılıkla oynaması ancak ikisinin beklenen getirisi eşitse mantıklıdır.
 * Dolayısıyla her oyuncunun karışımı, *rakibi* kayıtsız bırakacak şekilde çözülür.
 *
 * Not: yalnızca 2x2 destekleniyor. Daha büyük matrisler için destek numaralandırma
 * (support enumeration) gerekir — ileriki bir fazın işi.
 */
export function findMixedEquilibrium(game: NormalFormGame): MixedResult {
  const { rows, cols } = dimensions(game)
  if (rows !== 2 || cols !== 2) return { kind: 'none', reason: 'notTwoByTwo' }

  const r = (i: number, j: number) => game.matrix[i]![j]!.row
  const c = (i: number, j: number) => game.matrix[i]![j]!.col

  // Satır oyuncusunu kayıtsız bırakan sütun karışımı q.
  const qDenominator = r(0, 0) - r(0, 1) - r(1, 0) + r(1, 1)
  // Sütun oyuncusunu kayıtsız bırakan satır karışımı p.
  const pDenominator = c(0, 0) - c(0, 1) - c(1, 0) + c(1, 1)

  // Payda sıfırsa kayıtsızlık denklemi çözülemez: oyuncu rakibin karışımından
  // bağımsız olarak kayıtsız ya da her zaman bir hamleyi tercih ediyordur.
  if (Math.abs(qDenominator) < EPSILON || Math.abs(pDenominator) < EPSILON) {
    return { kind: 'none', reason: 'degenerate' }
  }

  const q = (r(1, 1) - r(0, 1)) / qDenominator
  const p = (c(1, 1) - c(1, 0)) / pDenominator

  // Olasılıklar (0, 1) aralığının dışındaysa gerçek bir karma denge yoktur;
  // oyunun dengesi saf stratejidedir (ör. Mahkumun İkilemi).
  if (!isInteriorProbability(p) || !isInteriorProbability(q)) {
    return { kind: 'none', reason: 'outsideRange' }
  }

  const expected = (payoff: (i: number, j: number) => number) =>
    p * (q * payoff(0, 0) + (1 - q) * payoff(0, 1)) +
    (1 - p) * (q * payoff(1, 0) + (1 - q) * payoff(1, 1))

  return {
    kind: 'found',
    equilibrium: {
      rowProbability: p,
      colProbability: q,
      rowPayoff: expected(r),
      colPayoff: expected(c),
    },
  }
}

function isInteriorProbability(value: number): boolean {
  return Number.isFinite(value) && value > EPSILON && value < 1 - EPSILON
}
