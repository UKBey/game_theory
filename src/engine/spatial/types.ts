/** Komşuluk tanımı: 4 komşu (kenarlar) ya da 8 komşu (kenarlar + köşeler). */
export type Neighborhood = 'vonNeumann' | 'moore'

/**
 * Bir hücrenin stratejisini nasıl güncellediği.
 *
 * - `imitateBest`: Nowak & May'in özgün kuralı. Komşuluğundaki en yüksek puanlı
 *   hücrenin stratejisini alır. Deterministiktir ve keskin fraktal desenler üretir.
 * - `fermi`: Rastgele bir komşuyla karşılaştırır ve puan farkına bağlı bir
 *   olasılıkla onu taklit eder. Daha gerçekçi, daha yumuşak desenler verir.
 */
export type UpdateRule = 'imitateBest' | 'fermi'

/**
 * Başlangıç dizilimi.
 *
 * `singleDefector` bilinçli olarak var: tamamen işbirlikçi bir ızgaranın ortasına
 * tek bir ihanetçi koymak, Nowak & May'in ünlü simetrik fraktalini üretir.
 */
export type InitialPattern = 'random' | 'singleDefector'

export interface SpatialConfig {
  /** Izgara kenar uzunluğu (size × size hücre). */
  readonly size: number
  readonly neighborhood: Neighborhood
  readonly updateRule: UpdateRule
  /**
   * İhanetin cazibesi (Nowak & May'in `b` parametresi).
   *
   * Ödemeler normalize edilmiştir: karşılıklı işbirliği 1, sömüren `b`,
   * sömürülen 0, karşılıklı ihanet 0. İşbirliğinin hayatta kalıp kalmaması
   * neredeyse tamamen bu tek sayıya bağlıdır.
   */
  readonly temptation: number
  readonly initialPattern: InitialPattern
  /** `random` diziliminde başlangıçtaki işbirlikçi oranı (0–1). */
  readonly cooperatorRatio: number
  readonly seed: number
}

/** Hücre durumları — `BinaryMove` ile aynı kodlama (0 işbirliği, 1 ihanet). */
export const CELL_COOPERATE = 0
export const CELL_DEFECT = 1

/**
 * Bir nesle ait görüntü.
 *
 * `grid` ve `previous` birlikte taşınır çünkü görselleştirme "değişen hücreleri"
 * ayrı renklendirir — desenin nasıl yayıldığı ancak böyle okunabiliyor.
 */
export interface Frame {
  readonly generation: number
  readonly grid: Uint8Array
  readonly previous: Uint8Array
  readonly cooperationRate: number
}
