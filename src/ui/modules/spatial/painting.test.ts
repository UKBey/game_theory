import { describe, expect, it } from 'vitest'
import { CELL_COOPERATE, CELL_DEFECT, type Frame } from '@/engine/spatial/types'
import { CELL_COLORS, paintFrame } from './painting'

/** i. pikselin RGB üçlüsünü okur. */
const pixelAt = (buffer: Uint8ClampedArray, index: number) => [
  buffer[index * 4],
  buffer[index * 4 + 1],
  buffer[index * 4 + 2],
]

describe('paintFrame', () => {
  // Dört olası geçişin hepsini içeren 2x2 kare.
  const frame: Frame = {
    generation: 1,
    previous: Uint8Array.from([CELL_COOPERATE, CELL_COOPERATE, CELL_DEFECT, CELL_DEFECT]),
    grid: Uint8Array.from([CELL_COOPERATE, CELL_DEFECT, CELL_COOPERATE, CELL_DEFECT]),
    cooperationRate: 0.5,
  }

  it('dört geçişi de ayrı renklendirir', () => {
    const buffer = new Uint8ClampedArray(4 * 4)
    paintFrame(frame, buffer)

    expect(pixelAt(buffer, 0)).toEqual([...CELL_COLORS.stayedCooperate])
    expect(pixelAt(buffer, 1)).toEqual([...CELL_COLORS.turnedDefect])
    expect(pixelAt(buffer, 2)).toEqual([...CELL_COLORS.turnedCooperate])
    expect(pixelAt(buffer, 3)).toEqual([...CELL_COLORS.stayedDefect])
  })

  it('her pikseli tamamen opak yapar', () => {
    const buffer = new Uint8ClampedArray(4 * 4)
    paintFrame(frame, buffer)
    for (let i = 0; i < 4; i++) {
      expect(buffer[i * 4 + 3]).toBe(255)
    }
  })

  it('dört renk birbirinden farklıdır', () => {
    const unique = new Set(Object.values(CELL_COLORS).map((color) => color.join(',')))
    expect(unique.size).toBe(4)
  })
})
