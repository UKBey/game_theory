import { createContext, use } from 'react'
import type { Dictionary } from './en'
import type { Language } from './dictionaries'

export interface I18nValue {
  lang: Language
  /** Sözlüğün kendisi; `t.nav.home` şeklinde kullanılır (tam tip güvenli). */
  t: Dictionary
  setLang: (lang: Language) => void
  /** `'moves.cooperate'` gibi bir anahtarı aktif dilde metne çevirir. */
  resolve: (key: string) => string
}

export const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const value = use(I18nContext)
  if (!value) {
    throw new Error('useI18n, I18nProvider içinde kullanılmalı')
  }
  return value
}
