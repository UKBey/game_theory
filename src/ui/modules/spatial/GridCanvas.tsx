import { useEffect, useRef } from 'react'
import type { Frame } from '@/engine/spatial/types'
import { paintFrame } from './painting'

/**
 * Izgarayı çizer.
 *
 * Canvas tam olarak ızgara boyutundadır (ör. 100×100 piksel) ve CSS ile
 * büyütülür. Hücre başına dikdörtgen çizmek yerine tek `putImageData` çağrısı
 * yapmak, 40.000 hücrede bile kare başına tek işlem demektir.
 */
export function GridCanvas({ frame, label }: { frame: Frame | null; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !frame) return

    const size = Math.round(Math.sqrt(frame.grid.length))
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size
      canvas.height = size
    }

    const context = canvas.getContext('2d')
    if (!context) return

    const image = context.createImageData(size, size)
    paintFrame(frame, image.data)
    context.putImageData(image, 0, 0)
  }, [frame])

  return (
    <canvas
      ref={canvasRef}
      // Canvas içeriği ekran okuyucuya görünmez; durumu metinle bildiriyoruz.
      role="img"
      aria-label={label}
      // `pixelated`: hücreler keskin kareler olarak büyüsün, bulanıklaşmasın.
      className="aspect-square w-full rounded-xl bg-slate-200 [image-rendering:pixelated] dark:bg-slate-800"
    />
  )
}
