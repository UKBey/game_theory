import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider } from '@/i18n'
import { prisonersDilemma } from '@/engine/games/classic'
import { useMatrixStore } from '@/state/matrixStore'
import { useSettingsStore } from '@/state/settingsStore'
import { MatrixModule } from './MatrixModule'

function renderModule() {
  return render(
    <I18nProvider>
      <MatrixModule />
    </I18nProvider>,
  )
}

describe('MatrixModule', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    useMatrixStore.setState({ game: prisonersDilemma })
  })

  it('Mahkumun İkilemi için dengeyi ve verimsizlik uyarısını gösterir', () => {
    renderModule()

    // Tek denge (İhanet, İhanet) — analiz panelinde listelenir.
    expect(screen.getByText('İhanet / İhanet')).toBeInTheDocument()
    // Dengenin Pareto optimal olmaması bu oyunun can alıcı noktası.
    expect(screen.getByText(/denge Pareto optimal değil/)).toBeInTheDocument()
    // Oyun simetrik olduğu için ihanet her iki oyuncu için de kesin baskındır.
    expect(screen.getAllByText('İhanet kesin baskın')).toHaveLength(2)
  })

  it('hazır oyunun mantığını anlatan açıklamayı gösterir, özel oyunda gizler', async () => {
    const user = userEvent.setup()
    renderModule()

    expect(screen.getByText(/İki şüpheli ayrı odalarda sorgulanır/)).toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox'), 'stag-hunt')
    expect(screen.getByText(/Geyiği birlikte avlamak/)).toBeInTheDocument()

    // Kullanıcı matrisi değiştirince oyun "özel" olur; hazır oyunun hikâyesi
    // artık geçerli olmayabilir, bu yüzden açıklama kaybolmalı.
    const cell = screen.getByLabelText('Satır oyuncusu: Geyik / Geyik')
    await user.clear(cell)
    await user.type(cell, '7')

    expect(screen.queryByText(/Geyiği birlikte avlamak/)).not.toBeInTheDocument()
  })

  it('hazır oyun değiştirince analiz güncellenir', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.selectOptions(screen.getByRole('combobox'), 'matching-pennies')

    // Eşleşen Kuruşlar'ın saf dengesi yoktur, karma denge %50-%50'dir.
    expect(screen.getByText(/Saf Nash dengesi yok/)).toBeInTheDocument()
    expect(
      screen.getAllByText((_, node) => node?.textContent?.includes('50%') ?? false).length,
    ).toBeGreaterThan(0)
  })

  it('bir ödemeyi düzenleyince denge yeniden hesaplanır', async () => {
    const user = userEvent.setup()
    renderModule()

    // (İşbirliği, İşbirliği) hücresinde satır oyuncusunun kazancını 3 → 9 yap:
    // ihanet artık baskın olmaktan çıkar, işbirliği de denge hâline gelir.
    const cell = screen.getByLabelText('Satır oyuncusu: İşbirliği / İşbirliği')
    await user.clear(cell)
    await user.type(cell, '9')

    expect(screen.getByText('İşbirliği / İşbirliği')).toBeInTheDocument()
    expect(useMatrixStore.getState().game.id).toBe('custom')
  })

  it('satır ekleyip çıkarabilir, ikinin altına inemez', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: /Satır ekle/ }))
    expect(useMatrixStore.getState().game.matrix).toHaveLength(3)

    const removeRow = screen.getByRole('button', { name: /Satır sil/ })
    await user.click(removeRow)
    expect(useMatrixStore.getState().game.matrix).toHaveLength(2)
    expect(removeRow).toBeDisabled()
  })

  it('3x2 matriste karma dengenin neden hesaplanmadığını açıklar', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: /Satır ekle/ }))

    expect(screen.getByText(/yalnızca 2×2 oyunlar için/)).toBeInTheDocument()
  })

  it('matris hücrelerinde en iyi tepkiler işaretlenir', () => {
    renderModule()
    const table = screen.getByRole('table')

    // Mahkumun İkilemi'nde satır oyuncusu için ihanet her sütunda en iyi tepki.
    const bestCell = within(table).getByLabelText('Satır oyuncusu: İhanet / İşbirliği')
    expect(bestCell).toHaveClass('font-bold')

    const worseCell = within(table).getByLabelText('Satır oyuncusu: İşbirliği / İşbirliği')
    expect(worseCell).not.toHaveClass('font-bold')
  })
})
