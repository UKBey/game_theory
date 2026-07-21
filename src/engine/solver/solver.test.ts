import { describe, expect, it } from 'vitest'
import {
  battleOfTheSexes,
  chicken,
  matchingPennies,
  prisonersDilemma,
  stagHunt,
} from '../games/classic'
import { p } from '../core/payoff'
import type { NormalFormGame } from '../core/types'
import { analyzeDominance } from './dominance'
import { findMixedEquilibrium } from './mixed'
import { findPureEquilibria } from './nash'
import { findParetoOptimal } from './pareto'
import { colBestResponses, rowBestResponses } from './bestResponse'
import { analyzeGame } from './index'

/** Denge listesini karşılaştırması kolay `"i,j"` biçimine indirger. */
const asCells = (list: readonly { rowMove: number; colMove: number }[]) =>
  list.map((e) => `${e.rowMove},${e.colMove}`).sort()

describe('en iyi tepkiler', () => {
  it('Mahkumun İkilemi: rakip ne yaparsa yapsın ihanet en iyi tepki', () => {
    expect(rowBestResponses(prisonersDilemma, 0)).toEqual([1])
    expect(rowBestResponses(prisonersDilemma, 1)).toEqual([1])
    expect(colBestResponses(prisonersDilemma, 0)).toEqual([1])
    expect(colBestResponses(prisonersDilemma, 1)).toEqual([1])
  })

  it('beraberlikte birden fazla en iyi tepki döner', () => {
    const flat: NormalFormGame = {
      ...prisonersDilemma,
      matrix: [
        [p(1, 1), p(1, 1)],
        [p(1, 1), p(1, 1)],
      ],
    }
    expect(rowBestResponses(flat, 0)).toEqual([0, 1])
  })
})

describe('saf Nash dengeleri', () => {
  it("Mahkumun İkilemi: tek denge (İhanet, İhanet)", () => {
    expect(asCells(findPureEquilibria(prisonersDilemma))).toEqual(['1,1'])
  })

  it('Geyik Avı: iki denge — köşegen', () => {
    expect(asCells(findPureEquilibria(stagHunt))).toEqual(['0,0', '1,1'])
  })

  it('Tavuk Oyunu: iki denge — çapraz', () => {
    expect(asCells(findPureEquilibria(chicken))).toEqual(['0,1', '1,0'])
  })

  it('Cinsiyet Savaşı: iki denge — köşegen', () => {
    expect(asCells(findPureEquilibria(battleOfTheSexes))).toEqual(['0,0', '1,1'])
  })

  it('Eşleşen Kuruşlar: saf denge yok', () => {
    expect(findPureEquilibria(matchingPennies)).toEqual([])
  })
})

describe('baskınlık', () => {
  it('Mahkumun İkilemi: ihanet her iki oyuncu için de kesin baskın', () => {
    expect(analyzeDominance(prisonersDilemma, 0).strictlyDominant).toBe(1)
    expect(analyzeDominance(prisonersDilemma, 1).strictlyDominant).toBe(1)
  })

  it('Mahkumun İkilemi: işbirliği alt edilen hamledir', () => {
    expect(analyzeDominance(prisonersDilemma, 0).dominated).toEqual([0])
  })

  it('Geyik Avı: baskın strateji yok', () => {
    const dominance = analyzeDominance(stagHunt, 0)
    expect(dominance.strictlyDominant).toBeNull()
    expect(dominance.weaklyDominant).toBeNull()
  })

  it('zayıf baskınlığı kesin baskınlıktan ayırır', () => {
    // Hamle 0, hamle 1 ile bir sütunda eşit, diğerinde daha iyi → zayıf baskın.
    const game: NormalFormGame = {
      ...prisonersDilemma,
      matrix: [
        [p(2, 0), p(3, 0)],
        [p(2, 0), p(1, 0)],
      ],
    }
    const dominance = analyzeDominance(game, 0)
    expect(dominance.strictlyDominant).toBeNull()
    expect(dominance.weaklyDominant).toBe(0)
    expect(dominance.relations).toContainEqual({ dominant: 0, dominated: 1, kind: 'weak' })
  })
})

describe('Pareto optimalliği', () => {
  it('Mahkumun İkilemi: Nash dengesi Pareto optimal DEĞİL', () => {
    const optimal = asCells(findParetoOptimal(prisonersDilemma))
    expect(optimal).not.toContain('1,1')
    expect(optimal).toContain('0,0')
  })

  it('Geyik Avı: karşılıklı geyik avı optimaldir', () => {
    expect(asCells(findParetoOptimal(stagHunt))).toContain('0,0')
  })

  it('Eşleşen Kuruşlar: sıfır toplamlı oyunda her sonuç optimaldir', () => {
    expect(findParetoOptimal(matchingPennies)).toHaveLength(4)
  })
})

describe('karma denge', () => {
  it('Eşleşen Kuruşlar: her iki oyuncu da 1/2 - 1/2 karıştırır', () => {
    const result = findMixedEquilibrium(matchingPennies)
    expect(result.kind).toBe('found')
    if (result.kind !== 'found') return
    expect(result.equilibrium.rowProbability).toBeCloseTo(0.5, 10)
    expect(result.equilibrium.colProbability).toBeCloseTo(0.5, 10)
    // Sıfır toplamlı simetrik oyunda beklenen kazanç sıfırdır.
    expect(result.equilibrium.rowPayoff).toBeCloseTo(0, 10)
  })

  it('Cinsiyet Savaşı: bilinen 2/3 - 1/3 karışımı', () => {
    const result = findMixedEquilibrium(battleOfTheSexes)
    expect(result.kind).toBe('found')
    if (result.kind !== 'found') return
    expect(result.equilibrium.rowProbability).toBeCloseTo(2 / 3, 10)
    expect(result.equilibrium.colProbability).toBeCloseTo(1 / 3, 10)
  })

  it('Mahkumun İkilemi: baskın strateji varken karma denge yok', () => {
    const result = findMixedEquilibrium(prisonersDilemma)
    expect(result).toEqual({ kind: 'none', reason: 'outsideRange' })
  })

  it('2x2 olmayan oyunda neden bildirir', () => {
    const threeByTwo: NormalFormGame = {
      ...prisonersDilemma,
      rowMoves: ['a', 'b', 'c'],
      matrix: [
        [p(1, 1), p(2, 2)],
        [p(3, 3), p(4, 4)],
        [p(5, 5), p(6, 6)],
      ],
    }
    expect(findMixedEquilibrium(threeByTwo)).toEqual({ kind: 'none', reason: 'notTwoByTwo' })
  })

  it('tüm ödemeler eşitken dejenere olduğunu bildirir', () => {
    const flat: NormalFormGame = {
      ...prisonersDilemma,
      matrix: [
        [p(1, 1), p(1, 1)],
        [p(1, 1), p(1, 1)],
      ],
    }
    expect(findMixedEquilibrium(flat)).toEqual({ kind: 'none', reason: 'degenerate' })
  })
})

describe('analyzeGame', () => {
  it('tüm analizleri tek seferde döndürür', () => {
    const analysis = analyzeGame(prisonersDilemma)
    expect(analysis.pureEquilibria).toHaveLength(1)
    expect(analysis.dominance.row.strictlyDominant).toBe(1)
    expect(analysis.mixed.kind).toBe('none')
    expect(analysis.bestResponses.row[1]![1]).toBe(true)
    expect(asCells(analysis.paretoOptimal)).not.toContain('1,1')
  })

  it('3x3 oyunda da saf dengeleri bulur', () => {
    // Taş-Kağıt-Makas: saf denge yok.
    const rps: NormalFormGame = {
      id: 'rps',
      nameKey: 'x',
      rowMoves: ['r', 'p', 's'],
      colMoves: ['r', 'p', 's'],
      matrix: [
        [p(0, 0), p(-1, 1), p(1, -1)],
        [p(1, -1), p(0, 0), p(-1, 1)],
        [p(-1, 1), p(1, -1), p(0, 0)],
      ],
    }
    expect(findPureEquilibria(rps)).toEqual([])
  })
})
