/**
 * Deney ayarlarının URL'ye kodlanması.
 *
 * Backend olmadığı için "paylaş" özelliği tamamen buna dayanır: simülasyon
 * parametreleri URL'de taşınır, linki açan kişi birebir aynı deneyi görür.
 * (Tekrar üretilebilirliğin diğer yarısı için bkz. `engine/core/rng.ts`.)
 *
 * Faz 5'te UI'ya bağlanacak; altyapı şimdiden burada duruyor çünkü modüllerin
 * durum şekli buna göre serileştirilebilir tutulmalı.
 */

/** URL'de kullanılan sorgu parametresinin adı. */
export const STATE_PARAM = 'x'

/** UTF-8 güvenli base64url kodlama (Türkçe karakterler bozulmasın diye). */
function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '='))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** Bir durum nesnesini URL'de taşınabilir tek bir metne çevirir. */
export function encodeState(state: unknown): string {
  return toBase64Url(JSON.stringify(state))
}

/**
 * URL'den gelen metni çözer. Bozuk/eski bir link uygulamayı çökertmemeli,
 * bu yüzden hata durumunda `null` döner ve çağıran varsayılana düşer.
 */
export function decodeState<T>(encoded: string | null): T | null {
  if (!encoded) return null
  try {
    return JSON.parse(fromBase64Url(encoded)) as T
  } catch {
    return null
  }
}

/** Mevcut sayfanın paylaşılabilir tam adresini üretir. */
export function buildShareUrl(pathname: string, state: unknown, origin: string): string {
  const url = new URL(pathname, origin)
  url.searchParams.set(STATE_PARAM, encodeState(state))
  return url.toString()
}
