import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadChunk } from './chunkReload'

/** Yenilemenin gerçekten çağrılıp çağrılmadığını gözlemek için sahte. */
const makeReload = () => vi.fn()

describe('loadChunk', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('başarılı yüklemede modülü döndürür', async () => {
    const reload = makeReload()
    await expect(loadChunk(async () => 'modül', { reload })).resolves.toBe('modül')
    expect(reload).not.toHaveBeenCalled()
  })

  it('parça bulunamazsa sayfayı yeniler', async () => {
    const reload = makeReload()
    const load = () => Promise.reject(new Error('Failed to fetch dynamically imported module'))

    // Yenileme sırasında promise bilerek çözülmez; bileşen "yükleniyor" kalır.
    let settled = false
    void loadChunk(load, { reload }).then(
      () => (settled = true),
      () => (settled = true),
    )
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())
    expect(settled).toBe(false)
  })

  it('yenilemeden sonra ikinci hatada döngüye girmez, hatayı yükseltir', async () => {
    const reload = makeReload()
    const error = new Error('hâlâ yok')

    // İlk hata yenilemeyi tetikler ve bayrağı bırakır.
    void loadChunk(() => Promise.reject(error), { reload })
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())

    // Yenileme sonrası aynı hata: artık sorun eskimiş sürüm değil.
    reload.mockClear()
    await expect(loadChunk(() => Promise.reject(error), { reload })).rejects.toThrow('hâlâ yok')
    expect(reload).not.toHaveBeenCalled()
  })

  it('başarılı yükleme bayrağı temizler, sonraki eskimede tekrar kurtarır', async () => {
    const reload = makeReload()

    void loadChunk(() => Promise.reject(new Error('eski')), { reload })
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())

    // Yenileme işe yaradı: modül geldi.
    await loadChunk(async () => 'ok', { reload })

    // Aylar sonra yeni bir dağıtım olursa kurtarma yeniden devrede olmalı.
    reload.mockClear()
    void loadChunk(() => Promise.reject(new Error('yine eski')), { reload })
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())
  })

  it('sessionStorage erişilemezse yine de yeniler', async () => {
    const reload = makeReload()
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('özel mod')
    })

    void loadChunk(() => Promise.reject(new Error('eski')), { reload })
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())

    spy.mockRestore()
  })
})
