import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { languageNames, useI18n, type Language } from '@/i18n'
import { useSettingsStore } from '@/state/settingsStore'
import {
  BrandIcon,
  CloseIcon,
  DarkModeIcon,
  LanguageIcon,
  LightModeIcon,
  MenuIcon,
} from '@/ui/components/icons'
import { IconButton } from '@/ui/components/primitives'
import { cx, selectClass } from '@/ui/components/styles'
import { MODULES } from '@/ui/modules/registry'

function ThemeToggle() {
  const { t } = useI18n()
  const theme = useSettingsStore((s) => s.theme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)
  const isDark = theme === 'dark'
  const Icon = isDark ? LightModeIcon : DarkModeIcon

  return (
    <IconButton label={isDark ? t.common.lightMode : t.common.darkMode} onClick={toggleTheme}>
      <Icon className="size-4.5" />
    </IconButton>
  )
}

function LanguageToggle() {
  const { lang, setLang, t } = useI18n()

  return (
    <div className="relative flex items-center">
      <LanguageIcon className="pointer-events-none absolute start-2 size-4 text-slate-400" />
      <select
        aria-label={t.common.language}
        value={lang}
        onChange={(event) => setLang(event.target.value as Language)}
        className={cx(selectClass, 'ps-7 pe-2 py-2 font-medium')}
      >
        {Object.entries(languageNames).map(([code, name]) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </div>
  )
}

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cx(
    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
  )
}

export function Header() {
  const { t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // Sayfa değişince mobil menü açık kalmamalı.
  useEffect(() => setMenuOpen(false), [location.pathname])

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
        <NavLink to="/" className="flex items-center gap-2 font-bold">
          <BrandIcon className="size-5 text-violet-600 dark:text-violet-400" />
          <span className="hidden sm:inline">{t.app.title}</span>
        </NavLink>

        {/* Masaüstü gezinme */}
        <nav aria-label={t.nav.home} className="hidden items-center gap-1 md:flex">
          {MODULES.map(({ key, path, Icon }) => (
            <NavLink key={path} to={path} className={navLinkClass}>
              <Icon className="size-4" />
              {t.nav[key]}
            </NavLink>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <IconButton
            label={menuOpen ? t.common.closeMenu : t.common.openMenu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="md:hidden"
          >
            {menuOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </IconButton>
        </div>
      </div>

      {/* Mobil gezinme — dar ekranda yatay menü sığmadığı için açılır liste. */}
      {menuOpen && (
        <nav
          aria-label={t.nav.home}
          className="border-t border-slate-200 px-4 py-2 md:hidden dark:border-slate-800"
        >
          <ul className="space-y-1">
            {MODULES.map(({ key, path, Icon }) => (
              <li key={path}>
                <NavLink to={path} className={navLinkClass}>
                  <Icon className="size-4" />
                  {t.nav[key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
