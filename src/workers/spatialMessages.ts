import type { Frame, SpatialConfig } from '@/engine/spatial/types'

/**
 * Uzamsal simülasyonun worker sözleşmesi.
 *
 * Turnuvadan farklı bir model: turnuva "başlat → bekle → sonuç" iken burada
 * worker sürekli çalışır ve nesil nesil kare yayınlar. Ana thread yalnızca
 * gelen kareyi çizer, hesaplama hiçbir zaman arayüzü kilitlemez.
 */
export type SpatialRequest =
  | { readonly type: 'init'; readonly config: SpatialConfig }
  | { readonly type: 'play'; readonly fps: number }
  | { readonly type: 'pause' }
  | { readonly type: 'step' }
  | { readonly type: 'reset'; readonly seed?: number }

export type SpatialResponse =
  | { readonly type: 'frame'; readonly frame: Frame }
  | { readonly type: 'error'; readonly message: string }
