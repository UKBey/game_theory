import { useMemo, type ReactNode } from 'react'
import { useSettingsStore } from '@/state/settingsStore'
import { dictionaries, fallbackDictionary, resolveKey } from './dictionaries'
import { I18nContext } from './context'

/** Yalnızca bileşen export eder — Fast Refresh'in düzgün çalışması için. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const lang = useSettingsStore((s) => s.language)
  const setLang = useSettingsStore((s) => s.setLanguage)

  const value = useMemo(() => {
    const t = dictionaries[lang] ?? fallbackDictionary
    return { lang, t, setLang, resolve: (key: string) => resolveKey(t, key) }
  }, [lang, setLang])

  return <I18nContext value={value}>{children}</I18nContext>
}
