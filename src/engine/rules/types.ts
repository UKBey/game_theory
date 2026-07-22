import type { BinaryMove } from '../core/types'

/**
 * Kural tabanlı strateji şeması.
 *
 * Kullanıcı kod yazmaz; sıralı "eğer → o zaman" kuralları kurar. İlk eşleşen
 * kural kazanır, hiçbiri eşleşmezse `fallback` oynanır. Bu model bilinçli
 * olarak basit tutuldu: JSON olarak serileştirilebilir (URL'de paylaşılabilir)
 * ve rastgele kod çalıştırmadığı için güvenlidir.
 */

export type ConditionType =
  | 'always'
  | 'firstRound'
  | 'opponentLastMove'
  | 'myLastMove'
  | 'opponentDefectedEver'
  | 'opponentDefectedInLast'
  | 'opponentDefectedAllLast'
  | 'opponentDefectRateAtLeast'
  | 'roundAtLeast'
  | 'randomChance'

/**
 * Çalışma zamanı beyaz listeleri.
 *
 * Tipler derlemede siliniyor; URL'den gelen veriyi doğrularken elimizde
 * çalışma zamanında da geçerli bir liste olmalı. UI seçicileri ve paylaşım
 * ayrıştırıcısı aynı listeden beslenir, yeni bir koşul eklenince tek yer değişir.
 */
export const CONDITION_TYPES: readonly ConditionType[] = [
  'always',
  'firstRound',
  'opponentLastMove',
  'myLastMove',
  'opponentDefectedEver',
  'opponentDefectedInLast',
  'opponentDefectedAllLast',
  'opponentDefectRateAtLeast',
  'roundAtLeast',
  'randomChance',
]

export type Condition =
  | { type: 'always' }
  | { type: 'firstRound' }
  | { type: 'opponentLastMove'; move: BinaryMove }
  | { type: 'myLastMove'; move: BinaryMove }
  | { type: 'opponentDefectedEver' }
  /** Son `n` turun en az birinde ihanet ettiyse. */
  | { type: 'opponentDefectedInLast'; n: number }
  /** Son `n` turun hepsinde ihanet ettiyse (tur sayısı yetersizse sağlanmaz). */
  | { type: 'opponentDefectedAllLast'; n: number }
  /** Rakibin ihanet oranı en az `rate` ise (0–1). */
  | { type: 'opponentDefectRateAtLeast'; rate: number }
  /** Tur numarası (1 tabanlı) en az `round` ise. */
  | { type: 'roundAtLeast'; round: number }
  /** `probability` olasılıkla sağlanır (0–1). */
  | { type: 'randomChance'; probability: number }

/**
 * Eylemler yalnızca "işbirliği/ihanet" değil; geçmişe göreli eylemler de var.
 * Bunlar olmadan Tit-for-Tat veya Pavlov gibi klasikler kurallarla ifade edilemezdi.
 */
export type ActionType =
  | 'cooperate'
  | 'defect'
  | 'copyOpponentLast'
  | 'repeatMyLast'
  | 'oppositeOfMyLast'

/** `CONDITION_TYPES` ile aynı gerekçe: doğrulama için çalışma zamanı listesi. */
export const ACTION_TYPES: readonly ActionType[] = [
  'cooperate',
  'defect',
  'copyOpponentLast',
  'repeatMyLast',
  'oppositeOfMyLast',
]

export interface Rule {
  readonly id: string
  readonly condition: Condition
  readonly action: ActionType
}

export interface RuleStrategy {
  readonly id: string
  /** Kullanıcının verdiği ad — çeviri anahtarı değil, doğrudan metin. */
  readonly name: string
  readonly rules: readonly Rule[]
  /** Hiçbir kural eşleşmezse oynanacak hamle. */
  readonly fallback: BinaryMove
}
