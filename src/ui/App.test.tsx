import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '@/App'
import { useSettingsStore } from '@/state/settingsStore'

/**
 * Faz 0 duman testi: iskeletin uçtan uca ayakta olduğunu doğrular —
 * yönlendirme, i18n ve tema birlikte çalışıyor mu?
 */
describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    // BrowserRouter gerçek window.location'ı okur ve jsdom'da URL testler
    // arasında kalıcıdır — sıfırlanmazsa bir testin gezindiği yol sonrakine sızar.
    window.history.pushState({}, '', '/')
  })

  /** Kart bağlantıları ana içerikte; üst menüde aynı adlar tekrar ettiği için sorguyu daraltıyoruz. */
  const cards = () => within(screen.getByRole('main'))

  it('ana sayfada dört modülün de kartı görünür', () => {
    render(<App />)
    expect(cards().getByRole('link', { name: /Matris Oyunları/ })).toBeInTheDocument()
    expect(cards().getByRole('link', { name: /Yinelenen Turnuva/ })).toBeInTheDocument()
    expect(cards().getByRole('link', { name: /Evrimsel Dinamik/ })).toBeInTheDocument()
    expect(cards().getByRole('link', { name: /Uzamsal Oyunlar/ })).toBeInTheDocument()
  })

  it('modül kartına tıklayınca o modülün sayfasına gider', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Henüz yazılmamış bir modüle gidiyoruz: hayata geçmiş modüller Worker
    // kurduğu için jsdom'da ayrı ayrı mock'lanarak test ediliyorlar.
    await user.click(cards().getByRole('link', { name: /Evrimsel Dinamik/ }))

    expect(screen.getByRole('heading', { level: 1, name: 'Evrimsel Dinamik' })).toBeInTheDocument()
    // "Yakında · Faz 4 için planlandı" tek paragrafta iki metin düğümü olarak
    // duruyor; tam eşleşme yerine kapsayan öğeyi arıyoruz.
    expect(screen.getByText(/Faz 4 için planlandı/)).toBeInTheDocument()
  })

  it('dil değiştirince metinler İngilizceye döner ve <html lang> güncellenir', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(document.documentElement.lang).toBe('tr')

    await user.selectOptions(screen.getByRole('combobox'), 'en')

    expect(cards().getByRole('link', { name: /Spatial Games/ })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('mobil menü açılır ve sayfa değişince kapanır', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Kapalıyken tek gezinme var (masaüstü); açılınca ikincisi eklenir.
    expect(screen.getAllByRole('navigation')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Menüyü aç' }))
    const navs = screen.getAllByRole('navigation')
    expect(navs).toHaveLength(2)

    // Menüden bir modüle gidince menü kendiliğinden kapanmalı.
    await user.click(within(navs[1]!).getByRole('link', { name: /Evrim/ }))
    expect(screen.getAllByRole('navigation')).toHaveLength(1)
  })

  it('tema düğmesi <html> üzerindeki dark sınıfını açıp kapatır', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(document.documentElement).not.toHaveClass('dark')

    await user.click(screen.getByRole('button', { name: 'Koyu temaya geç' }))

    expect(document.documentElement).toHaveClass('dark')
  })
})
