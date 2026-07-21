import { createRng } from '../core/rng'
import type { NormalFormGame, Strategy } from '../core/types'
import { playMatch } from './match'

export interface TournamentOptions {
  readonly rounds: number
  /** Her eşleşmenin kaç kez tekrarlanacağı — gürültülü turnuvalarda ortalamayı sağlamlaştırır. */
  readonly repetitions: number
  readonly noise: number
  readonly seed: number
  /** Bir stratejinin kendi kopyasıyla oynaması (Axelrod turnuvasında oynardı). */
  readonly includeSelfPlay: boolean
  readonly game?: NormalFormGame
}

export interface StrategyResult {
  readonly strategyId: string
  /** Tur başına ortalama puan — farklı tur sayıları arasında karşılaştırılabilir tek ölçü. */
  readonly averageScore: number
  readonly totalScore: number
  readonly cooperationRate: number
  readonly wins: number
  readonly draws: number
  readonly losses: number
}

export interface TournamentResult {
  readonly ranking: readonly StrategyResult[]
  /** `headToHead[i][j]` — i. stratejinin j.'ye karşı tur başına ortalama puanı. */
  readonly headToHead: readonly (readonly number[])[]
  readonly strategyIds: readonly string[]
  readonly totalMatches: number
}

export type ProgressCallback = (completed: number, total: number) => void

/**
 * Round-robin turnuva: her strateji diğer her stratejiyle oynar.
 *
 * Tekrar üretilebilirlik için her eşleşme kendi tohumundan türetilmiş bir RNG
 * kullanır. Böylece sonuç, eşleşmelerin hangi sırada işlendiğinden bağımsızdır —
 * ileride paralelleştirilse bile aynı sayılar çıkar.
 */
export function runTournament(
  strategies: readonly Strategy[],
  options: TournamentOptions,
  onProgress?: ProgressCallback,
): TournamentResult {
  const n = strategies.length
  const totals = strategies.map(() => ({ score: 0, roundsPlayed: 0, cooperated: 0, wins: 0, draws: 0, losses: 0 }))
  const headToHead = Array.from({ length: n }, () => Array<number>(n).fill(0))
  const pairCounts = Array.from({ length: n }, () => Array<number>(n).fill(0))

  const pairs: Array<[number, number]> = []
  for (let i = 0; i < n; i++) {
    for (let j = options.includeSelfPlay ? i : i + 1; j < n; j++) {
      pairs.push([i, j])
    }
  }

  const total = pairs.length * options.repetitions
  let completed = 0

  pairs.forEach(([i, j], pairIndex) => {
    for (let rep = 0; rep < options.repetitions; rep++) {
      // Tohum eşleşme ve tekrar indeksinden türetilir: sıra bağımsız, deterministik.
      const rng = createRng(options.seed + pairIndex * 7919 + rep * 104729)
      const result = playMatch(strategies[i]!, strategies[j]!, options, rng)

      totals[i]!.score += result.scoreA
      totals[i]!.roundsPlayed += result.rounds
      totals[i]!.cooperated += result.cooperationA * result.rounds
      headToHead[i]![j]! += result.scoreA / result.rounds
      pairCounts[i]![j]!++

      // Kendisiyle oynayan strateji iki kez saymamalı.
      if (i !== j) {
        totals[j]!.score += result.scoreB
        totals[j]!.roundsPlayed += result.rounds
        totals[j]!.cooperated += result.cooperationB * result.rounds
        headToHead[j]![i]! += result.scoreB / result.rounds
        pairCounts[j]![i]!++

        if (result.scoreA > result.scoreB) {
          totals[i]!.wins++
          totals[j]!.losses++
        } else if (result.scoreA < result.scoreB) {
          totals[j]!.wins++
          totals[i]!.losses++
        } else {
          totals[i]!.draws++
          totals[j]!.draws++
        }
      }

      completed++
      onProgress?.(completed, total)
    }
  })

  // Tekrarların ortalamasını al.
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (pairCounts[i]![j]! > 0) headToHead[i]![j]! /= pairCounts[i]![j]!
    }
  }

  const ranking: StrategyResult[] = strategies
    .map((strategy, i) => {
      const t = totals[i]!
      return {
        strategyId: strategy.id,
        totalScore: t.score,
        averageScore: t.roundsPlayed > 0 ? t.score / t.roundsPlayed : 0,
        cooperationRate: t.roundsPlayed > 0 ? t.cooperated / t.roundsPlayed : 0,
        wins: t.wins,
        draws: t.draws,
        losses: t.losses,
      }
    })
    .sort((a, b) => b.averageScore - a.averageScore)

  return {
    ranking,
    headToHead,
    strategyIds: strategies.map((s) => s.id),
    totalMatches: total,
  }
}
