import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider } from '@/i18n'
import { SpatialSimulation } from '@/engine/spatial/simulation'
import type { Frame, SpatialConfig } from '@/engine/spatial/types'
import { useSettingsStore } from '@/state/settingsStore'
import { useSpatialStore } from '@/state/spatialStore'
import { SpatialModule } from './SpatialModule'

/**
 * Worker jsdom'da yok; denetleyiciyi gerçek simülasyonu senkron çalıştıran bir
 * sahteyle değiştiriyoruz. Motor gerçek olduğu için test, arayüzün simülasyona
 * doğru bağlandığını da doğruluyor.
 */
interface MockController {
  simulation: SpatialSimulation | null
  playing: boolean
  disposed: boolean
}

// `vi.hoisted`: mock fabrikası dosya gövdesinden önce çalışır, bu yüzden
// paylaşılan dizi de oraya kadar yukarı taşınmalı.
const { controllers } = vi.hoisted(() => ({ controllers: [] as MockController[] }))

vi.mock('@/workers/spatialClient', async () => {
  const { SpatialSimulation } = await vi.importActual<typeof import('@/engine/spatial/simulation')>(
    '@/engine/spatial/simulation',
  )

  return {
    SpatialController: class {
      simulation: InstanceType<typeof SpatialSimulation> | null = null
      playing = false
      disposed = false
      private readonly onFrame: (frame: Frame) => void

      constructor(onFrame: (frame: Frame) => void) {
        this.onFrame = onFrame
        controllers.push(this as unknown as MockController)
      }

      init(config: SpatialConfig) {
        this.simulation = new SpatialSimulation(config)
        this.onFrame(this.simulation.frame())
      }
      play() {
        this.playing = true
      }
      pause() {
        this.playing = false
      }
      step() {
        this.simulation?.step()
        if (this.simulation) this.onFrame(this.simulation.frame())
      }
      reset(seed?: number) {
        this.simulation?.reset(seed)
        if (this.simulation) this.onFrame(this.simulation.frame())
      }
      dispose() {
        this.disposed = true
      }
    },
  }
})

const latest = () => controllers.at(-1)!

function renderModule() {
  return render(
    <I18nProvider>
      <SpatialModule />
    </I18nProvider>,
  )
}

describe('SpatialModule', () => {
  beforeEach(() => {
    controllers.length = 0
    window.localStorage.clear()
    useSettingsStore.setState({ language: 'tr', theme: 'light' })
    useSpatialStore.setState({
      size: 21,
      neighborhood: 'moore',
      updateRule: 'imitateBest',
      temptation: 1.6,
      initialPattern: 'singleDefector',
      cooperatorRatio: 0.9,
      seed: 42,
      running: false,
      fps: 10,
      generation: 0,
      cooperation: 1,
      history: [],
    })
  })

  it('açılışta simülasyonu kurar ve ilk kareyi gösterir', async () => {
    renderModule()

    await waitFor(() => expect(latest().simulation).not.toBeNull())
    // 21×21 ızgarada tek ihanetçi → işbirliği %99,8.
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
  })

  it('adımla düğmesi bir nesil ilerletir', async () => {
    const user = userEvent.setup()
    renderModule()
    await waitFor(() => expect(latest().simulation).not.toBeNull())

    await user.click(screen.getByRole('button', { name: 'Adımla' }))

    expect(useSpatialStore.getState().generation).toBe(1)
    // Tek ihanetçi yayılmaya başlar, işbirliği düşer.
    expect(useSpatialStore.getState().cooperation).toBeLessThan(1)
  })

  it('oynat/duraklat durumu değiştirir', async () => {
    const user = userEvent.setup()
    renderModule()
    await waitFor(() => expect(latest().simulation).not.toBeNull())

    await user.click(screen.getByRole('button', { name: 'Oynat' }))
    expect(useSpatialStore.getState().running).toBe(true)
    expect(latest().playing).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Duraklat' }))
    expect(useSpatialStore.getState().running).toBe(false)
  })

  it('başa dön nesil sayacını sıfırlar', async () => {
    const user = userEvent.setup()
    renderModule()
    await waitFor(() => expect(latest().simulation).not.toBeNull())

    await user.click(screen.getByRole('button', { name: 'Adımla' }))
    await user.click(screen.getByRole('button', { name: 'Adımla' }))
    expect(useSpatialStore.getState().generation).toBe(2)

    await user.click(screen.getByRole('button', { name: 'Başa dön' }))
    expect(useSpatialStore.getState().generation).toBe(0)
    expect(useSpatialStore.getState().history).toHaveLength(1)
  })

  it('ayar değişince simülasyon yeniden kurulur ve durur', async () => {
    const user = userEvent.setup()
    renderModule()
    await waitFor(() => expect(latest().simulation).not.toBeNull())

    await user.click(screen.getByRole('button', { name: 'Oynat' }))
    expect(useSpatialStore.getState().running).toBe(true)

    await user.selectOptions(screen.getByLabelText('Komşuluk'), 'vonNeumann')

    // Yeni dünya kurulunca çalışma durur ki kullanıcı başlangıcı görebilsin.
    await waitFor(() => expect(useSpatialStore.getState().running).toBe(false))
    expect(useSpatialStore.getState().generation).toBe(0)
  })

  it('rastgele başlangıçta işbirlikçi oranı kaydırıcısı görünür', async () => {
    const user = userEvent.setup()
    renderModule()
    await waitFor(() => expect(latest().simulation).not.toBeNull())

    expect(screen.queryByLabelText(/Başlangıçtaki işbirlikçiler/)).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Başlangıç'), 'random')

    expect(screen.getByLabelText(/Başlangıçtaki işbirlikçiler/)).toBeInTheDocument()
  })

  it('sayfadan ayrılınca worker kapatılır', async () => {
    const { unmount } = renderModule()
    await waitFor(() => expect(latest().simulation).not.toBeNull())

    const controller = latest()
    unmount()
    expect(controller.disposed).toBe(true)
  })
})
