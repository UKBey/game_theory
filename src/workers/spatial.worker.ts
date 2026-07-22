import { SpatialSimulation } from '@/engine/spatial/simulation'
import type { SpatialRequest, SpatialResponse } from './spatialMessages'

/**
 * Uzamsal simülasyonu ayrı bir thread'de sürekli çalıştırır.
 *
 * Ana thread'de koşsaydı animasyon ile hesaplama aynı döngüyü paylaşır, ızgara
 * büyüdükçe arayüz takılırdı. Burada worker kendi hızında ilerler; ana thread
 * sadece gelen kareyi çizer.
 */

let simulation: SpatialSimulation | null = null
let timer: ReturnType<typeof setTimeout> | null = null

const post = (message: SpatialResponse) => self.postMessage(message)

function publish(): void {
  if (simulation) post({ type: 'frame', frame: simulation.frame() })
}

function stopLoop(): void {
  if (timer !== null) {
    clearTimeout(timer)
    timer = null
  }
}

function runLoop(fps: number): void {
  stopLoop()
  const interval = Math.max(1, Math.round(1000 / fps))

  const tick = () => {
    if (!simulation) return
    simulation.step()
    publish()
    // setInterval yerine zincirlenmiş setTimeout: bir adım gecikirse kareler
    // birikmez, simülasyon kendi temposunda kalır.
    timer = setTimeout(tick, interval)
  }

  timer = setTimeout(tick, interval)
}

self.onmessage = (event: MessageEvent<SpatialRequest>) => {
  const request = event.data

  try {
    switch (request.type) {
      case 'init':
        stopLoop()
        simulation = new SpatialSimulation(request.config)
        publish()
        break

      case 'play':
        if (simulation) runLoop(request.fps)
        break

      case 'pause':
        stopLoop()
        break

      case 'step':
        stopLoop()
        simulation?.step()
        publish()
        break

      case 'reset':
        stopLoop()
        simulation?.reset(request.seed)
        publish()
        break
    }
  } catch (error) {
    stopLoop()
    post({ type: 'error', message: error instanceof Error ? error.message : String(error) })
  }
}
