import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(cleanup)

/**
 * jsdom canvas'ı desteklemez ve `getContext` her çağrıldığında uyarı basar.
 * Uyarılar gerçek hataları gizlediği için minimal bir 2D bağlam sahtesi
 * koyuyoruz — böylece çizim kodu testlerde de baştan sona çalışır.
 */
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function getContext(this: HTMLCanvasElement) {
    return {
      createImageData: (width: number, height: number) => ({
        width,
        height,
        data: new Uint8ClampedArray(width * height * 4),
        colorSpace: 'srgb' as const,
      }),
      putImageData: () => {},
    } as unknown as CanvasRenderingContext2D
  } as unknown as HTMLCanvasElement['getContext']
}
