import { createRng } from '../core/rng'
import type { Strategy } from '../core/types'
import { playMatch } from '../tournament/match'

export interface EcologyOptions {
  readonly rounds: number
  readonly noise: number
  readonly seed: number
}

/**
 * Yinelenen oyun stratejilerinden simetrik ödeme matrisi üretir.
 *
 * `matrix[i][j]`, i. stratejinin j. stratejiye karşı **tur başına** ortalama
 * puanıdır. Bu matris replikatör dinamiğine verildiğinde Axelrod'un "ekolojik
 * turnuva"sı çıkar: tek seferlik bir sıralama yerine, kazananların çoğaldığı ve
 * popülasyon bileşimi değiştikçe kimin kazandığının da değiştiği bir süreç.
 *
 * Buradaki incelik şu: bir strateji, karşılaştığı popülasyon değiştikçe
 * yükselip düşebilir. Sömürücüler önce parlar, sömürecek saf işbirlikçi
 * kalmayınca söner.
 */
export function buildEcologyMatrix(
  strategies: readonly Strategy[],
  options: EcologyOptions,
): number[][] {
  const n = strategies.length
  const matrix = Array.from({ length: n }, () => Array<number>(n).fill(0))

  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      // Tohum çiftten türetilir: matris, hesaplanma sırasından bağımsız olur.
      const rng = createRng(options.seed + i * 7919 + j * 104729)
      const result = playMatch(strategies[i]!, strategies[j]!, options, rng)

      matrix[i]![j] = result.scoreA / result.rounds
      // Simetrik oyun: j'nin i'ye karşı getirisi aynı maçın diğer tarafıdır.
      if (i !== j) matrix[j]![i] = result.scoreB / result.rounds
    }
  }

  return matrix
}
