import type { NormalFormGame, PayoffPair, PlayerId } from './types'

/** Kısa yazım için yardımcı: `p(3, 3)` → `{ row: 3, col: 3 }`. */
export function p(row: number, col: number): PayoffPair {
  return { row, col }
}

/** Bir oyuncunun belirli bir hücreden aldığı ödeme. */
export function payoffFor(
  game: NormalFormGame,
  player: PlayerId,
  rowMove: number,
  colMove: number,
): number {
  const cell = game.matrix[rowMove]?.[colMove]
  if (!cell) {
    throw new RangeError(
      `Geçersiz hücre: (${rowMove}, ${colMove}) — matris ${game.matrix.length}x${game.matrix[0]?.length ?? 0}`,
    )
  }
  return player === 0 ? cell.row : cell.col
}

/** Matrisin boyutları. */
export function dimensions(game: NormalFormGame): { rows: number; cols: number } {
  return { rows: game.matrix.length, cols: game.matrix[0]?.length ?? 0 }
}

/**
 * Matrisin tutarlı olup olmadığını doğrular: her satır aynı uzunlukta olmalı ve
 * hamle etiketi sayıları matris boyutlarıyla eşleşmeli.
 *
 * Kullanıcı kendi matrisini gireceği için bu kontrol UI'da hata mesajı üretmek
 * üzere kullanılır.
 */
export function validateGame(game: NormalFormGame): string[] {
  const errors: string[] = []
  const rows = game.matrix.length

  if (rows === 0) {
    errors.push('emptyMatrix')
    return errors
  }

  const cols = game.matrix[0]!.length
  if (cols === 0) {
    errors.push('emptyMatrix')
    return errors
  }

  if (game.matrix.some((row) => row.length !== cols)) {
    errors.push('raggedMatrix')
  }
  if (game.rowMoves.length !== rows) {
    errors.push('rowLabelMismatch')
  }
  if (game.colMoves.length !== cols) {
    errors.push('colLabelMismatch')
  }

  return errors
}
