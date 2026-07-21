import { NavLink } from 'react-router-dom'
import { languageNames, useI18n, type Language } from '@/i18n'
import { useSettingsStore } from '@/state/settingsStore'
import { MODULES } from '@/ui/modules/registry'

function ThemeToggle() {
  const { t } = useI18n()
  const theme = useSettingsStore((s) => s.theme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t.common.lightMode : t.common.darkMode}
      title={isDark ? t.common.lightMode : t.common.darkMode}
      className="rounded-lg p-2 text-lg transition-colors hover:bg-slate-200 dark:hover:bg-slate-800"
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  )
}

function LanguageToggle() {
  const { lang, setLang, t } = useI18n()

  return (
    <label className="flex items-center gap-1.5">
      <span className="sr-only">{t.common.language}</span>
      <select
        value={lang}
        onChange={(event) => setLang(event.target.value as Language)}
        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-medium transition-colors hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
      >
        {Object.entries(languageNames).map(([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Header() {
  const { t } = useI18n()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 text-lg font-bold">
          <span aria-hidden="true">🎯</span>
          <span className="bg-gradient-to-r from-violet-600 to-sky-500 bg-clip-text text-transparent">
            {t.app.title}
          </span>
        </NavLink>

        <nav aria-label={t.nav.home} className="flex flex-wrap items-center gap-1">
          {MODULES.map((module) => (
            <NavLink
              key={module.path}
              to={module.path}
              className={({ isActive }) =>
                [
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                ].join(' ')
              }
            >
              {t.nav[module.key]}
            </NavLink>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
