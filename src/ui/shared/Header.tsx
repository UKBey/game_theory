import { useEffect, useState, type MouseEvent } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { languageNames, useI18n, type Language } from '@/i18n'
import { runThemeTransition } from '@/lib/themeTransition'
import { useSettingsStore } from '@/state/settingsStore'
import {
  BrandIcon,
  CloseIcon,
  DarkModeIcon,
  LightModeIcon,
  MenuIcon,
} from '@/ui/components/icons'
import { IconButton } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'
import { MODULES } from '@/ui/modules/registry'

/** Dil kodlari; iki harf, hem dugmede hem de erisim etiketinde tutarli. */
const LANGUAGE_CODES: Record<Language, string> = { tr: 'TR', en: 'EN' }

function ThemeToggle() {
  const { t } = useI18n()
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  const isDark = theme === 'dark'
  const Icon = isDark ? LightModeIcon : DarkModeIcon

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const next = isDark ? 'light' : 'dark'

    runThemeTransition(
      // Daire dugmenin merkezinden buyusun.
      { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 },
      () => {
        // Sinif dogrudan burada degisiyor: gecisin anlik goruntusu bu geri
        // cagrinin icinde aliniyor, React efektini beklemek gec kalirdi.
        document.documentElement.classList.toggle('dark', next === 'dark')
        setTheme(next)
      },
    )
  }

  return (
    <IconButton label={isDark ? t.common.lightMode : t.common.darkMode} onClick={toggle}>
      <Icon className="size-4.5" />
    </IconButton>
  )
}

/**
 * Dil anahtari.
 *
 * Onceden acilir liste vardi; iki secenek icin hem fazlaydi hem de her
 * tarayicida farkli gorunuyordu. Iki bolmeli anahtar tek tikla gecis sagliyor ve
 * hangi dilde olundugu bakar bakmaz belli oluyor.
 */
function LanguageToggle() {
  const { lang, setLang, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t.common.language}
      className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
    >
      {(Object.keys(LANGUAGE_CODES) as Language[]).map((code) => {
        const active = code === lang
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            // Gorunen metin iki harf; tam ad ekran okuyucu ve ipucu icin.
            aria-label={languageNames[code]}
            title={languageNames[code]}
            className={cx(
              'rounded-md px-2 py-1 text-xs font-semibold transition-colors',
              active
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            {LANGUAGE_CODES[code]}
          </button>
        )
      })}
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
