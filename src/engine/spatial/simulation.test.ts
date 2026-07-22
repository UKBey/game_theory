import { describe, expect, it } from 'vitest'
import { SpatialSimulation } from './simulation'
import { CELL_DEFECT, type SpatialConfig } from './types'

const base: SpatialConfig = {
  size: 21,
  neighborhood: 'moore',
  updateRule: 'imitateBest',
  temptation: 1.6,
  initialPattern: 'random',
  cooperatorRatio: 0.9,
  seed: 7,
}

const make = (overrides: Partial<SpatialConfig> = {}) =>
  new SpatialSimulation({ ...base, ...overrides })

describe('başlangıç dizilimi', () => {
  it('singleDefector: ortada tek ihanetçi, gerisi işbirlikçi', () => {
    const sim = make({ initialPattern: 'singleDefector', size: 11 })
    const frame = sim.frame()
    const defectors = [...frame.grid].filter((cell) => cell === CELL_DEFECT)

    expect(defectors).toHaveLength(1)
    expect(frame.grid[5 * 11 + 5]).toBe(CELL_DEFECT)
    expect(sim.cooperationRate).toBeCloseTo((121 - 1) / 121, 10)
  })

  it('random: işbirlikçi oranı istenen değere yakın çıkar', () => {
    const sim = make({ size: 100, cooperatorRatio: 0.6 })
    expect(sim.cooperationRate).toBeGreaterThan(0.55)
    expect(sim.cooperationRate).toBeLessThan(0.65)
  })

  it('aynı tohum aynı ızgarayı üretir', () => {
    expect([...make().frame().grid]).toEqual([...make().frame().grid])
  })

  it('farklı tohum farklı ızgara üretir', () => {
    expect([...make({ seed: 1 }).frame().grid]).not.toEqual([...make({ seed: 2 }).frame().grid])
  })
})

describe('sabit durumlar', () => {
  it('tamamen işbirlikçi ızgara işbirlikçi kalır', () => {
    const sim = make({ cooperatorRatio: 1 })
    sim.step()
    expect(sim.cooperationRate).toBe(1)
  })

  it('tamamen ihanetçi ızgara ihanetçi kalır', () => {
    const sim = make({ cooperatorRatio: 0 })
    sim.step()
    expect(sim.cooperationRate).toBe(0)
  })
})

describe('imitateBest kuralı', () => {
  it('tek ihanetçi, işbirlikçi denizinde yayılır', () => {
    // b > 1 olduğu için sömüren hücre komşularından yüksek puan alır ve
    // çevresindekiler onu taklit etmeye başlar.
    const sim = make({ initialPattern: 'singleDefector', size: 21, temptation: 1.6 })
    sim.step()
    const defectors = [...sim.frame().grid].filter((cell) => cell === CELL_DEFECT).length
    expect(defectors).toBeGreaterThan(1)
  })

  it('yayılım simetriktir (toroidal ızgarada merkez etrafında)', () => {
    const size = 21
    const sim = make({ initialPattern: 'singleDefector', size, temptation: 1.6 })
    sim.step()
    const grid = sim.frame().grid

    // Merkeze göre nokta simetrisi: (x, y) ve (2c-x, 2c-y) aynı olmalı.
    const centre = Math.floor(size / 2)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const mirrorX = (2 * centre - x + size) % size
        const mirrorY = (2 * centre - y + size) % size
        expect(grid[y * size + x], `(${x}, ${y})`).toBe(grid[mirrorY * size + mirrorX])
      }
    }
  })

  it('cazibe düşükken işbirliği korunur, yüksekken çöker', () => {
    const run = (temptation: number) => {
      const sim = make({ temptation, size: 40, cooperatorRatio: 0.9, seed: 3 })
      for (let i = 0; i < 20; i++) sim.step()
      return sim.cooperationRate
    }

    // b değeri modelin can damarı: küçükken işbirlikçi kümeler ayakta kalır.
    expect(run(1.1)).toBeGreaterThan(0.8)
    expect(run(1.9)).toBeLessThan(run(1.1))
  })
})

describe('komşuluk', () => {
  it('vonNeumann daha yavaş yayar (4 komşu, 8 yerine)', () => {
    const spread = (neighborhood: 'moore' | 'vonNeumann') => {
      const sim = new SpatialSimulation({
        ...base,
        neighborhood,
        initialPattern: 'singleDefector',
        size: 31,
        temptation: 1.6,
      })
      sim.step()
      sim.step()
      return [...sim.frame().grid].filter((cell) => cell === CELL_DEFECT).length
    }
    expect(spread('vonNeumann')).toBeLessThan(spread('moore'))
  })
})

describe('kare ve nesil sayacı', () => {
  it('previous bir önceki nesli taşır', () => {
    const sim = make({ initialPattern: 'singleDefector', size: 11, temptation: 1.6 })
    const before = [...sim.frame().grid]
    sim.step()
    const frame = sim.frame()

    expect(frame.generation).toBe(1)
    expect([...frame.previous]).toEqual(before)
    expect([...frame.grid]).not.toEqual(before)
  })

  it('ilk karede previous ile grid aynıdır', () => {
    const frame = make().frame()
    expect([...frame.previous]).toEqual([...frame.grid])
  })

  it('frame() iç durumun kopyasını verir', () => {
    const sim = make({ initialPattern: 'singleDefector', size: 11, temptation: 1.6 })
    const frame = sim.frame()
    sim.step()
    // Kopya olmasaydı elimizdeki kare de değişirdi.
    expect([...frame.grid].filter((cell) => cell === CELL_DEFECT)).toHaveLength(1)
  })
})

describe('reset', () => {
  it('nesil sayacını sıfırlar ve aynı tohumla aynı ızgarayı kurar', () => {
    const sim = make()
    const initial = [...sim.frame().grid]
    sim.step()
    sim.step()
    sim.reset()

    expect(sim.generation).toBe(0)
    expect([...sim.frame().grid]).toEqual(initial)
  })

  it('yeni tohum verilince farklı ızgara kurar', () => {
    const sim = make()
    const initial = [...sim.frame().grid]
    sim.reset(999)
    expect([...sim.frame().grid]).not.toEqual(initial)
  })
})

describe('fermi kuralı', () => {
  it('deterministik değildir ama tekrar üretilebilir', () => {
    const run = (seed: number) => {
      const sim = make({ updateRule: 'fermi', seed, size: 30 })
      for (let i = 0; i < 5; i++) sim.step()
      return [...sim.frame().grid]
    }
    expect(run(11)).toEqual(run(11))
    expect(run(11)).not.toEqual(run(12))
  })

  it('tamamen ihanetçi ızgarada taklit edilecek başka strateji yoktur', () => {
    const sim = make({ updateRule: 'fermi', cooperatorRatio: 0 })
    for (let i = 0; i < 5; i++) sim.step()
    expect(sim.cooperationRate).toBe(0)
  })
})
