import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useI18n } from '@/i18n'
import { useSettingsStore } from '@/state/settingsStore'
import { Header } from './Header'

/**
 * Uygulama iskeleti.
 *
 * Tema sınıfını ve `<html lang>` özniteliğini burada senkronize ediyoruz:
 * `lang` doğru olmazsa ekran okuyucular metni yanlış telaffuz eder ve
 * tarayıcının tireleme/yazım denetimi yanlış dile göre çalışır.
 */
export function Layout() {
  const theme = useSettingsStore((s) => s.theme)
  const { lang, t } = useI18n()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.app.title
  }, [lang, t.app.title])

  return (
    <div className="flex min-h-screen flex-col">
      {/* Klavyeyle gezinenler her sayfada menüyü baştan geçmek zorunda kalmasın;
          yalnızca odaklanınca görünür. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white dark:focus:bg-slate-100 dark:focus:text-slate-900"
      >
        {t.common.skipToContent}
      </a>

      <Header />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {t.app.tagline}
      </footer>
    </div>
  )
}
