/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages alt yolda sunuyor; yerel geliştirmede kök kalır.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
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
