import type { Frame, SpatialConfig } from '@/engine/spatial/types'
import type { SpatialRequest, SpatialResponse } from './spatialMessages'

/**
 * Uzamsal worker'ın ana thread tarafındaki denetleyicisi.
 *
 * Worker uzun ömürlüdür (turnuvadaki gibi her çalıştırmada yeniden kurulmaz),
 * çünkü simülasyon durumu worker'ın içinde yaşar: oynat/duraklat/adımla
 * komutları aynı simülasyona gider.
 */
export class SpatialController {
  private readonly worker: Worker

  constructor(
    onFrame: (frame: Frame) => void,
    onError?: (message: string) => void,
  ) {
    this.worker = new Worker(new URL('./spatial.worker.ts', import.meta.url), { type: 'module' })

    this.worker.onmessage = (event: MessageEvent<SpatialResponse>) => {
      const message = event.data
      if (message.type === 'frame') onFrame(message.frame)
      else onError?.(message.message)
    }

    this.worker.onerror = (event) => onError?.(event.message || 'Worker hatası')
  }

  private send(request: SpatialRequest): void {
    this.worker.postMessage(request)
  }

  init(config: SpatialConfig): void {
    this.send({ type: 'init', config })
  }

  play(fps: number): void {
    this.send({ type: 'play', fps })
  }

  pause(): void {
    this.send({ type: 'pause' })
  }

  step(): void {
    this.send({ type: 'step' })
  }

  reset(seed?: number): void {
    this.send({ type: 'reset', seed })
  }

  dispose(): void {
    this.worker.terminate()
  }
}
