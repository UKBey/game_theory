/**
 * Simetrik evrimsel oyunlar.
 *
 * Replikatör dinamiği simetrik oyun gerektirir: her iki taraf da aynı strateji
 * kümesinden seçer. Bu yüzden burada `NormalFormGame` yerine tek bir sayı
 * matrisi tutuluyor — `payoff[i][j]`, i oynayan bireyin j oynayan birine karşı
 * getirisidir.
 */
export interface EvolutionaryGame {
  readonly id: string
  readonly nameKey: string
  readonly descriptionKey: string
  /** Strateji adlarının çeviri anahtarları. */
  readonly strategyKeys: readonly string[]
  readonly payoff: readonly (readonly number[])[]
}

/** Mahkumun İkilemi — ihanet tek ESS'tir; işbirliği yapısal olarak korunamaz. */
export const evolutionaryPrisonersDilemma: EvolutionaryGame = {
  id: 'prisoners-dilemma',
  nameKey: 'games.prisonersDilemma',
  descriptionKey: 'evolution.games.prisonersDilemma',
  strategyKeys: ['moves.cooperate', 'moves.defect'],
  payoff: [
    [3, 0],
    [5, 1],
  ],
}

/**
 * Şahin-Güvercin — evrimsel oyun teorisinin ders kitabı örneği.
 *
 * Değer 2, çatışma bedeli 4: iki şahin karşılaşınca ortalama (2−4)/2 = −1 alır.
 * Ne saf şahin ne saf güvercin kararlıdır; popülasyon karma bir orana yerleşir.
 */
export const hawkDove: EvolutionaryGame = {
  id: 'hawk-dove',
  nameKey: 'evolution.games.hawkDoveName',
  descriptionKey: 'evolution.games.hawkDove',
  strategyKeys: ['evolution.moves.hawk', 'evolution.moves.dove'],
  payoff: [
    [-1, 2],
    [0, 1],
  ],
}

/** Geyik Avı — iki saf ESS; içsel denge bir *eşiktir*, kararlı değildir. */
export const evolutionaryStagHunt: EvolutionaryGame = {
  id: 'stag-hunt',
  nameKey: 'games.stagHunt',
  descriptionKey: 'evolution.games.stagHunt',
  strategyKeys: ['moves.stag', 'moves.hare'],
  payoff: [
    [4, 0],
    [3, 3],
  ],
}

/**
 * Taş-Kağıt-Makas — hiçbir ESS yoktur.
 *
 * Popülasyon bir dengeye yerleşmez, sonsuza dek döner. Replikatör dinamiğinin
 * "her şey bir dengeye gider" sezgisini kıran en net örnek.
 */
export const rockPaperScissors: EvolutionaryGame = {
  id: 'rock-paper-scissors',
  nameKey: 'evolution.games.rockPaperScissorsName',
  descriptionKey: 'evolution.games.rockPaperScissors',
  strategyKeys: ['evolution.moves.rock', 'evolution.moves.paper', 'evolution.moves.scissors'],
  payoff: [
    [0, -1, 1],
    [1, 0, -1],
    [-1, 1, 0],
  ],
}

export const evolutionaryGames: readonly EvolutionaryGame[] = [
  hawkDove,
  evolutionaryPrisonersDilemma,
  evolutionaryStagHunt,
  rockPaperScissors,
]

export function findEvolutionaryGame(id: string): EvolutionaryGame | undefined {
  return evolutionaryGames.find((game) => game.id === id)
}
