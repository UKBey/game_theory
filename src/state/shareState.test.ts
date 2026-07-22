import { describe, expect, it } from 'vitest'
import { p } from '@/engine/core/payoff'
import { prisonersDilemma } from '@/engine/games/classic'
import { decodeState, encodeState } from '@/lib/urlState'
import {
  parseEvolutionShare,
  parseMatrixShare,
  parseSpatialShare,
  parseTournamentShare,
  type EvolutionShare,
  type SpatialShare,
  type TournamentShare,
} from './shareState'

const tournamentDefaults: TournamentShare = {
  selectedIds: ['titForTat'],
  customStrategies: [],
  rounds: 200,
  repetitions: 5,
  noise: 0,
  seed: 42,
  includeSelfPlay: true,
}

const spatialDefaults: SpatialShare = {
  size: 100,
  neighborhood: 'moore',
  updateRule: 'imitateBest',
  temptation: 1.6,
  initialPattern: 'singleDefector',
  cooperatorRatio: 0.9,
  seed: 42,
}

const evolutionDefaults: EvolutionShare = {
  source: 'game',
  gameId: 'hawk-dove',
  strategyIds: ['titForTat'],
  shares: [0.5, 0.5],
  duration: 60,
  rounds: 200,
  noise: 0,
}

describe('matris paylaşımı', () => {
  it('gidiş-dönüş: kodlanıp çözülen matris aynı kalır', () => {
    const restored = parseMatrixShare(decodeState(encodeState(prisonersDilemma)))
    expect(restored?.matrix).toEqual(prisonersDilemma.matrix)
    expect(restored?.rowMoves).toEqual(prisonersDilemma.rowMoves)
  })

  it('özel matrisi korur', () => {
    const custom = {
      id: 'custom',
      nameKey: 'matrix.custom',
      rowMoves: ['A', 'B'],
      colMoves: ['X', 'Y'],
      matrix: [
        [p(1, 2), p(3, 4)],
        [p(5, 6), p(7, 8)],
      ],
    }
    expect(parseMatrixShare(decodeState(encodeState(custom)))).toEqual(custom)
  })

  it('etiket sayısı matrisle uyuşmazsa reddeder', () => {
    expect(
      parseMatrixShare({
        rowMoves: ['A'],
        colMoves: ['X', 'Y'],
        matrix: [
          [p(1, 1), p(2, 2)],
          [p(3, 3), p(4, 4)],
        ],
      }),
    ).toBeNull()
  })

  it('düzensiz (satırları farklı uzunlukta) matrisi reddeder', () => {
    expect(
      parseMatrixShare({
        rowMoves: ['A', 'B'],
        colMoves: ['X', 'Y'],
        matrix: [[p(1, 1), p(2, 2)], [p(3, 3)]],
      }),
    ).toBeNull()
  })

  it('sayı olmayan ödemeyi reddeder', () => {
    expect(
      parseMatrixShare({
        rowMoves: ['A', 'B'],
        colMoves: ['X', 'Y'],
        matrix: [
          [{ row: 'x', col: 1 }, p(2, 2)],
          [p(3, 3), p(4, 4)],
        ],
      }),
    ).toBeNull()
  })

  it('çöp girdide çökmez', () => {
    expect(parseMatrixShare(null)).toBeNull()
    expect(parseMatrixShare('merhaba')).toBeNull()
    expect(parseMatrixShare([1, 2, 3])).toBeNull()
    expect(parseMatrixShare({})).toBeNull()
  })
})

describe('turnuva paylaşımı', () => {
  it('gidiş-dönüş çalışır', () => {
    const state: TournamentShare = {
      ...tournamentDefaults,
      selectedIds: ['titForTat', 'grudger'],
      rounds: 500,
      noise: 0.1,
    }
    expect(parseTournamentShare(decodeState(encodeState(state)), tournamentDefaults)).toEqual(state)
  })

  it('bilinmeyen strateji kimliklerini atar', () => {
    const parsed = parseTournamentShare(
      { selectedIds: ['titForTat', 'uydurma-strateji'] },
      tournamentDefaults,
    )
    expect(parsed?.selectedIds).toEqual(['titForTat'])
  })

  it('aralık dışı sayıları varsayılana düşürür', () => {
    const parsed = parseTournamentShare(
      { rounds: 999999, noise: 5, seed: -1, repetitions: 0 },
      tournamentDefaults,
    )
    expect(parsed?.rounds).toBe(tournamentDefaults.rounds)
    expect(parsed?.noise).toBe(tournamentDefaults.noise)
    expect(parsed?.seed).toBe(tournamentDefaults.seed)
    expect(parsed?.repetitions).toBe(tournamentDefaults.repetitions)
  })

  it('bozuk kuralları eleyip sağlamları korur', () => {
    const parsed = parseTournamentShare(
      {
        customStrategies: [
          {
            id: 'c1',
            name: 'Test',
            fallback: 0,
            rules: [
              { id: 'r1', condition: { type: 'always' }, action: 'defect' },
              { id: 'r2', condition: 'bozuk', action: 'defect' },
              { id: 'r3', action: 'defect' },
            ],
          },
        ],
      },
      tournamentDefaults,
    )
    expect(parsed?.customStrategies[0]!.rules).toHaveLength(1)
    expect(parsed?.customStrategies[0]!.rules[0]!.action).toBe('defect')
  })
})

describe('uzamsal paylaşımı', () => {
  it('gidiş-dönüş çalışır', () => {
    const state: SpatialShare = { ...spatialDefaults, size: 50, temptation: 1.2 }
    expect(parseSpatialShare(decodeState(encodeState(state)), spatialDefaults)).toEqual(state)
  })

  it('tanınmayan seçenekleri varsayılana düşürür', () => {
    const parsed = parseSpatialShare(
      { neighborhood: 'hexagonal', updateRule: 'sihirli', initialPattern: 42 },
      spatialDefaults,
    )
    expect(parsed?.neighborhood).toBe('moore')
    expect(parsed?.updateRule).toBe('imitateBest')
    expect(parsed?.initialPattern).toBe('singleDefector')
  })

  it('ızgara boyutunu sınırlar içinde tutar', () => {
    // Sınırsız kabul edilseydi 100.000×100.000 bir link tarayıcıyı kilitlerdi.
    expect(parseSpatialShare({ size: 100000 }, spatialDefaults)?.size).toBe(spatialDefaults.size)
    expect(parseSpatialShare({ size: 1 }, spatialDefaults)?.size).toBe(spatialDefaults.size)
    expect(parseSpatialShare({ size: 60 }, spatialDefaults)?.size).toBe(60)
  })
})

describe('evrim paylaşımı', () => {
  it('gidiş-dönüş çalışır', () => {
    const state: EvolutionShare = {
      ...evolutionDefaults,
      source: 'ecology',
      strategyIds: ['titForTat', 'alwaysDefect'],
      shares: [0.3, 0.7],
    }
    expect(parseEvolutionShare(decodeState(encodeState(state)), evolutionDefaults)).toEqual(state)
  })

  it('bilinmeyen oyunu varsayılana düşürür', () => {
    expect(parseEvolutionShare({ gameId: 'yok-boyle' }, evolutionDefaults)?.gameId).toBe(
      evolutionDefaults.gameId,
    )
  })

  it('tek elemanlı pay listesini reddeder', () => {
    // İki stratejiden az popülasyonda replikatör dinamiği anlamsızdır.
    expect(parseEvolutionShare({ shares: [1] }, evolutionDefaults)?.shares).toEqual(
      evolutionDefaults.shares,
    )
  })

  it('negatif payları eler', () => {
    expect(parseEvolutionShare({ shares: [0.5, -1, 0.5] }, evolutionDefaults)?.shares).toEqual([
      0.5, 0.5,
    ])
  })
})
