/**
 * Engine çekirdek tipleri.
 *
 * Bu dosya (ve `engine/` altındaki her şey) saf TypeScript'tir: React, DOM veya
 * herhangi bir tarayıcı API'si import etmez. Bu sayede engine hem doğrudan hem de
 * bir Web Worker içinde çalıştırılabilir ve UI'dan bağımsız test edilebilir.
 */

/** Bir oyuncunun bir turda seçebileceği hamlenin indeksi (0 tabanlı). */
export type MoveIndex = number

/** İki oyunculu bir oyunda taraflar. */
export type PlayerId = 0 | 1

/**
 * Tek bir hücrenin ödemesi: her oyuncunun o sonuçtan aldığı fayda.
 * `payoffs[0]` satır oyuncusunun, `payoffs[1]` sütun oyuncusunun kazancıdır.
 */
export interface PayoffPair {
  readonly row: number
  readonly col: number
}

/**
 * Normal form (matris) oyun tanımı.
 *
 * `matrix[i][j]`, satır oyuncusu `i`. hamleyi ve sütun oyuncusu `j`. hamleyi
 * seçtiğinde ortaya çıkan ödeme çiftidir.
 */
export interface NormalFormGame {
  readonly id: string
  /** Çeviri anahtarı ya da doğrudan görünen ad. */
  readonly nameKey: string
  /** Oyunun mantığını anlatan metnin çeviri anahtarı (hazır oyunlarda dolu). */
  readonly descriptionKey?: string
  /** Satır oyuncusunun hamle etiketleri (çeviri anahtarı). */
  readonly rowMoves: readonly string[]
  /** Sütun oyuncusunun hamle etiketleri (çeviri anahtarı). */
  readonly colMoves: readonly string[]
  readonly matrix: readonly (readonly PayoffPair[])[]
}

/** Yinelenen oyunlarda kullanılan ikili hamle. */
export const COOPERATE = 0
export const DEFECT = 1
export type BinaryMove = typeof COOPERATE | typeof DEFECT

/** Bir turun sonucu: iki oyuncunun hamleleri. */
export interface RoundResult {
  readonly self: BinaryMove
  readonly opponent: BinaryMove
}

/** Bir stratejinin karar verirken görebildiği geçmiş. */
export interface MatchHistory {
  /** Şu ana kadar oynanmış turlar, en eskisi başta. */
  readonly rounds: readonly RoundResult[]
}

/**
 * Yinelenen oyun stratejisi.
 *
 * Saf bir fonksiyon olarak modellenir: aynı geçmiş her zaman aynı kararı verir
 * (rastgele stratejiler `rng` parametresini kullanır). Bu determinizm,
 * simülasyonların tekrar üretilebilir olmasını sağlar.
 */
/**
 * Bir stratejinin davranış karakteri — Axelrod'un turnuva analizinden.
 *
 * Bu etiketler süs değil: Axelrod'un temel bulgusu, kazanan stratejilerin
 * neredeyse hepsinin **kibar** (ilk ihaneti asla yapmayan) olmasıydı.
 * Kullanıcı turnuvayı kurarken bu örüntüyü doğrudan görebilsin diye taşınıyorlar.
 */
export type StrategyTrait =
  /** İlk ihaneti asla yapmaz. */
  | 'nice'
  /** İhanete karşılık verir — sömürülmeye izin vermez. */
  | 'retaliatory'
  /** Cezalandırdıktan sonra işbirliğine dönebilir. */
  | 'forgiving'
  /** Kışkırtılmadan ihanet eder. */
  | 'aggressive'
  /** Kararı rastgeleliğe dayanır. */
  | 'random'

export interface Strategy {
  readonly id: string
  /** Çeviri anahtarı. */
  readonly nameKey: string
  /** Davranış karakteri; kural tabanlı kullanıcı stratejilerinde boştur. */
  readonly traits?: readonly StrategyTrait[]
  readonly decide: (history: MatchHistory, rng: Rng) => BinaryMove
}

/**
 * Tekrar üretilebilir rastgele sayı üreteci.
 * `Math.random` yerine bunu kullanırız ki aynı tohum (seed) aynı sonucu versin.
 */
export type Rng = () => number
