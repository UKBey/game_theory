import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider } from '@/i18n'
import { COOPERATE } from '@/engine/core/types'
import { runTournament } from '@/engine/tournament/tournament'
import { compileRuleStrategy } from '@/engine/rules/interpreter'
import { findStrategy, strategyLibrary } from '@/engine/strategies/library'
import { useSettingsStore } from '@/state/settingsStore'
import { useTournamentStore } from '@/state/tournamentStore'
import type { TournamentConfig } from '@/workers/tournamentClient'
import { TournamentModule } from './TournamentModule'

/**
 * Web Worker jsdom'da yok; istemciyi turnuvayı senkron çalıştıran bir sahteyle
 * değiştiriyoruz. Motorun kendisi gerçek — yani test hem UI bağlantısını hem de
 * gerçek sonuçların ekrana doğru yansıdığını doğruluyor.
 */
vi.mock('@/workers/tournamentClient', async () => {
  const actual = await vi.importActual<typeof import('@/workers/tournamentClient')>(
    '@/workers/tournamentClient',
  )
  return {
    ...actual,
    startTournament: (config: TournamentConfig) => ({
      promise: Promise.resolve(
        runTournament(
          [
            ...config.builtInIds.map((id) => findStrategy(id)!),
            ...config.customStrategies.map(compileRuleStrategy),
          ],
          config.options,
        ),
      ),
      cancel: () => {},
    }),
  }
})

function renderModule() {
  return render(
    <I18nProvider>
      <TournamentModule />
    </I18nProvider>,
  )
}

describe('TournamentModule', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    useTournamentStore.setState({
      selectedIds: strategyLibrary.map((strategy) => strategy.id),
      customStrategies: [],
      rounds: 50,
      repetitions: 1,
      noise: 0,
      seed: 42,
      includeSelfPlay: true,
      status: { kind: 'idle' },
      result: null,
    })
  })

  it('turnuvayı çalıştırıp sıralamayı gösterir', async () => {
    const user = userEvent.setup()
    renderModule()

    expect(screen.getByText(/Sıralamayı görmek için/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Turnuvayı çalıştır' }))

    await waitFor(() => expect(screen.getByText('Sonuçlar')).toBeInTheDocument())

    // Tam kütüphanede Axelrod'un sonucu çıkar: Kısasa Kısas birinci olur.
    const table = screen.getAllByRole('table')[0]!
    const firstRow = within(table).getAllByRole('row')[1]!
    expect(within(firstRow).getByText('Kısasa Kısas')).toBeInTheDocument()
  })

  it('strateji kartı gizli checkbox ile erişilebilir kalır ve seçim değiştirir', async () => {
    const user = userEvent.setup()
    useTournamentStore.setState({ selectedIds: ['titForTat'] })
    renderModule()

    // Görünen kutu özel çizilmiş olsa da altında gerçek bir checkbox var.
    const tft = screen.getByRole('checkbox', { name: /^Kısasa Kısas/ })
    expect(tft).toBeChecked()

    await user.click(tft)
    expect(useTournamentStore.getState().selectedIds).not.toContain('titForTat')
  })

  it('karakter rozetleri gösterilir', () => {
    useTournamentStore.setState({ selectedIds: ['titForTat'] })
    renderModule()

    // Kısasa Kısas kibar, misilleme yapan ve affedicidir.
    const card = screen.getByRole('checkbox', { name: /^Kısasa Kısas/ }).closest('label')!
    expect(within(card).getByText('Kibar')).toBeInTheDocument()
    expect(within(card).getByText('Misilleme')).toBeInTheDocument()
    expect(within(card).getByText('Affedici')).toBeInTheDocument()

    // Hep İhanet saldırgandır ve kibar değildir.
    const defector = screen.getByRole('checkbox', { name: /^Hep İhanet/ }).closest('label')!
    expect(within(defector).getByText('Saldırgan')).toBeInTheDocument()
    expect(within(defector).queryByText('Kibar')).not.toBeInTheDocument()
  })

  it('seç/temizle düğmesi bağlama göre değişir', async () => {
    const user = userEvent.setup()
    useTournamentStore.setState({ selectedIds: ['titForTat'] })
    renderModule()

    // Hepsi seçili değilken "Tümünü seç" görünür.
    await user.click(screen.getByRole('button', { name: 'Tümünü seç' }))
    expect(useTournamentStore.getState().selectedIds).toHaveLength(strategyLibrary.length)

    // Hepsi seçiliyken aynı yerde "Temizle" görünür.
    await user.click(screen.getByRole('button', { name: 'Temizle' }))
    expect(useTournamentStore.getState().selectedIds).toHaveLength(0)
  })

  it('iki stratejiden azken çalıştırmayı engeller', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: 'Temizle' }))

    expect(screen.getByText('En az iki strateji seç.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Turnuvayı çalıştır' })).toBeDisabled()
  })

  it('aynı tohum aynı sonucu üretir', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: 'Turnuvayı çalıştır' }))
    await waitFor(() => expect(useTournamentStore.getState().result).not.toBeNull())
    const first = useTournamentStore.getState().result

    await user.click(screen.getByRole('button', { name: 'Turnuvayı çalıştır' }))
    await waitFor(() => expect(useTournamentStore.getState().result).not.toBeNull())

    expect(useTournamentStore.getState().result).toEqual(first)
  })

  it('özel strateji turnuvaya katılır ve sonuçlarda adıyla görünür', async () => {
    const user = userEvent.setup()
    useTournamentStore.setState({
      customStrategies: [
        {
          id: 'custom-test',
          name: 'Benim Stratejim',
          rules: [{ id: 'r1', condition: { type: 'always' }, action: 'defect' }],
          fallback: COOPERATE,
        },
      ],
    })
    renderModule()

    await user.click(screen.getByRole('button', { name: 'Turnuvayı çalıştır' }))
    await waitFor(() => expect(screen.getByText('Sonuçlar')).toBeInTheDocument())

    const table = screen.getAllByRole('table')[0]!
    expect(within(table).getByText('Benim Stratejim')).toBeInTheDocument()
  })
})

describe('RuleEditor', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    useTournamentStore.setState({ customStrategies: [], selectedIds: ['titForTat', 'alwaysDefect'] })
  })

  it('strateji ve kural ekleyip silebilir', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: /Yeni strateji/ }))
    expect(useTournamentStore.getState().customStrategies).toHaveLength(1)
    // Yeni strateji tek varsayılan kuralla gelir.
    expect(useTournamentStore.getState().customStrategies[0]!.rules).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: /Kural ekle/ }))
    expect(useTournamentStore.getState().customStrategies[0]!.rules).toHaveLength(2)

    await user.click(screen.getAllByRole('button', { name: 'Kuralı sil' })[0]!)
    expect(useTournamentStore.getState().customStrategies[0]!.rules).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Stratejiyi sil' }))
    expect(useTournamentStore.getState().customStrategies).toHaveLength(0)
  })

  it('kural sırasını değiştirebilir, uçlarda düğmeler kapalıdır', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: /Yeni strateji/ }))
    await user.click(screen.getByRole('button', { name: /Kural ekle/ }))

    const store = useTournamentStore.getState()
    const [firstRule, secondRule] = store.customStrategies[0]!.rules
    expect(screen.getAllByRole('button', { name: 'Yukarı taşı' })[0]).toBeDisabled()

    await user.click(screen.getAllByRole('button', { name: 'Aşağı taşı' })[0]!)

    const reordered = useTournamentStore.getState().customStrategies[0]!.rules
    expect(reordered[0]!.id).toBe(secondRule!.id)
    expect(reordered[1]!.id).toBe(firstRule!.id)
  })

  it('koşul tipi değişince parametreler varsayılana sıfırlanır', async () => {
    const user = userEvent.setup()
    renderModule()

    await user.click(screen.getByRole('button', { name: /Yeni strateji/ }))

    // Varsayılan kural "rakibin son hamlesi ihanetse"; tur numarasına çeviriyoruz.
    const conditionSelect = screen.getAllByRole('combobox')[0]!
    await user.selectOptions(conditionSelect, 'roundAtLeast')

    const condition = useTournamentStore.getState().customStrategies[0]!.rules[0]!.condition
    expect(condition).toEqual({ type: 'roundAtLeast', round: 10 })
  })
})
