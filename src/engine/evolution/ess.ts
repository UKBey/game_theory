import { EPSILON } from '../solver/bestResponse'

/**
 * Evrimsel Kararlı Strateji (ESS) analizi.
 *
 * Bir strateji ESS ise, o stratejiyi oynayan bir popülasyona küçük bir mutant
 * azınlık sızdığında mutant yayılamaz. Maynard Smith'in iki koşulu:
 *
 *   1. A(s, s) > A(m, s)  — mutanta karşı kendini daha iyi savunur, ya da
 *   2. A(s, s) = A(m, s) ve A(s, m) > A(m, m) — beraberse mutantı mutanta karşı yener.
 *
 * İkinci koşul ince ama gerekli: yalnızca birinciye bakmak, nötr mutantların
 * sürüklenerek yerleşebildiği durumları ESS sanmamıza yol açardı.
 */

export interface InteriorEquilibrium {
  /** İlk stratejinin dengedeki payı. */
  readonly share: number
  /**
   * Kararlı mı?
   *
   * Kararlı içsel denge = **karma ESS** (ör. Şahin-Güvercin: iki tür bir arada).
   * Kararsız denge = eşik (ör. Geyik Avı: hangi tarafa düşersen o kazanır).
   */
  readonly stable: boolean
}

export interface EssAnalysis {
  /** Saf ESS olan stratejilerin indeksleri. */
  readonly pureEss: readonly number[]
  /** İçsel denge — yalnızca iki stratejili oyunlar için hesaplanır. */
  readonly interior: InteriorEquilibrium | null
}

export function analyzeEss(payoff: readonly (readonly number[])[]): EssAnalysis {
  return {
    pureEss: findPureEss(payoff),
    interior: payoff.length === 2 ? findInteriorEquilibrium(payoff) : null,
  }
}

function findPureEss(payoff: readonly (readonly number[])[]): number[] {
  const n = payoff.length
  const result: number[] = []

  for (let s = 0; s < n; s++) {
    let isEss = true

    for (let m = 0; m < n; m++) {
      if (m === s) continue
      const selfVsSelf = payoff[s]![s]!
      const mutantVsSelf = payoff[m]![s]!

      if (selfVsSelf - mutantVsSelf > EPSILON) continue // 1. koşul sağlandı
      if (Math.abs(selfVsSelf - mutantVsSelf) < EPSILON) {
        if (payoff[s]![m]! - payoff[m]![m]! > EPSILON) continue // 2. koşul sağlandı
      }
      isEss = false
      break
    }

    if (isEss) result.push(s)
  }

  return result
}

/**
 * İki stratejili simetrik oyunda içsel denge.
 *
 * `x` ilk stratejinin payı olsun. İki stratejinin getirisi eşitlendiğinde denge
 * kurulur; çözüm `x* = b / (b − a)` olur (a = A₀₀−A₁₀, b = A₀₁−A₁₁).
 *
 * Kararlılık işaretlerden okunur: denge, pay arttıkça ilk stratejinin görece
 * getirisi *azalıyorsa* kararlıdır (negatif geri besleme).
 */
function findInteriorEquilibrium(
  payoff: readonly (readonly number[])[],
): InteriorEquilibrium | null {
  const a = payoff[0]![0]! - payoff[1]![0]!
  const b = payoff[0]![1]! - payoff[1]![1]!
  const denominator = b - a

  if (Math.abs(denominator) < EPSILON) return null

  const share = b / denominator
  if (share <= EPSILON || share >= 1 - EPSILON) return null

  // a < 0 ve b > 0: ilk strateji nadirken avantajlı, yaygınken dezavantajlı
  // → popülasyon dengeye geri çekilir.
  return { share, stable: a < 0 && b > 0 }
}
