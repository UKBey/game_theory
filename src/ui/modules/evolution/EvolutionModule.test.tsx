import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider } from '@/i18n'
import { useEvolutionStore } from '@/state/evolutionStore'
import { useSettingsStore } from '@/state/settingsStore'
import { EvolutionModule } from './EvolutionModule'

function renderModule() {
  return render(
    <I18nProvider>
      <EvolutionModule />
    </I18nProvider>,
  )
}

describe('EvolutionModule', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    useEvolutionStore.setState({
      source: 'game',
      gameId: 'hawk-dove',
      strategyIds: ['titForTat', 'alwaysCooperate', 'alwaysDefect'],
      shares: [0.2, 0.8],
      duration: 60,
      rounds: 200,
      noise: 0,
    })
  })

  it('Şahin-Güvercin: karma dengeye oturur ve karma ESS bildirilir', () => {
    renderModule()

    // v/c = 1/2 → şahin payı %50'de dengelenir.
    expect(screen.getByText(/Şahin payı 50% değerine oturur/)).toBeInTheDocument()
    expect(screen.getByText(/evrimsel olarak kararlı değil/)).toBeInTheDocument()
  })

  it('oyun değişince açıklama ve ESS analizi güncellenir', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.selectOptions(screen.getByLabelText('Oyun'), 'prisoners-dilemma')

    expect(screen.getByText(/İhanet evrimsel olarak kararlı/)).toBeInTheDocument()
    expect(screen.getByText(/İhanet her şeye karşı daha çok kazandırır/)).toBeInTheDocument()
  })

  it('Geyik Avı: iki saf ESS ve kararsız eşik bildirilir', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.selectOptions(screen.getByLabelText('Oyun'), 'stag-hunt')

    expect(screen.getByText(/Geyik evrimsel olarak kararlı/)).toBeInTheDocument()
    expect(screen.getByText(/Tavşan evrimsel olarak kararlı/)).toBeInTheDocument()
    expect(screen.getByText(/75% Geyik bir eşik/)).toBeInTheDocument()
  })

  it('Taş-Kağıt-Makas: ESS yok ve paylar üçe uyumlanır', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.selectOptions(screen.getByLabelText('Oyun'), 'rock-paper-scissors')

    expect(screen.getByText(/Hiçbir strateji tek başına/)).toBeInTheDocument()
    // Strateji sayısı değişince başlangıç payları da yeniden dağıtılmalı.
    expect(useEvolutionStore.getState().shares).toHaveLength(3)
  })

  it('Mahkumun İkilemi: işbirliği tükenir', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.selectOptions(screen.getByLabelText('Oyun'), 'prisoners-dilemma')

    const legend = screen.getByText('İşbirliği').closest('li')!
    expect(within(legend).getByText('Tükendi')).toBeInTheDocument()
  })

  it('ekoloji moduna geçince turnuva stratejileri kullanılır', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: 'Turnuva stratejileri' }))

    expect(screen.getByText(/Turnuva modülündeki stratejiler/)).toBeInTheDocument()
    expect(useEvolutionStore.getState().shares).toHaveLength(3)

    // Ekolojide Kısasa Kısas hayatta kalır, Hep İhanet tükenir.
    const tftLegend = screen.getAllByText('Kısasa Kısas')[0]!.closest('li')!
    expect(within(tftLegend).queryByText('Tükendi')).not.toBeInTheDocument()
  })

  it('strateji listesinde bilgi baloncuğu açıklamayı ve rozetleri gösterir', async () => {
    const user = userEvent.setup()
    renderModule()
    await user.click(screen.getByRole('button', { name: 'Turnuva stratejileri' }))

    // Balon kapalıyken açıklama görünmez.
    expect(screen.queryByText(/rakibin son hamlesini taklit eder/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Kısasa Kısas' }))

    const tooltip = screen.getByRole('tooltip')
    expect(within(tooltip).getByText(/rakibin son hamlesini taklit eder/)).toBeInTheDocument()
    expect(within(tooltip).getByText('Kibar')).toBeInTheDocument()
    expect(within(tooltip).getByText('Affedici')).toBeInTheDocument()
  })

  it('baloncuğa tıklamak stratejiyi seçmez', async () => {
    const user = userEvent.setup()
    renderModule()
    await user.click(screen.getByRole('button', { name: 'Turnuva stratejileri' }))

    const before = useEvolutionStore.getState().strategyIds
    // Düğme etiketin dışında olmalı; içinde olsaydı bu tıklama kutuyu da değiştirirdi.
    await user.click(screen.getByRole('button', { name: 'Kindar' }))

    expect(useEvolutionStore.getState().strategyIds).toEqual(before)
  })

  it('strateji eklenince paylar yeniden dağıtılır', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: 'Turnuva stratejileri' }))
    expect(useEvolutionStore.getState().shares).toHaveLength(3)

    await user.click(screen.getByRole('checkbox', { name: 'Kindar' }))
    expect(useEvolutionStore.getState().shares).toHaveLength(4)
  })

  it('eşitle düğmesi payları eşit dağıtır', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: 'Eşitle' }))
    expect(useEvolutionStore.getState().shares).toEqual([0.5, 0.5])
  })
})
