import { COOPERATE, DEFECT, type BinaryMove, type MatchHistory, type Rng, type Strategy } from '../core/types'
import type { ActionType, Condition, RuleStrategy } from './types'

/** Bir koşulun mevcut geçmişte sağlanıp sağlanmadığı. */
export function evaluateCondition(
  condition: Condition,
  history: MatchHistory,
  rng: Rng,
): boolean {
  const rounds = history.rounds
  const last = rounds.at(-1)

  switch (condition.type) {
    case 'always':
      return true

    case 'firstRound':
      return rounds.length === 0

    case 'opponentLastMove':
      return last !== undefined && last.opponent === condition.move

    case 'myLastMove':
      return last !== undefined && last.self === condition.move

    case 'opponentDefectedEver':
      return rounds.some((round) => round.opponent === DEFECT)

    case 'opponentDefectedInLast':
      return rounds.slice(-condition.n).some((round) => round.opponent === DEFECT)

    case 'opponentDefectedAllLast': {
      // Yeterli tur oynanmadıysa koşul sağlanmış sayılmaz — aksi hâlde boş dilim
      // `every` ile `true` dönerdi ve strateji ilk turdan ihanet ederdi.
      const window = rounds.slice(-condition.n)
      return window.length === condition.n && window.every((round) => round.opponent === DEFECT)
    }

    case 'opponentDefectRateAtLeast': {
      if (rounds.length === 0) return false
      const defections = rounds.filter((round) => round.opponent === DEFECT).length
      return defections / rounds.length >= condition.rate
    }

    case 'roundAtLeast':
      return rounds.length + 1 >= condition.round

    case 'randomChance':
      return rng() < condition.probability

    // Tip sistemi burada "olamaz" der; ama kosullar URL'den gelebildigi icin
    // calisma zamaninda bilinmeyen bir tip mumkun. Eslesmemis kosul yanlistir.
    default:
      return false
  }
}

/** Eylemi somut bir hamleye çevirir. */
export function resolveAction(
  action: ActionType,
  history: MatchHistory,
  fallback: BinaryMove,
): BinaryMove {
  const last = history.rounds.at(-1)

  switch (action) {
    case 'cooperate':
      return COOPERATE
    case 'defect':
      return DEFECT
    // Geçmişe göreli eylemler ilk turda tanımsızdır; fallback'e düşerler.
    case 'copyOpponentLast':
      return last ? last.opponent : fallback
    case 'repeatMyLast':
      return last ? last.self : fallback
    case 'oppositeOfMyLast':
      return last ? (last.self === COOPERATE ? DEFECT : COOPERATE) : fallback

    // Bilinmeyen eylem `undefined` hamle dondurup mac motorunu cokertiyordu;
    // guvenli davranis stratejinin kendi yedegine dusmek.
    default:
      return fallback
  }
}

/**
 * Kural listesini çalıştırılabilir bir `Strategy`'ye derler.
 *
 * Sıra önemlidir: ilk eşleşen kural kazanır, böylece kullanıcı özel durumları
 * (ör. "ilk tur") üste, genel kuralları alta koyarak öncelik kurabilir.
 */
export function compileRuleStrategy(strategy: RuleStrategy): Strategy {
  return {
    id: strategy.id,
    // Kullanıcı adı çeviri anahtarı değil; `resolveKey` bulamadığında metni
    // olduğu gibi döndürdüğü için bu doğrudan görünür.
    nameKey: strategy.name,
    decide: (history, rng) => {
      for (const rule of strategy.rules) {
        if (evaluateCondition(rule.condition, history, rng)) {
          return resolveAction(rule.action, history, strategy.fallback)
        }
      }
      return strategy.fallback
    },
  }
}

/** Yeni bir kural için benzersiz kimlik (React listelerinde anahtar olarak da kullanılır). */
let ruleCounter = 0
export function newRuleId(): string {
  ruleCounter += 1
  return `rule-${ruleCounter}`
}
