import { CELL_COOPERATE, type Frame } from '@/engine/spatial/types'

/**
 * Nowak & May'in dört renkli kodlaması.
 *
 * Sadece "işbirlikçi/ihanetçi" göstermek deseni okunmaz kılıyordu; asıl bilgi
 * *değişimde*. Bu kodlama, işbirliğinin nereye ilerlediğini (yeşil) ve nereden
 * çekildiğini (sarı) tek bakışta gösterir — hareketli sınırlar böyle görünür.
 *
 * Bileşenden ayrı dosyada: sabit ve fonksiyon export eden bir modül aynı zamanda
 * bileşen de export ederse React Fast Refresh çalışmaz.
 */
export const CELL_COLORS = {
  /** İşbirlikçi kaldı. */
  stayedCooperate: [37, 99, 235] as const, // mavi
  /** İhanetçi kaldı. */
  stayedDefect: [220, 38, 38] as const, // kırmızı
  /** İşbirliğinden ihanete döndü. */
  turnedDefect: [250, 204, 21] as const, // sarı
  /** İhanetten işbirliğine döndü. */
  turnedCooperate: [34, 197, 94] as const, // yeşil
}

/** Kareyi RGBA piksel tamponuna çevirir. */
export function paintFrame(frame: Frame, target: Uint8ClampedArray): void {
  const { grid, previous } = frame

  for (let i = 0; i < grid.length; i++) {
    const now = grid[i] === CELL_COOPERATE
    const before = previous[i] === CELL_COOPERATE

    const color = now
      ? before
        ? CELL_COLORS.stayedCooperate
        : CELL_COLORS.turnedCooperate
      : before
        ? CELL_COLORS.turnedDefect
        : CELL_COLORS.stayedDefect

    const offset = i * 4
    target[offset] = color[0]
    target[offset + 1] = color[1]
    target[offset + 2] = color[2]
    target[offset + 3] = 255
  }
}

/** CSS renk dizesi — efsane ve grafik aynı paletten beslensin diye. */
export function rgb(color: readonly [number, number, number]): string {
  return `rgb(${color.join(' ')})`
}
