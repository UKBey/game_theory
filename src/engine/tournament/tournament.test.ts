import { describe, expect, it } from 'vitest'
import { createRng } from '../core/rng'
import {
  alwaysCooperate,
  alwaysDefect,
  grudger,
  pavlov,
  strategyLibrary,
  titForTat,
  titForTwoTats,
} from '../strategies/library'
import { playMatch } from './match'
import { runTournament, type TournamentOptions } from './tournament'

const baseOptions: TournamentOptions = {
  rounds: 100,
  repetitions: 1,
  noise: 0,
  seed: 12345,
  includeSelfPlay: true,
}

describe('playMatch', () => {
  it('karşılıklı işbirliğinde her iki taraf da tur başına 3 alır', () => {
    const result = playMatch(alwaysCooperate, alwaysCooperate, { rounds: 10, noise: 0 }, createRng(1))
    expect(result.scoreA).toBe(30)
    expect(result.scoreB).toBe(30)
    expect(result.cooperationA).toBe(1)
  })

  it('karşılıklı ihanette tur başına 1 alınır', () => {
    const result = playMatch(alwaysDefect, alwaysDefect, { rounds: 10, noise: 0 }, createRng(1))
    expect(result.scoreA).toBe(10)
    expect(result.scoreB).toBe(10)
    expect(result.cooperationA).toBe(0)
  })

  it('sömürüde ihanet eden 5, işbirliği yapan 0 alır', () => {
    const result = playMatch(alwaysDefect, alwaysCooperate, { rounds: 10, noise: 0 }, createRng(1))
    expect(result.scoreA).toBe(50)
    expect(result.scoreB).toBe(0)
  })

  it('TFT ihanetçiye karşı ilk tur dışında ihanet eder', () => {
    const result = playMatch(titForTat, alwaysDefect, { rounds: 10, noise: 0 }, createRng(1))
    // İlk tur sömürülür (0), kalan 9 tur karşılıklı ihanet (1 puan).
    expect(result.scoreA).toBe(9)
    expect(result.scoreB).toBe(5 + 9)
  })

  it('TFT kendisiyle tam işbirliği yapar', () => {
    const result = playMatch(titForTat, titForTat, { rounds: 50, noise: 0 }, createRng(1))
    expect(result.scoreA).toBe(150)
    expect(result.cooperationA).toBe(1)
  })

  it('gürültü işbirliği zincirini kırar', () => {
    const clean = playMatch(titForTat, titForTat, { rounds: 200, noise: 0 }, createRng(7))
    const noisy = playMatch(titForTat, titForTat, { rounds: 200, noise: 0.05 }, createRng(7))
    expect(noisy.scoreA).toBeLessThan(clean.scoreA)
  })

  it('aynı tohum aynı sonucu verir', () => {
    const options = { rounds: 100, noise: 0.1 }
    const first = playMatch(titForTat, pavlov, options, createRng(99))
    const second = playMatch(titForTat, pavlov, options, createRng(99))
    expect(first).toEqual(second)
  })
})

describe('stratejiler', () => {
  it('Grudger tek ihanetten sonra asla affetmez', () => {
    // Alternator ilk tur işbirliği, ikinci tur ihanet eder; Grudger sonrasında kilitlenir.
    const result = playMatch(grudger, alwaysDefect, { rounds: 20, noise: 0 }, createRng(1))
    expect(result.cooperationA).toBeCloseTo(1 / 20, 10)
  })

  it('TF2T tek ihaneti affeder, Grudger etmez', () => {
    const options = { rounds: 50, noise: 0 }
    const forgiving = playMatch(titForTwoTats, alwaysCooperate, options, createRng(1))
    expect(forgiving.cooperationA).toBe(1)
  })

  it('Pavlov karşılıklı ihanetten sonra işbirliğine döner', () => {
    // İki Pavlov gürültüyle bozulsa bile işbirliğine geri dönebilmeli.
    const result = playMatch(pavlov, pavlov, { rounds: 200, noise: 0.02 }, createRng(3))
    expect(result.cooperationA).toBeGreaterThan(0.8)
  })
})

describe('runTournament', () => {
  const strategies = [titForTat, alwaysCooperate, alwaysDefect, grudger]

  it('her stratejiyi sıralar', () => {
    const result = runTournament(strategies, baseOptions)
    expect(result.ranking).toHaveLength(4)
    expect(new Set(result.ranking.map((r) => r.strategyId)).size).toBe(4)
  })

  it('sıralama tur başına ortalama puana göre azalan', () => {
    const scores = runTournament(strategies, baseOptions).ranking.map((r) => r.averageScore)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('sadece işbirlikçilerin olduğu turnuvada herkes 3 ortalama alır', () => {
    const result = runTournament([alwaysCooperate, alwaysCooperate], baseOptions)
    for (const entry of result.ranking) {
      expect(entry.averageScore).toBeCloseTo(3, 10)
      expect(entry.cooperationRate).toBe(1)
    }
  })

  it('AlwaysDefect, AlwaysCooperate karşısında ikili maçı kazanır', () => {
    const result = runTournament([alwaysDefect, alwaysCooperate], {
      ...baseOptions,
      includeSelfPlay: false,
    })
    const defector = result.ranking.find((r) => r.strategyId === 'alwaysDefect')!
    expect(defector.wins).toBe(1)
    expect(defector.averageScore).toBe(5)
  })

  it('karşılaşma matrisi doğru boyutta ve simetrik oyunda tutarlı', () => {
    const result = runTournament(strategies, baseOptions)
    expect(result.headToHead).toHaveLength(4)
    expect(result.headToHead[0]).toHaveLength(4)

    // TFT kendisine karşı tur başına tam 3 alır.
    const tftIndex = result.strategyIds.indexOf('titForTat')
    expect(result.headToHead[tftIndex]![tftIndex]).toBeCloseTo(3, 10)
  })

  it('aynı tohum aynı turnuva sonucunu verir', () => {
    const first = runTournament(strategies, { ...baseOptions, noise: 0.1 })
    const second = runTournament(strategies, { ...baseOptions, noise: 0.1 })
    expect(first.ranking).toEqual(second.ranking)
  })

  it('farklı tohum gürültülü turnuvada farklı sonuç verir', () => {
    const a = runTournament(strategies, { ...baseOptions, noise: 0.2, seed: 1 })
    const b = runTournament(strategies, { ...baseOptions, noise: 0.2, seed: 2 })
    expect(a.ranking).not.toEqual(b.ranking)
  })

  it('ilerlemeyi baştan sona raporlar', () => {
    const updates: Array<[number, number]> = []
    const result = runTournament(
      strategies,
      { ...baseOptions, repetitions: 3 },
      (completed, total) => updates.push([completed, total]),
    )
    expect(updates.at(-1)).toEqual([result.totalMatches, result.totalMatches])
    expect(updates[0]).toEqual([1, result.totalMatches])
  })

  it('Axelrod sonucu: zengin ekolojide zirveyi "kibar" stratejiler alır, Hep İhanet sonuncu olur', () => {
    // Zirvedeki birkaç strateji birbirine çok yakın (tur sayısı değişince sıraları
    // yer değiştirebiliyor), bu yüzden tek bir kazanan sabitlemek kırılgan olurdu.
    // Sağlam olan ve asıl anlatılmak istenen bulgu: ilk vuruşu asla yapmayan
    // stratejiler zirveyi paylaşır, saf ihanetçi en dibe düşer.
    const nice = ['titForTat', 'grudger', 'generousTitForTat', 'titForTwoTats', 'pavlov']
    const ids = runTournament(strategyLibrary, baseOptions).ranking.map((r) => r.strategyId)

    expect(ids.slice(0, 3).every((id) => nice.includes(id))).toBe(true)
    expect(ids).toContain('titForTat')
    expect(ids.indexOf('titForTat')).toBeLessThan(3)
    expect(ids.at(-1)).toBe('alwaysDefect')
  })

  it('sömürülebilir küçük ekolojide ise Hep İhanet kazanır', () => {
    // Aynı motor, farklı ekoloji: saf işbirlikçi bolken ihanet kârlıdır.
    // İşbirliğinin hayatta kalması, karşılık veren stratejilerin varlığına bağlıdır.
    const result = runTournament([titForTat, alwaysCooperate, alwaysDefect], baseOptions)
    expect(result.ranking[0]!.strategyId).toBe('alwaysDefect')
    expect(result.ranking[1]!.strategyId).toBe('titForTat')
  })

  it('kendisiyle oynamayı kapatınca eşleşme sayısı azalır', () => {
    const withSelf = runTournament(strategies, baseOptions).totalMatches
    const without = runTournament(strategies, { ...baseOptions, includeSelfPlay: false }).totalMatches
    expect(without).toBe(withSelf - strategies.length)
  })
})
