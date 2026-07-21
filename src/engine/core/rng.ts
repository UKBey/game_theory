import type { Rng } from './types'

/**
 * Tohumlanabilir (seedable) rastgele sayı üreteci — mulberry32.
 *
 * `Math.random` tohumlanamaz, bu yüzden simülasyonlar tekrar üretilemez olurdu.
 * Aynı tohum daima aynı diziyi ürettiği için bir turnuva sonucu paylaşıldığında
 * karşı taraf birebir aynı sonucu görebilir (URL tabanlı paylaşımın önkoşulu).
 */
export function createRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Metin bir tohumu 32-bit sayıya çevirir (kullanıcı "deney adı" girebilsin diye). */
export function hashSeed(text: string): number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}
