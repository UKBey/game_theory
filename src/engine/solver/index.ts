import type { NormalFormGame } from '../core/types'
import { bestResponseMap, type BestResponseMap } from './bestResponse'
import { analyzeDominance, type PlayerDominance } from './dominance'
import { findMixedEquilibrium, type MixedResult } from './mixed'
import { findPureEquilibria, type PureEquilibrium } from './nash'
import { findParetoOptimal, type Outcome } from './pareto'

export * from './bestResponse'
export * from './dominance'
export * from './mixed'
export * from './nash'
export * from './pareto'

/** Bir oyunun tam analizi — UI tek çağrıyla her şeyi alır. */
export interface GameAnalysis {
  readonly bestResponses: BestResponseMap
  readonly pureEquilibria: readonly PureEquilibrium[]
  readonly mixed: MixedResult
  readonly paretoOptimal: readonly Outcome[]
  readonly dominance: {
    readonly row: PlayerDominance
    readonly col: PlayerDominance
  }
}

/**
 * Oyunu bir kerede çözer.
 *
 * Hesaplama ucuz (2x2 için mikrosaniyeler) olduğu için önbellekleme yok;
 * kullanıcı bir hücreyi değiştirdiğinde analiz baştan koşar ve anında güncellenir.
 */
export function analyzeGame(game: NormalFormGame): GameAnalysis {
  return {
    bestResponses: bestResponseMap(game),
    pureEquilibria: findPureEquilibria(game),
    mixed: findMixedEquilibrium(game),
    paretoOptimal: findParetoOptimal(game),
    dominance: {
      row: analyzeDominance(game, 0),
      col: analyzeDominance(game, 1),
    },
  }
}
