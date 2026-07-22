import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { I18nProvider } from '@/i18n'
import { prisonersDilemma } from '@/engine/games/classic'
import { decodeState, STATE_PARAM } from '@/lib/urlState'
import { useSettingsStore } from '@/state/settingsStore'
import { HomePage } from './HomePage'

function renderPage() {
  return render(
    <MemoryRouter>
      <I18nProvider>
        <HomePage />
      </I18nProvider>
    </MemoryRouter>,
  )
}

describe('HomePage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
  })

  it('tüm anlatım bölümlerini sırayla gösterir', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Oyun teorisi nedir?' })).toBeInTheDocument()
    for (const heading of [
      'Her şeyin altındaki tek fikir',
      'Bir tanesini sen oyna',
      'Bilmeye değer beş kelime',
      'Aynı durum, dört farklı soru',
      'Bunlarla zaten karşılaştın',
      'Kendin dene',
    ]) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }
  })

  it('dört modülün de bağlantısı var', () => {
    renderPage()
    const tools = screen.getByRole('heading', { name: 'Kendin dene' }).closest('section')!

    expect(within(tools).getByRole('link', { name: /Matris Oyunları/ })).toBeInTheDocument()
    expect(within(tools).getByRole('link', { name: /Yinelenen Turnuva/ })).toBeInTheDocument()
    expect(within(tools).getByRole('link', { name: /Uzamsal Oyunlar/ })).toBeInTheDocument()
    expect(within(tools).getByRole('link', { name: /Evrimsel Dinamik/ })).toBeInTheDocument()
  })

  it('dil değişince içerik İngilizceye döner', () => {
    useSettingsStore.setState({ language: 'en' })
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'What is game theory?' })).toBeInTheDocument()
  })
})

describe('etkileşimli ikilem demosu', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
  })

  it('seçim yapılmadan sonuç gösterilmez', () => {
    renderPage()
    expect(screen.queryByText('Şimdi seçiminin ne getirdiğine bak')).not.toBeInTheDocument()
  })

  it('seçimden sonra iki rakip senaryosunu da karşılaştırır', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Fiyatı yüksek tut' }))

    expect(screen.getByText('Şimdi seçiminin ne getirdiğine bak')).toBeInTheDocument()
    expect(screen.getByText('O fiyatı yüksek tutarsa')).toBeInTheDocument()
    expect(screen.getByText('O fiyatı kırarsa')).toBeInTheDocument()
  })

  it('her iki senaryoda da kırmayı daha iyi seçenek olarak işaretler', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Fiyatı yüksek tut' }))

    // Baskınlığın görsel kanıtı: iki panelde de kazanan satır "kır" olmalı.
    // Rakip yüksek tutarsa 5 > 3, kırarsa 1 > 0 — matristen geliyor.
    const keepHighPanel = screen.getByText('O fiyatı yüksek tutarsa').closest('div')!
    expect(within(keepHighPanel).getByText('5 puan')).toBeInTheDocument()

    const cutPanel = screen.getByText('O fiyatı kırarsa').closest('div')!
    expect(within(cutPanel).getByText('1 puan')).toBeInTheDocument()
  })

  it('gösterilen sayılar Mahkumun İkilemi matrisiyle tutarlı', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByRole('button', { name: 'Fiyatı kır' }))

    // Demo kendi sayılarını uydurmuyor; motorun matrisinden okuyor.
    const matrix = prisonersDilemma.matrix
    expect(screen.getByText(`${matrix[0]![0]!.row} puan`)).toBeInTheDocument()
    expect(screen.getByText(`${matrix[1]![0]!.row} puan`)).toBeInTheDocument()
  })

  it('tuzak ancak kullanıcı sorduktan sonra açılır', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Fiyatı kır' }))
    // Önce kişi "kırmak mantıklı" sonucuna kendi varmalı; paradoks sonra gelir.
    expect(screen.queryByText('İşte tuzak')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Peki sorun nerede/ }))

    expect(screen.getByText('İşte tuzak')).toBeInTheDocument()
    expect(screen.getByText(/Mahkumun İkilemi denir/)).toBeInTheDocument()
  })

  it('diğer seçenek denenince açıklama yeniden gizlenir', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Fiyatı kır' }))
    await user.click(screen.getByRole('button', { name: /Peki sorun nerede/ }))
    await user.click(screen.getByRole('button', { name: 'Diğer seçeneği dene' }))

    expect(screen.queryByText('İşte tuzak')).not.toBeInTheDocument()
    // Karşılaştırma kalır, ama artık diğer seçim işaretli.
    expect(screen.getByRole('button', { name: 'Fiyatı yüksek tut' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('matris aracına aynı oyunu taşıyan bir bağlantı sunar', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Fiyatı kır' }))
    await user.click(screen.getByRole('button', { name: /Peki sorun nerede/ }))

    const link = screen.getByRole('link', { name: /matris aracında aç/i })
    const url = new URL(link.getAttribute('href')!, 'https://example.com')
    expect(url.pathname).toBe('/matrix')
    expect(decodeState(url.searchParams.get(STATE_PARAM))).toEqual(prisonersDilemma)
  })
})
