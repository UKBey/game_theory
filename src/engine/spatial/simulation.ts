import { createRng } from '../core/rng'
import type { Rng } from '../core/types'
import {
  CELL_COOPERATE,
  CELL_DEFECT,
  type Frame,
  type Neighborhood,
  type SpatialConfig,
} from './types'

/** Komşu ofsetleri; toroidal sarım sayesinde kenar hücrelerinin de tam komşuluğu olur. */
const OFFSETS: Record<Neighborhood, readonly (readonly [number, number])[]> = {
  vonNeumann: [
    [0, -1],
    [-1, 0],
    [1, 0],
    [0, 1],
  ],
  moore: [
    [-1, -1],
    [0, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ],
}

/** Fermi kuralında seçim şiddeti: küçük değer = daha keskin (neredeyse deterministik) taklit. */
const FERMI_NOISE = 0.1

/**
 * Uzamsal oyun simülasyonu (Nowak & May, 1992).
 *
 * Her nesilde iki aşama var:
 *  1. **Oynama** — her hücre komşularıyla (ve kendisiyle) oyunu oynar, puan toplar.
 *  2. **Güncelleme** — her hücre seçilen kurala göre stratejisini gözden geçirir.
 *
 * Kritik nokta: güncelleme *eşzamanlıdır*. Tüm hücreler aynı anda, eski duruma
 * bakarak karar verir; yoksa ızgarayı tarama sırası sonucu etkilerdi.
 */
export class SpatialSimulation {
  readonly size: number
  private readonly config: SpatialConfig
  private readonly offsets: readonly (readonly [number, number])[]
  /** `reset` yeni bir tohumla değiştirebilsin diye salt okunur değil. */
  private rng: Rng

  private cells: Uint8Array
  private next: Uint8Array
  private previous: Uint8Array
  private readonly scores: Float64Array

  private currentGeneration = 0
  private cooperators = 0

  constructor(config: SpatialConfig) {
    this.config = config
    this.size = config.size
    this.offsets = OFFSETS[config.neighborhood]
    this.rng = createRng(config.seed)

    const total = config.size * config.size
    this.cells = new Uint8Array(total)
    this.next = new Uint8Array(total)
    this.previous = new Uint8Array(total)
    this.scores = new Float64Array(total)

    this.seedGrid()
  }

  get generation(): number {
    return this.currentGeneration
  }

  get cooperationRate(): number {
    return this.cooperators / (this.size * this.size)
  }

  /** Dışarıya verilen kare — kopyalar, çünkü iç diziler bir sonraki adımda değişir. */
  frame(): Frame {
    return {
      generation: this.currentGeneration,
      grid: this.cells.slice(),
      previous: this.previous.slice(),
      cooperationRate: this.cooperationRate,
    }
  }

  /** Bir nesil ilerletir. */
  step(): void {
    this.accumulateScores()

    if (this.config.updateRule === 'imitateBest') this.updateByBestNeighbour()
    else this.updateByFermi()

    // Önceki durumu sakla: görselleştirme "bu nesilde değişen" hücreleri ayrı renklendiriyor.
    this.previous.set(this.cells)
    const swap = this.cells
    this.cells = this.next
    this.next = swap

    this.currentGeneration++
    this.countCooperators()
  }

  /** Aynı yapılandırmayla başa döner (tohum değişebilir). */
  reset(seed?: number): void {
    this.currentGeneration = 0
    // Tohum verilmezse aynı diziliş yeniden üretilir; verilirse yeni bir dünya kurulur.
    this.rng = createRng(seed ?? this.config.seed)
    this.seedGrid()
  }

  private seedGrid(): void {
    const { initialPattern, cooperatorRatio } = this.config
    const total = this.size * this.size

    if (initialPattern === 'singleDefector') {
      this.cells.fill(CELL_COOPERATE)
      const centre = Math.floor(this.size / 2)
      this.cells[centre * this.size + centre] = CELL_DEFECT
    } else {
      for (let i = 0; i < total; i++) {
        this.cells[i] = this.rng() < cooperatorRatio ? CELL_COOPERATE : CELL_DEFECT
      }
    }

    this.previous.set(this.cells)
    this.countCooperators()
  }

  private countCooperators(): void {
    let count = 0
    for (let i = 0; i < this.cells.length; i++) {
      if (this.cells[i] === CELL_COOPERATE) count++
    }
    this.cooperators = count
  }

  /**
   * Normalize edilmiş ödeme (Nowak & May):
   * işbirliği–işbirliği 1, ihanet–işbirliği `b`, diğerleri 0.
   */
  private payoff(self: number, opponent: number): number {
    if (self === CELL_COOPERATE) return opponent === CELL_COOPERATE ? 1 : 0
    return opponent === CELL_COOPERATE ? this.config.temptation : 0
  }

  private accumulateScores(): void {
    const { size, cells, offsets, scores } = this

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = y * size + x
        const self = cells[index]!
        // Hücre kendisiyle de oynar — özgün modelde böyledir ve işbirlikçi
        // kümelerin kendini besleyebilmesinin sebebi budur.
        let total = this.payoff(self, self)

        for (const [dx, dy] of offsets) {
          total += this.payoff(self, cells[this.wrapIndex(x + dx, y + dy)]!)
        }
        scores[index] = total
      }
    }
  }

  /** Komşuluğundaki (kendisi dâhil) en yüksek puanlı hücrenin stratejisini alır. */
  private updateByBestNeighbour(): void {
    const { size, cells, offsets, scores, next } = this

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = y * size + x
        let bestScore = scores[index]!
        let bestStrategy = cells[index]!

        for (const [dx, dy] of offsets) {
          const neighbour = this.wrapIndex(x + dx, y + dy)
          // Kesin büyüklük şart: beraberlikte hücre kendi stratejisinde kalır,
          // aksi hâlde sonuç komşuların tarama sırasına bağlı olurdu.
          if (scores[neighbour]! > bestScore) {
            bestScore = scores[neighbour]!
            bestStrategy = cells[neighbour]!
          }
        }
        next[index] = bestStrategy
      }
    }
  }

  /** Rastgele bir komşuyu, puan farkına bağlı olasılıkla taklit eder. */
  private updateByFermi(): void {
    const { size, cells, offsets, scores, next, rng } = this

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = y * size + x
        const pick = offsets[Math.floor(rng() * offsets.length)]!
        const neighbour = this.wrapIndex(x + pick[0], y + pick[1])

        const difference = scores[neighbour]! - scores[index]!
        const probability = 1 / (1 + Math.exp(-difference / FERMI_NOISE))
        next[index] = rng() < probability ? cells[neighbour]! : cells[index]!
      }
    }
  }

  /** Toroidal sarım: ızgaranın kenarı yoktur, sağdan çıkan soldan girer. */
  private wrapIndex(x: number, y: number): number {
    const { size } = this
    const wrappedX = (x + size) % size
    const wrappedY = (y + size) % size
    return wrappedY * size + wrappedX
  }
}
