import { describe, expect, it } from 'vitest'
import { createRng } from '../core/rng'
import { COOPERATE, DEFECT, type BinaryMove, type RoundResult } from '../core/types'
import { alwaysDefect, grudger, titForTat, titForTwoTats } from '../strategies/library'
import { playMatch } from '../tournament/match'
import { compileRuleStrategy, evaluateCondition, resolveAction } from './interpreter'
import type { Rule, RuleStrategy } from './types'

const rule = (condition: Rule['condition'], action: Rule['action']): Rule => ({
  id: `${condition.type}-${action}`,
  condition,
  action,
})

const build = (rules: Rule[], fallback: BinaryMove = COOPERATE): RuleStrategy => ({
  id: 'custom',
  name: 'Özel',
  rules,
  fallback,
})

/** İki stratejiyi aynı rakibe karşı oynatıp davranışlarının aynı olup olmadığına bakar. */
function behavesLike(a: Parameters<typeof playMatch>[0], b: Parameters<typeof playMatch>[0]) {
  const options = { rounds: 60, noise: 0 }
  for (const opponent of [alwaysDefect, titForTat, titForTwoTats]) {
    const first = playMatch(a, opponent, options, createRng(42))
    const second = playMatch(b, opponent, options, createRng(42))
    expect(second.scoreA, `rakip: ${opponent.id}`).toBe(first.scoreA)
    expect(second.cooperationA, `rakip: ${opponent.id}`).toBe(first.cooperationA)
  }
}

describe('kurallarla klasik stratejileri yeniden üretme', () => {
  it('Tit-for-Tat: rakibin son hamlesini kopyala', () => {
    const custom = compileRuleStrategy(
      build([rule({ type: 'firstRound' }, 'cooperate'), rule({ type: 'always' }, 'copyOpponentLast')]),
    )
    behavesLike(titForTat, custom)
  })

  it('Grudger: bir kez ihanet ettiyse sonsuza dek ihanet et', () => {
    const custom = compileRuleStrategy(
      build([rule({ type: 'opponentDefectedEver' }, 'defect')], COOPERATE),
    )
    behavesLike(grudger, custom)
  })

  it('Tit-for-Two-Tats: yalnızca iki üst üste ihanette karşılık ver', () => {
    const custom = compileRuleStrategy(
      build([rule({ type: 'opponentDefectedAllLast', n: 2 }, 'defect')], COOPERATE),
    )
    behavesLike(titForTwoTats, custom)
  })

  it('Always Defect: tek kural yeter', () => {
    const custom = compileRuleStrategy(build([rule({ type: 'always' }, 'defect')]))
    behavesLike(alwaysDefect, custom)
  })
})

describe('kural sırası', () => {
  it('ilk eşleşen kural kazanır', () => {
    const strategy = compileRuleStrategy(
      build([rule({ type: 'always' }, 'defect'), rule({ type: 'firstRound' }, 'cooperate')]),
    )
    expect(strategy.decide({ rounds: [] }, createRng(1))).toBe(DEFECT)
  })

  it('hiçbir kural eşleşmezse fallback oynanır', () => {
    const strategy = compileRuleStrategy(build([rule({ type: 'firstRound' }, 'defect')], COOPERATE))
    expect(strategy.decide({ rounds: [{ self: COOPERATE, opponent: COOPERATE }] }, createRng(1))).toBe(
      COOPERATE,
    )
  })
})

describe('koşullar', () => {
  const rng = createRng(1)
  // Açık tip şart: dizi literalinde COOPERATE/DEFECT `number`'a genişler.
  const rounds: RoundResult[] = [
    { self: COOPERATE, opponent: COOPERATE },
    { self: COOPERATE, opponent: DEFECT },
    { self: DEFECT, opponent: DEFECT },
  ]

  it('opponentDefectedAllLast yeterli tur yoksa sağlanmaz', () => {
    // Aksi hâlde boş dilim `every` ile true döner ve strateji ilk turdan ihanet ederdi.
    expect(evaluateCondition({ type: 'opponentDefectedAllLast', n: 2 }, { rounds: [] }, rng)).toBe(
      false,
    )
    expect(
      evaluateCondition({ type: 'opponentDefectedAllLast', n: 2 }, { rounds: rounds.slice(1) }, rng),
    ).toBe(true)
  })

  it('opponentDefectedInLast son n turda tek ihanet arar', () => {
    expect(evaluateCondition({ type: 'opponentDefectedInLast', n: 1 }, { rounds }, rng)).toBe(true)
    expect(
      evaluateCondition({ type: 'opponentDefectedInLast', n: 1 }, { rounds: [rounds[0]!] }, rng),
    ).toBe(false)
  })

  it('opponentDefectRateAtLeast oranı hesaplar', () => {
    expect(evaluateCondition({ type: 'opponentDefectRateAtLeast', rate: 0.6 }, { rounds }, rng)).toBe(
      true,
    )
    expect(evaluateCondition({ type: 'opponentDefectRateAtLeast', rate: 0.7 }, { rounds }, rng)).toBe(
      false,
    )
    // Geçmiş yokken oran tanımsızdır; sıfıra bölme yerine false döner.
    expect(
      evaluateCondition({ type: 'opponentDefectRateAtLeast', rate: 0 }, { rounds: [] }, rng),
    ).toBe(false)
  })

  it('roundAtLeast sıradaki turu 1 tabanlı sayar', () => {
    expect(evaluateCondition({ type: 'roundAtLeast', round: 1 }, { rounds: [] }, rng)).toBe(true)
    expect(evaluateCondition({ type: 'roundAtLeast', round: 4 }, { rounds }, rng)).toBe(true)
    expect(evaluateCondition({ type: 'roundAtLeast', round: 5 }, { rounds }, rng)).toBe(false)
  })

  it('randomChance 0 ve 1 uçlarında kesindir', () => {
    expect(evaluateCondition({ type: 'randomChance', probability: 0 }, { rounds }, rng)).toBe(false)
    expect(evaluateCondition({ type: 'randomChance', probability: 1 }, { rounds }, rng)).toBe(true)
  })
})

describe('bilinmeyen girdilere karşı dayanıklılık', () => {
  // Kurallar URL'den gelebildiği için tip sisteminin "olamaz" dediği değerler
  // çalışma zamanında mümkün. Ayrıştırıcı bunları elese de yorumlayıcı ikinci
  // bir savunma hattı olarak güvenli davranmalı.
  it('bilinmeyen koşul tipi hiçbir zaman eşleşmez', () => {
    const alien = { type: 'gelecektenGelenKosul' } as unknown as Parameters<
      typeof evaluateCondition
    >[0]
    expect(evaluateCondition(alien, { rounds: [] }, createRng(1))).toBe(false)
  })

  it('bilinmeyen eylem stratejinin yedeğine düşer', () => {
    const alien = 'gelecektenGelenEylem' as unknown as Parameters<typeof resolveAction>[0]
    expect(resolveAction(alien, { rounds: [] }, DEFECT)).toBe(DEFECT)
    expect(resolveAction(alien, { rounds: [] }, COOPERATE)).toBe(COOPERATE)
  })
})

describe('eylemler', () => {
  const rounds: RoundResult[] = [{ self: COOPERATE, opponent: DEFECT }]

  it('geçmişe göreli eylemler geçmişi kullanır', () => {
    expect(resolveAction('copyOpponentLast', { rounds }, COOPERATE)).toBe(DEFECT)
    expect(resolveAction('repeatMyLast', { rounds }, DEFECT)).toBe(COOPERATE)
    expect(resolveAction('oppositeOfMyLast', { rounds }, COOPERATE)).toBe(DEFECT)
  })

  it('ilk turda geçmişe göreli eylemler fallback\'e düşer', () => {
    expect(resolveAction('copyOpponentLast', { rounds: [] }, DEFECT)).toBe(DEFECT)
    expect(resolveAction('repeatMyLast', { rounds: [] }, COOPERATE)).toBe(COOPERATE)
    expect(resolveAction('oppositeOfMyLast', { rounds: [] }, DEFECT)).toBe(DEFECT)
  })
})
