import { describe, expect, it } from 'vitest'
import {
  alwaysCooperate,
  alwaysDefect,
  grudger,
  titForTat,
} from '../strategies/library'
import { buildEcologyMatrix } from './ecology'
import { analyzeEss } from './ess'
import {
  evolutionaryPrisonersDilemma,
  evolutionaryStagHunt,
  hawkDove,
  rockPaperScissors,
} from './games'
import { averageFitness, fitness, normalize, runReplicator } from './replicator'

const finalShares = (options: Parameters<typeof runReplicator>[0]) =>
  runReplicator(options).shares.at(-1)!

describe('yardımcılar', () => {
  it('normalize toplamı 1 yapar', () => {
    expect(normalize([2, 2])).toEqual([0.5, 0.5])
    expect(normalize([1, 3]).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12)
  })

  it('normalize negatifleri kırpar', () => {
    expect(normalize([-1, 1])).toEqual([0, 1])
  })

  it('hepsi sıfırsa eşit dağıtır', () => {
    expect(normalize([0, 0, 0])).toEqual([1 / 3, 1 / 3, 1 / 3])
  })

  it('fitness beklenen getiriyi hesaplar', () => {
    // Yarı yarıya popülasyonda işbirlikçi: 0.5·3 + 0.5·0 = 1.5
    expect(fitness(evolutionaryPrisonersDilemma.payoff, [0.5, 0.5])).toEqual([1.5, 3])
  })

  it('averageFitness paylarla ağırlıklandırır', () => {
    expect(averageFitness([1.5, 3], [0.5, 0.5])).toBeCloseTo(2.25, 12)
  })
})

describe('replikatör dinamiği', () => {
  const run = (payoff: readonly (readonly number[])[], initial: number[], duration = 60) =>
    finalShares({ payoff, initial, duration, steps: 600 })

  it('Mahkumun İkilemi: işbirliği yok olur', () => {
    const [cooperate, defect] = run(evolutionaryPrisonersDilemma.payoff, [0.9, 0.1])
    expect(cooperate!).toBeLessThan(0.001)
    expect(defect!).toBeGreaterThan(0.999)
  })

  it('Şahin-Güvercin: karma orana yerleşir (v/c = 1/2)', () => {
    // Değer 2, bedel 4 → dengedeki şahin payı 0,5. Başlangıç neresi olursa olsun.
    expect(run(hawkDove.payoff, [0.1, 0.9])[0]!).toBeCloseTo(0.5, 3)
    expect(run(hawkDove.payoff, [0.9, 0.1])[0]!).toBeCloseTo(0.5, 3)
  })

  it('Geyik Avı: eşiğin hangi yanında başladığına bağlı', () => {
    // İçsel denge 0,75 — eşiğin altında tavşan, üstünde geyik kazanır.
    expect(run(evolutionaryStagHunt.payoff, [0.7, 0.3])[0]!).toBeLessThan(0.01)
    expect(run(evolutionaryStagHunt.payoff, [0.8, 0.2])[0]!).toBeGreaterThan(0.99)
  })

  it('paylar her adımda toplamda 1 kalır', () => {
    const trajectory = runReplicator({
      payoff: rockPaperScissors.payoff,
      initial: [0.5, 0.3, 0.2],
      duration: 40,
      steps: 400,
    })
    for (const shares of trajectory.shares) {
      expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10)
    }
  })

  it('sıfır paylı strateji sıfır kalır (dinamik yeni strateji yaratmaz)', () => {
    const shares = run(rockPaperScissors.payoff, [0.5, 0.5, 0])
    expect(shares[2]!).toBe(0)
  })

  it('denge noktasında hareket yoktur', () => {
    // Taş-Kağıt-Makas'ın merkezi (1/3, 1/3, 1/3) bir sabit noktadır.
    const shares = run(rockPaperScissors.payoff, [1 / 3, 1 / 3, 1 / 3])
    for (const share of shares) expect(share).toBeCloseTo(1 / 3, 6)
  })

  it('Taş-Kağıt-Makas çevrimi sönmez (RK4 yörüngeyi korur)', () => {
    // Euler ile entegre edilseydi yörünge dışarı savrulur, bir strateji
    // yapay olarak yok olurdu. Çevrim korunuyorsa her strateji hayatta kalır.
    const shares = finalShares({
      payoff: rockPaperScissors.payoff,
      initial: [0.5, 0.3, 0.2],
      duration: 100,
      steps: 2000,
    })
    for (const share of shares) expect(share).toBeGreaterThan(0.01)
  })

  it('başlangıç payları normalize edilir', () => {
    const first = runReplicator({
      payoff: hawkDove.payoff,
      initial: [2, 2],
      duration: 1,
      steps: 10,
    }).shares[0]!
    expect(first).toEqual([0.5, 0.5])
  })
})

describe('ESS analizi', () => {
  it('Mahkumun İkilemi: yalnızca ihanet ESS', () => {
    const analysis = analyzeEss(evolutionaryPrisonersDilemma.payoff)
    expect(analysis.pureEss).toEqual([1])
    expect(analysis.interior).toBeNull()
  })

  it('Şahin-Güvercin: saf ESS yok, kararlı karma denge var', () => {
    const analysis = analyzeEss(hawkDove.payoff)
    expect(analysis.pureEss).toEqual([])
    expect(analysis.interior?.share).toBeCloseTo(0.5, 10)
    expect(analysis.interior?.stable).toBe(true)
  })

  it('Geyik Avı: iki saf ESS, içsel denge kararsız eşik', () => {
    const analysis = analyzeEss(evolutionaryStagHunt.payoff)
    expect(analysis.pureEss).toEqual([0, 1])
    expect(analysis.interior?.share).toBeCloseTo(0.75, 10)
    expect(analysis.interior?.stable).toBe(false)
  })

  it('Taş-Kağıt-Makas: hiçbir ESS yok', () => {
    expect(analyzeEss(rockPaperScissors.payoff).pureEss).toEqual([])
  })

  it('ikinci Maynard Smith koşulunu uygular', () => {
    // Köşegen beraberlik: 0, mutanta karşı kendini savunamıyor → ESS değil.
    expect(analyzeEss([
      [1, 0],
      [1, 2],
    ]).pureEss).not.toContain(0)

    // Aynı beraberlik, ama 0 mutantı mutanta karşı yeniyor → ESS.
    expect(analyzeEss([
      [1, 3],
      [1, 2],
    ]).pureEss).toContain(0)
  })
})

describe('turnuva ekolojisi', () => {
  const strategies = [titForTat, alwaysCooperate, alwaysDefect, grudger]
  const options = { rounds: 200, noise: 0, seed: 42 }

  it('matris simetrik oyunun getirilerini taşır', () => {
    const matrix = buildEcologyMatrix(strategies, options)

    // Kısasa Kısas kendisiyle tam işbirliği yapar → tur başına 3.
    expect(matrix[0]![0]).toBeCloseTo(3, 10)
    // Hep İhanet, Hep İşbirliği'ni sömürür → 5; sömürülen 0 alır.
    expect(matrix[2]![1]).toBeCloseTo(5, 10)
    expect(matrix[1]![2]).toBeCloseTo(0, 10)
  })

  it('aynı tohum aynı matrisi üretir', () => {
    const noisy = { rounds: 100, noise: 0.05, seed: 7 }
    expect(buildEcologyMatrix(strategies, noisy)).toEqual(buildEcologyMatrix(strategies, noisy))
  })

  it('dengeli ekolojide Hep İhanet eriyip gider, Kısasa Kısas kalır', () => {
    const trajectory = runReplicator({
      payoff: buildEcologyMatrix(strategies, options),
      initial: [0.25, 0.25, 0.25, 0.25],
      duration: 60,
      steps: 600,
    })
    const final = trajectory.shares.at(-1)!

    expect(final[2]!).toBeLessThan(0.001) // Hep İhanet
    expect(final[0]!).toBeGreaterThan(0.3) // Kısasa Kısas
  })

  it('sömürülebilir ekolojide Hep İhanet önce yükselir, sonra söner', () => {
    // Axelrod ekolojisinin can alıcı noktası: sömürücü, besleneceği saf
    // işbirlikçiler varken parlar — ve onları tüketerek kendi çöküşünü hazırlar.
    // Yukarıdaki dengeli ekolojide bu görülmez, çünkü orada misilleme yapan
    // stratejiler çoğunlukta ve ihanetçi en baştan ortalamanın altındadır.
    const exploitable = [titForTat, alwaysCooperate, alwaysDefect]
    const trajectory = runReplicator({
      payoff: buildEcologyMatrix(exploitable, options),
      initial: [0.1, 0.8, 0.1],
      duration: 60,
      steps: 600,
    })

    const defector = trajectory.shares.map((shares) => shares[2]!)
    const peak = Math.max(...defector)

    expect(peak).toBeGreaterThan(defector[0]! * 2)
    expect(defector.at(-1)!).toBeLessThan(0.01)
    // Saf işbirlikçiler de yem olur; ayakta kalan karşılık veren stratejidir.
    expect(trajectory.shares.at(-1)![1]!).toBeLessThan(0.05)
    expect(trajectory.shares.at(-1)![0]!).toBeGreaterThan(0.9)
  })
})
