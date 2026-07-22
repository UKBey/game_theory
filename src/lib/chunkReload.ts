import { lazy, type ComponentType } from 'react'

/**
 * Yeni dağıtımdan sonra eskiyen sayfayı kurtarır.
 *
 * Modüller tembel yükleniyor ve dosya adları içerik hash'i taşıyor. Yeni bir
 * sürüm yayınlandığında eski parçalar sunucudan silinir; tarayıcıda hâlâ eski
 * `index.html` duruyorsa (açık sekme ya da önbellek), bir modüle geçiş artık var
 * olmayan bir dosyayı ister ve 404 alır. GitHub Pages bulunamayan her yol için
 * SPA geri düşüşünü döndürdüğü için tarayıcı JS beklerken HTML alır ve
 * "Failed to fetch dynamically imported module" hatası çıkar.
 *
 * Çözüm: parça yüklenemezse sayfayı bir kez yenilemek. Yenileme taze HTML
 * getirir, o da güncel hash'leri gösterir. Bayrak `sessionStorage`'da tutuluyor
 * ki gerçek bir ağ arızasında sonsuz yenileme döngüsüne girilmesin.
 */

const RELOAD_KEY = 'gt:chunk-reload'

/** Depolama özel modda erişilemeyebilir; kurtarma buna takılıp kalmamalı. */
function readReloadFlag(): boolean {
  try {
    return sessionStorage.getItem(RELOAD_KEY) === '1'
  } catch {
    return false
  }
}

function writeReloadFlag(value: boolean): void {
  try {
    if (value) sessionStorage.setItem(RELOAD_KEY, '1')
    else sessionStorage.removeItem(RELOAD_KEY)
  } catch {
    // Depolama yoksa yenileme yine de denenir; yalnızca döngü koruması olmaz.
  }
}

export interface LoadChunkOptions {
  /** Testlerde gerçek yenilemeyi devralmak için. */
  reload?: () => void
}

/**
 * Bir parçayı yükler; başarısız olursa sayfayı bir kez yeniler.
 *
 * Yenileme sırasında asla çözülmeyen bir promise döner: bileşen ağacının
 * "yükleniyor" durumunda kalması, sayfa değişirken hata ekranı göstermesinden
 * iyidir.
 */
export async function loadChunk<T>(
  load: () => Promise<T>,
  { reload = () => window.location.reload() }: LoadChunkOptions = {},
): Promise<T> {
  try {
    const module = await load()
    // Başarılı yükleme, önceki kurtarmanın işe yaradığını gösterir.
    writeReloadFlag(false)
    return module
  } catch (error) {
    // Bir kez denedik ve yine olmadıysa sorun eskimiş sürüm değil; hatayı göster.
    if (readReloadFlag()) throw error

    writeReloadFlag(true)
    reload()
    return new Promise<never>(() => {})
  }
}

/**
 * `React.lazy` ile aynı kullanım, üstüne eskimiş sürüm kurtarması.
 *
 * Props alan bileşenler için jenerik gerekirdi; buradaki modüllerin hiçbiri
 * props almadığı için imza sade tutuldu.
 */
export function lazyWithReload(load: () => Promise<{ default: ComponentType }>) {
  return lazy(() => loadChunk(load))
}

/**
 * Vite'ın ön yükleme yardımcısının hatalarını yakalar.
 *
 * Tembel import'lar dışındaki ön yüklemeler (`modulepreload`) de aynı sebeple
 * başarısız olabilir; orada `loadChunk` devrede olmadığı için ayrıca dinliyoruz.
 */
export function installPreloadErrorRecovery(): void {
  window.addEventListener('vite:preloadError', (event) => {
    if (readReloadFlag()) return
    event.preventDefault()
    writeReloadFlag(true)
    window.location.reload()
  })
}
