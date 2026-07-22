import { create } from 'zustand'
import { p } from '@/engine/core/payoff'
import { prisonersDilemma, findGame } from '@/engine/games/classic'
import { MAX_MATRIX_SIZE } from './shareState'
import type { NormalFormGame, PayoffPair, PlayerId } from '@/engine/core/types'

const CUSTOM_ID = 'custom'

/**
 * Kullanıcı matrisi değiştirdiğinde artık bir hazır oyun değildir.
 *
 * Açıklama da düşer: "Mahkumun İkilemi" metni, ödemeleri değiştirilmiş bir
 * matrisi artık doğru anlatmayabilir.
 */
function markCustom(game: NormalFormGame): NormalFormGame {
  return game.id === CUSTOM_ID
    ? game
    : { ...game, id: CUSTOM_ID, nameKey: 'matrix.custom', descriptionKey: undefined }
}

function mapCell(
  matrix: NormalFormGame['matrix'],
  row: number,
  col: number,
  update: (cell: PayoffPair) => PayoffPair,
): NormalFormGame['matrix'] {
  return matrix.map((cells, i) =>
    i === row ? cells.map((cell, j) => (j === col ? update(cell) : cell)) : cells,
  )
}

interface MatrixState {
  game: NormalFormGame
  selectPreset: (id: string) => void
  setPayoff: (row: number, col: number, player: PlayerId, value: number) => void
  setLabel: (player: PlayerId, index: number, label: string) => void
  addMove: (player: PlayerId) => void
  removeMove: (player: PlayerId) => void
  reset: () => void
}

export { MAX_MATRIX_SIZE } from './shareState'

export const useMatrixStore = create<MatrixState>()((set) => ({
  game: prisonersDilemma,

  selectPreset: (id) => {
    const preset = findGame(id)
    if (preset) set({ game: preset })
  },

  setPayoff: (row, col, player, value) =>
    set((state) => ({
      game: markCustom({
        ...state.game,
        matrix: mapCell(state.game.matrix, row, col, (cell) =>
          player === 0 ? { ...cell, row: value } : { ...cell, col: value },
        ),
      }),
    })),

  setLabel: (player, index, label) =>
    set((state) => {
      const key = player === 0 ? 'rowMoves' : 'colMoves'
      const labels = state.game[key].map((current, i) => (i === index ? label : current))
      return { game: markCustom({ ...state.game, [key]: labels }) }
    }),

  addMove: (player) =>
    set((state) => {
      const { game } = state
      // Ayni tavan URL ayristiricisinda da var: cozucunun Pareto taramasi
      // O((satir*sutun)^2) oldugu icin sinirsiz buyume sekmeyi kilitler.
      const current = player === 0 ? game.matrix.length : (game.matrix[0]?.length ?? 0)
      if (current >= MAX_MATRIX_SIZE) return state
      if (player === 0) {
        const width = game.matrix[0]?.length ?? 0
        return {
          game: markCustom({
            ...game,
            rowMoves: [...game.rowMoves, nextLabel(game.rowMoves.length)],
            matrix: [...game.matrix, Array.from({ length: width }, () => p(0, 0))],
          }),
        }
      }
      return {
        game: markCustom({
          ...game,
          colMoves: [...game.colMoves, nextLabel(game.colMoves.length)],
          matrix: game.matrix.map((cells) => [...cells, p(0, 0)]),
        }),
      }
    }),

  removeMove: (player) =>
    set((state) => {
      const { game } = state
      // İki hamlenin altına inmek oyunu anlamsız kılar (tek seçenek = seçim yok).
      if (player === 0) {
        if (game.matrix.length <= 2) return state
        return {
          game: markCustom({
            ...game,
            rowMoves: game.rowMoves.slice(0, -1),
            matrix: game.matrix.slice(0, -1),
          }),
        }
      }
      if ((game.matrix[0]?.length ?? 0) <= 2) return state
      return {
        game: markCustom({
          ...game,
          colMoves: game.colMoves.slice(0, -1),
          matrix: game.matrix.map((cells) => cells.slice(0, -1)),
        }),
      }
    }),

  reset: () => set({ game: prisonersDilemma }),
}))

/** Yeni eklenen hamleler için otomatik etiket: A, B, C… */
function nextLabel(index: number): string {
  return String.fromCharCode(65 + (index % 26))
}
