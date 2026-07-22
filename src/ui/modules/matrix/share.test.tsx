import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider } from '@/i18n'
import { p } from '@/engine/core/payoff'
import { prisonersDilemma, stagHunt } from '@/engine/games/classic'
import { encodeState, STATE_PARAM } from '@/lib/urlState'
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

/** Adres çubuğunu paylaşılmış bir bağlantı gibi ayarlar. */
function openWithState(state: unknown) {
  window.history.replaceState(null, '', `/matrix?${STATE_PARAM}=${encodeState(state)}`)
}

describe('URL üzerinden paylaşım', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', '/matrix')
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    useMatrixStore.setState({ game: prisonersDilemma })
  })

  it('paylaşılan bağlantıyla açılınca o matris kurulur', () => {
    openWithState(stagHunt)
    renderModule()

    expect(useMatrixStore.getState().game.matrix).toEqual(stagHunt.matrix)
    expect(screen.getByText(/Geyiği birlikte avlamak/)).toBeInTheDocument()
  })

  it('özel matris birebir geri gelir', () => {
    const custom = {
      id: 'custom',
      nameKey: 'matrix.custom',
      rowMoves: ['Sol', 'Sağ'],
      colMoves: ['Üst', 'Alt'],
      matrix: [
        [p(7, 1), p(2, 9)],
        [p(3, 3), p(4, 4)],
      ],
    }
    openWithState(custom)
    renderModule()

    expect(useMatrixStore.getState().game).toEqual(custom)
    expect(screen.getByLabelText('Satır oyuncusu: Sol / Üst')).toHaveValue(7)
  })

  it('bozuk bağlantı uygulamayı çökertmez, varsayılana düşer', () => {
    window.history.replaceState(null, '', `/matrix?${STATE_PARAM}=bu-gecerli-degil!!`)
    renderModule()

    expect(useMatrixStore.getState().game.id).toBe('prisoners-dilemma')
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('geçerli JSON ama anlamsız veri de reddedilir', () => {
    openWithState({ matrix: 'bu bir matris değil', rowMoves: 5 })
    renderModule()
    expect(useMatrixStore.getState().game.id).toBe('prisoners-dilemma')
  })

  it('Paylaş düğmesi bağlantıyı panoya kopyalar ve adres çubuğuna yazar', async () => {
    // userEvent.setup() navigator.clipboard'ı kendi sahtesiyle değiştiriyor;
    // bu yüzden casusu ondan *sonra* kurmak gerekiyor.
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText')

    useMatrixStore.setState({ game: stagHunt })
    renderModule()

    await user.click(screen.getByRole('button', { name: /Paylaş/ }))

    expect(writeText).toHaveBeenCalledOnce()
    const copied = writeText.mock.calls[0]![0] as string
    expect(copied).toContain(`${STATE_PARAM}=`)
    // Adres çubuğu da güncellenmeli: kullanıcı bağlantıyı oradan da alabilsin.
    expect(window.location.search).toContain(`${STATE_PARAM}=`)

    expect(await screen.findByText('Bağlantı kopyalandı')).toBeInTheDocument()
  })

  it('pano yoksa kullanıcıya bağlantının adres çubuğunda olduğu söylenir', async () => {
    const user = userEvent.setup()
    // Güvenli olmayan bağlamda (http) tarayıcı panoyu hiç sunmaz.
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })

    renderModule()
    await user.click(screen.getByRole('button', { name: /Paylaş/ }))

    expect(await screen.findByText(/adres çubuğunda/)).toBeInTheDocument()
    if (original) Object.defineProperty(navigator, 'clipboard', original)
  })
})
