import {
  COOPERATE,
  DEFECT,
  type BinaryMove,
  type MatchHistory,
  type Strategy,
  type StrategyTrait,
} from '../core/types'

/**
 * Hazır strateji kütüphanesi.
 *
 * Her strateji saf bir fonksiyondur: aynı geçmiş + aynı RNG → aynı karar.
 * Rastgelelik gerektirenler `Math.random` yerine verilen `rng`'yi kullanır ki
 * turnuva sonuçları tekrar üretilebilir olsun.
 */

const lastRound = (history: MatchHistory) => history.rounds.at(-1)

function defineStrategy(
  id: string,
  traits: readonly StrategyTrait[],
  decide: (history: MatchHistory, rng: () => number) => BinaryMove,
): Strategy {
  return { id, nameKey: `strategies.${id}.name`, traits, decide }
}

/** Her zaman işbirliği. Sömürülmeye açık ama işbirlikçi ortamda çok kazanır. */
export const alwaysCooperate = defineStrategy('alwaysCooperate', ['nice', 'forgiving'], () => COOPERATE)

/** Her zaman ihanet. Tek maçta yenilmez, ama işbirliğini yok eder. */
export const alwaysDefect = defineStrategy('alwaysDefect', ['aggressive'], () => DEFECT)

/** Axelrod turnuvasının kazananı: iyi niyetle başla, sonra rakibi taklit et. */
export const titForTat = defineStrategy(
  'titForTat',
  ['nice', 'retaliatory', 'forgiving'],
  (history) => {
    const last = lastRound(history)
    return last ? last.opponent : COOPERATE
  },
)

/** Kuşkucu TFT — ihanetle başlar. İlk hamlenin ne kadar önemli olduğunu gösterir. */
export const suspiciousTitForTat = defineStrategy(
  'suspiciousTitForTat',
  ['aggressive', 'retaliatory', 'forgiving'],
  (history) => {
    const last = lastRound(history)
    return last ? last.opponent : DEFECT
  },
)

/** İki üst üste ihanete kadar affeder — gürültülü ortamda TFT'den dayanıklıdır. */
export const titForTwoTats = defineStrategy(
  'titForTwoTats',
  ['nice', 'retaliatory', 'forgiving'],
  (history) => {
    const [a, b] = history.rounds.slice(-2)
    return a?.opponent === DEFECT && b?.opponent === DEFECT ? DEFECT : COOPERATE
  },
)

/** Bir kez ihanet edeni sonsuza dek cezalandırır. Affetmez. */
export const grudger = defineStrategy('grudger', ['nice', 'retaliatory'], (history) =>
  history.rounds.some((round) => round.opponent === DEFECT) ? DEFECT : COOPERATE,
)

/** Yazı-tura. Karşılaştırma için taban çizgisi. */
export const random = defineStrategy('random', ['random', 'aggressive'], (_history, rng) =>
  rng() < 0.5 ? COOPERATE : DEFECT,
)

/**
 * Pavlov (kazanırsan kal, kaybedersen değiş).
 *
 * Son turda "iyi" bir sonuç aldıysa (karşılıklı işbirliği ya da rakibi sömürme)
 * aynı hamlede kalır, aksi hâlde değiştirir. Gürültüden kendini toparlayabilmesi
 * onu TFT'den ayırır: karşılıklı ihanet döngüsüne saplanmaz.
 */
export const pavlov = defineStrategy(
  'pavlov',
  ['nice', 'retaliatory', 'forgiving'],
  (history) => {
    const last = lastRound(history)
    if (!last) return COOPERATE
    const won = last.opponent === COOPERATE
    return won ? last.self : flip(last.self)
  },
)

/** TFT gibi ama ihanetlerin bir kısmını affeder — gürültüyü kırmak için. */
export const generousTitForTat = defineStrategy(
  'generousTitForTat',
  ['nice', 'retaliatory', 'forgiving'],
  (history, rng) => {
    const last = lastRound(history)
    if (!last) return COOPERATE
    if (last.opponent === COOPERATE) return COOPERATE
    return rng() < 0.1 ? COOPERATE : DEFECT
  },
)

/** Sırayla işbirliği ve ihanet. Öngörülebilirliğin bedelini gösterir. */
export const alternator = defineStrategy('alternator', ['aggressive'], (history) =>
  history.rounds.length % 2 === 0 ? COOPERATE : DEFECT,
)

function flip(move: BinaryMove): BinaryMove {
  return move === COOPERATE ? DEFECT : COOPERATE
}

export const strategyLibrary: readonly Strategy[] = [
  titForTat,
  alwaysCooperate,
  alwaysDefect,
  grudger,
  pavlov,
  titForTwoTats,
  generousTitForTat,
  suspiciousTitForTat,
  alternator,
  random,
]

export function findStrategy(id: string): Strategy | undefined {
  return strategyLibrary.find((strategy) => strategy.id === id)
}
