/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * İçerik Güvenliği Politikası (XSS'e karşı derinlemesine savunma).
 *
 * GitHub Pages HTTP başlığı ayarlamaya izin vermediği için politika meta
 * etiketiyle taşınıyor. Yalnızca build çıktısına enjekte edilir: geliştirme
 * modunda React eklentisinin inline ön yükleme betiği var ve 'self' onu kırar.
 *
 * `style-src 'unsafe-inline'`: React bileşenleri (Recharts dahil) satır içi
 * stil kullanıyor; stil enjeksiyonunun riski betik enjeksiyonundan kıyas kabul
 * etmez ölçüde düşük. `frame-ancestors` meta ile taşınamadığı için yok.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages alt yolda sunuyor; yerel geliştirmede kök kalır.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'inject-csp',
      apply: 'build',
      transformIndexHtml: (html) => ({
        html,
        tags: [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
            injectTo: 'head-prepend',
          },
        ],
      }),
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Not: küçük ortak parçaları (`plus.js` gibi 100 baytlık dosyalar) tek bir
  // parçada toplamak denendi ve ölçüldü — ilk yükleme 294 kB/1 istekten
  // 302 kB/3 isteğe çıktığı için geri alındı. Sözlükler ve ikonlar zaten giriş
  // parçasında gerekiyor; onları ayırmak kazanç değil, ek gecikme getiriyor.
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
