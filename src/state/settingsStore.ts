import { create } from 'zustand'
import { persist } from 'zustand/middleware'
// Doğrudan sözlük katmanından: barrel üzerinden alınsaydı provider ↔ store
// arasında döngüsel import oluşurdu.
import type { Language } from '@/i18n/dictionaries'

export type Theme = 'light' | 'dark'

interface SettingsState {
  language: Language
  theme: Theme
  setLanguage: (language: Language) => void
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

/** Tarayıcının sistem tercihine göre başlangıç teması. */
function systemTheme(): Theme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * Tarayıcı diline göre başlangıç dili.
 *
 * Yalnızca ana dil koduna bakılıyor: `de-AT` de `de-DE` de Almanca sayılır.
 * Desteklenmeyen bir dilde İngilizceye düşülür.
 */
function systemLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en'
  const primary = navigator.language?.toLowerCase().split('-')[0]
  return (['tr', 'en', 'de', 'ru'] as const).find((code) => code === primary) ?? 'en'
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: systemLanguage(),
      theme: systemTheme(),
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'gt-settings' },
  ),
)
