import { describe, expect, it } from 'vitest'
import { dimensions, p, payoffFor, validateGame } from './payoff'
import { prisonersDilemma } from '../games/classic'
import type { NormalFormGame } from './types'

describe('payoffFor', () => {
  it('her iki oyuncunun ödemesini doğru okur', () => {
    // (İşbirliği, İhanet): satır oyuncusu sömürülür.
    expect(payoffFor(prisonersDilemma, 0, 0, 1)).toBe(0)
    expect(payoffFor(prisonersDilemma, 1, 0, 1)).toBe(5)
  })

  it('karşılıklı ihanette her iki taraf da az kazanır', () => {
    expect(payoffFor(prisonersDilemma, 0, 1, 1)).toBe(1)
    expect(payoffFor(prisonersDilemma, 1, 1, 1)).toBe(1)
  })

  it('matris dışı hücrede hata verir', () => {
    expect(() => payoffFor(prisonersDilemma, 0, 5, 0)).toThrow(RangeError)
  })
})

describe('dimensions', () => {
  it('satır ve sütun sayısını döndürür', () => {
    expect(dimensions(prisonersDilemma)).toEqual({ rows: 2, cols: 2 })
  })
})

describe('validateGame', () => {
  it('geçerli oyunda hata bulmaz', () => {
    expect(validateGame(prisonersDilemma)).toEqual([])
  })

  it('satırları eşit uzunlukta olmayan matrisi yakalar', () => {
    const ragged: NormalFormGame = {
      ...prisonersDilemma,
      matrix: [[p(1, 1), p(2, 2)], [p(3, 3)]],
    }
    expect(validateGame(ragged)).toContain('raggedMatrix')
  })

  it('etiket sayısı matrisle uyuşmadığında uyarır', () => {
    const mislabeled: NormalFormGame = {
      ...prisonersDilemma,
      rowMoves: ['moves.cooperate'],
    }
    expect(validateGame(mislabeled)).toContain('rowLabelMismatch')
  })

  it('boş matrisi yakalar', () => {
    const empty: NormalFormGame = { ...prisonersDilemma, matrix: [] }
    expect(validateGame(empty)).toEqual(['emptyMatrix'])
  })
})
