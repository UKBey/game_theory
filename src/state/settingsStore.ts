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

/** Tarayıcı diline göre başlangıç dili; Türkçe değilse İngilizce. */
function systemLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en'
  return navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en'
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
