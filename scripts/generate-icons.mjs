// Marka ikonunun PNG sürümlerini üretir.
//
// Neden betik: Safari `apple-touch-icon` için SVG kabul etmiyor, Android ana
// ekranı da PNG istiyor. Bir görüntü kütüphanesi eklemek yerine PNG'yi doğrudan
// yazıyoruz — Node'un `zlib`i dışında bağımlılık yok ve ikon birkaç dikdörtgenden
// ibaret olduğu için bu fazlasıyla yeterli.
//
// Kaynak tasarım `public/favicon.svg`; ikisi elle eşlenik tutulur.
// Çalıştırmak için: `make icons`

import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

/** favicon.svg ile aynı renkler ve ölçüler (0–1 birim kare üzerinde). */
const BACKGROUND = [0x0f, 0x17, 0x2a]
const CELLS = [
  { x: 0, y: 0, color: [0x8b, 0x5c, 0xf6] }, // mor  — satır oyuncusu
  { x: 1, y: 0, color: [0x47, 0x55, 0x69] },
  { x: 0, y: 1, color: [0x47, 0x55, 0x69] },
  { x: 1, y: 1, color: [0xf5, 0x9e, 0x0b] }, // kehribar — denge
]
const PADDING = 0.16
const GAP = 0.06
const CELL = (1 - 2 * PADDING - GAP) / 2
const CELL_RADIUS = 0.06
const BG_RADIUS = 0.22

/** Kenarları yumuşatmak için piksel başına örnek sayısı (4x4 = 16 örnek). */
const SAMPLES = 4

/** Nokta, yuvarlatılmış dikdörtgenin içinde mi? */
function insideRoundedRect(px, py, x, y, size, radius) {
  if (px < x || py < y || px > x + size || py > y + size) return false

  // Köşe bölgelerinde yarıçap dairesine olan uzaklığa bakılır; gerisi düz kenar.
  const cx = Math.min(Math.max(px, x + radius), x + size - radius)
  const cy = Math.min(Math.max(py, y + radius), y + size - radius)
  const dx = px - cx
  const dy = py - cy
  return dx * dx + dy * dy <= radius * radius
}

/** İkonu `size × size` RGBA tamponuna çizer. */
function render(size) {
  const pixels = Buffer.alloc(size * size * 4)
  const step = 1 / (size * SAMPLES)

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      // Her piksel için: zemin kapsaması ve hangi hücrenin ne kadar kapladığı.
      let bgCoverage = 0
      const cellCoverage = CELLS.map(() => 0)

      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const ux = (px * SAMPLES + sx + 0.5) * step
          const uy = (py * SAMPLES + sy + 0.5) * step

          if (!insideRoundedRect(ux, uy, 0, 0, 1, BG_RADIUS)) continue
          bgCoverage++

          CELLS.forEach((cell, index) => {
            const x = PADDING + cell.x * (CELL + GAP)
            const y = PADDING + cell.y * (CELL + GAP)
            if (insideRoundedRect(ux, uy, x, y, CELL, CELL_RADIUS)) cellCoverage[index]++
          })
        }
      }

      const total = SAMPLES * SAMPLES
      const offset = (py * size + px) * 4

      if (bgCoverage === 0) continue // tamamen ikon dışı: saydam kalır

      // Zeminden başlayıp hücreleri üstüne karıştır.
      let [r, g, b] = BACKGROUND
      CELLS.forEach((cell, index) => {
        const alpha = cellCoverage[index] / total
        if (alpha === 0) return
        r = r * (1 - alpha) + cell.color[0] * alpha
        g = g * (1 - alpha) + cell.color[1] * alpha
        b = b * (1 - alpha) + cell.color[2] * alpha
      })

      pixels[offset] = Math.round(r)
      pixels[offset + 1] = Math.round(g)
      pixels[offset + 2] = Math.round(b)
      pixels[offset + 3] = Math.round((bgCoverage / total) * 255)
    }
  }

  return pixels
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

function encodePng(size, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit derinliği
  header[9] = 6 // renk tipi: RGBA
  // 10–12: sıkıştırma, filtre ve interlace yöntemleri — hepsi standart 0.

  // Her tarama satırının başına filtre baytı (0 = filtresiz) eklenir.
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const SIZES = [
  { size: 180, name: 'apple-touch-icon.png' }, // iOS ana ekran
  { size: 192, name: 'icon-192.png' }, // Android ana ekran
  { size: 512, name: 'icon-512.png' }, // yükleme ekranı / mağaza
]

mkdirSync(OUT_DIR, { recursive: true })
for (const { size, name } of SIZES) {
  const png = encodePng(size, render(size))
  writeFileSync(join(OUT_DIR, name), png)
  console.log(`${name.padEnd(22)} ${size}x${size}  ${(png.length / 1024).toFixed(1)} kB`)
}
