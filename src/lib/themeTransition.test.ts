import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { runThemeTransition } from './themeTransition'

/**
 * Sahte geçiş: gerçek `ViewTransition` daha fazla alan taşıyor ama kod yalnızca
 * `ready`'yi kullanıyor, o yüzden testte bu kadarı yetiyor.
 */
const fakeTransition = (ready: Promise<void>) =>
  ((callback: () => void) => {
    // Tarayıcı geri çağrıyı anlık görüntüler arasında çalıştırır.
    callback()
    return { ready }
  }) as unknown as Document['startViewTransition']

// Yerleşik tipte özellik zorunlu; kesişimle isteğe bağlı yapılamadığı için
// yalnızca bu alanı taşıyan bir görünüm üzerinden yazıyoruz.
const doc = document as unknown as {
  startViewTransition?: Document['startViewTransition']
}
const origin = { x: 100, y: 50 }

/** `prefers-reduced-motion` sorgusunu istenen sonuca sabitler. */
function stubReducedMotion(reduced: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduced && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

describe('runThemeTransition', () => {
  beforeEach(() => stubReducedMotion(false))

  afterEach(() => {
    // Yerleşik tipte zorunlu göründüğü için `delete` yerine sıfırlıyoruz;
    // kodun çalışma zamanı kontrolü bunu "desteklenmiyor" olarak görür.
    doc.startViewTransition = undefined
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('API desteklenmiyorsa temayı doğrudan uygular', () => {
    // jsdom bu API'yi sunmuyor — eski tarayıcıların durumu da bu.
    const apply = vi.fn()
    runThemeTransition(origin, apply)
    expect(apply).toHaveBeenCalledOnce()
  })

  it('hareket azaltma isteniyorsa geçişi atlar ama temayı yine değiştirir', () => {
    stubReducedMotion(true)
    const startViewTransition = vi.fn() as unknown as Document['startViewTransition']
    doc.startViewTransition = startViewTransition

    const apply = vi.fn()
    runThemeTransition(origin, apply)

    expect(apply).toHaveBeenCalledOnce()
    expect(startViewTransition).not.toHaveBeenCalled()
  })

  it('destekleniyorsa temayı geçişin içinde uygular', () => {
    const apply = vi.fn()
    doc.startViewTransition = fakeTransition(Promise.resolve())

    runThemeTransition(origin, apply)
    expect(apply).toHaveBeenCalledOnce()
  })

  it('daireyi tıklama noktasından en uzak köşeye kadar büyütür', async () => {
    // jsdom Web Animations API'sini uygulamıyor; özelliği kendimiz tanımlıyoruz.
    const animate = vi.fn()
    Object.defineProperty(document.documentElement, 'animate', {
      value: animate,
      configurable: true,
    })

    doc.startViewTransition = fakeTransition(Promise.resolve())

    runThemeTransition({ x: 0, y: 0 }, vi.fn())
    await vi.waitFor(() => expect(animate).toHaveBeenCalledOnce())

    const [keyframes] = animate.mock.calls[0]!
    const [from, to] = (keyframes as { clipPath: string[] }).clipPath
    expect(from).toBe('circle(0px at 0px 0px)')
    // Sol üst köşeden başlayan daire, sağ alt köşeye ulaşmalı.
    const expected = Math.hypot(window.innerWidth, window.innerHeight)
    expect(to).toBe(`circle(${expected}px at 0px 0px)`)
  })

  it('geçiş yarıda kesilirse hata yükseltmez', async () => {
    doc.startViewTransition = fakeTransition(Promise.reject(new Error('kesildi')))

    // Arka arkaya tıklamada tarayıcı önceki geçişi iptal eder; bu bir hata değil.
    expect(() => runThemeTransition(origin, vi.fn())).not.toThrow()
    await vi.waitFor(() => expect(true).toBe(true))
  })
})
