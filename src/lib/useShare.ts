import { useCallback, useEffect, useRef, useState } from 'react'
import { buildShareUrl, decodeState, STATE_PARAM } from './urlState'

/**
 * Deney durumunun URL üzerinden paylaşılması.
 *
 * Backend olmadığı için "paylaş" tamamen adres çubuğuna dayanır: durum kodlanıp
 * sorgu parametresine yazılır, linki açan kişi birebir aynı deneyi görür.
 * (Simülasyonların tekrar üretilebilirliği tohumlanabilir RNG'den geliyor —
 * bkz. `engine/core/rng.ts`.)
 */

export type ShareStatus = 'idle' | 'copied' | 'failed'

/**
 * Sayfa açılırken URL'deki durumu bir kez uygular.
 *
 * `apply` her render'da yeniden oluşan bir fonksiyon olabilir; ref'te tutup
 * efekti yalnızca ilk mount'ta çalıştırıyoruz, yoksa kullanıcının yaptığı
 * değişiklikler sürekli URL'deki başlangıç durumuna geri ezilirdi.
 */
export function useUrlStateOnMount<T>(apply: (state: T) => void): void {
  const applyRef = useRef(apply)
  applyRef.current = apply

  useEffect(() => {
    const encoded = new URLSearchParams(window.location.search).get(STATE_PARAM)
    const state = decodeState<T>(encoded)
    if (state !== null) applyRef.current(state)
  }, [])
}

/**
 * Paylaşılabilir bağlantı üretir, panoya kopyalar ve adres çubuğunu günceller.
 *
 * Adres çubuğunu da güncellemek bilinçli: kullanıcı bağlantıyı panodan değil
 * tarayıcıdan almak isterse orada hazır durur.
 */
export function useShare(buildState: () => unknown) {
  const [status, setStatus] = useState<ShareStatus>('idle')
  const buildRef = useRef(buildState)
  buildRef.current = buildState

  const share = useCallback(async () => {
    const url = buildShareUrl(window.location.pathname, buildRef.current(), window.location.origin)
    window.history.replaceState(null, '', url)

    try {
      // Pano API'si güvenli olmayan bağlamda (http) ya da izin verilmediğinde yok.
      if (!navigator.clipboard) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      // Kopyalanamasa bile adres çubuğunda duruyor; kullanıcıya bunu söylüyoruz.
      setStatus('failed')
    }
  }, [])

  // Geri bildirim kalıcı olmasın.
  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 2500)
    return () => clearTimeout(timer)
  }, [status])

  return { share, status }
}

/** Bilinmeyen bir değerin düz nesne olup olmadığı — URL'den gelen veriyi doğrularken. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Sayı alanını sınırlar içinde kabul eder, aksi hâlde yedeği döner. */
export function numberIn(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
    ? value
    : fallback
}

/** Yalnızca izin verilen değerlerden birini kabul eder. */
export function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback
}

/** Metin dizisini süzer; bilinmeyen kimlikler sessizce atılır. */
export function stringsFrom(value: unknown, allowed?: readonly string[]): string[] | null {
  if (!Array.isArray(value)) return null
  const strings = value.filter((item): item is string => typeof item === 'string')
  return allowed ? strings.filter((item) => allowed.includes(item)) : strings
}
