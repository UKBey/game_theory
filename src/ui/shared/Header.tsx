import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { languageCodes, languageNames, languageOrder, useI18n, type Language } from '@/i18n'
import { runThemeTransition } from '@/lib/themeTransition'
import { useSettingsStore } from '@/state/settingsStore'
import {
  BrandIcon,
  CheckIcon,
  CloseIcon,
  DarkModeIcon,
  ExpandIcon,
  LanguageIcon,
  LightModeIcon,
  MenuIcon,
} from '@/ui/components/icons'
import { IconButton } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'
import { MODULES } from '@/ui/modules/registry'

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
 * Dil seçici.
 *
 * İki dil varken yan yana iki düğme yetiyordu; dört dille bu, başlığın dar
 * ekrandaki yerini yiyor. Açılır menü sabit genişlikte kalıyor ve dil sayısı
 * arttıkça büyümüyor. Düğmede iki harflik kod, listede dilin kendi adı görünür.
 */
function LanguageMenu() {
  const { lang, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const choose = (code: Language) => {
    setLang(code)
    setOpen(false)
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
      onBlur={(event) => {
        // Odak menünün içindeki başka bir düğmeye geçtiyse açık kalmalı.
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.common.language}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <LanguageIcon className="size-4" />
        {languageCodes[lang]}
        <ExpandIcon className={cx('size-3.5 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <ul
          role="menu"
          className="absolute end-0 top-full z-40 mt-1 min-w-36 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          {languageOrder.map((code) => {
            const active = code === lang
            return (
              <li key={code}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => choose(code)}
                  className={cx(
                    'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                    active
                      ? 'font-semibold text-violet-700 dark:text-violet-400'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                  )}
                >
                  {languageNames[code]}
                  {active && <CheckIcon className="size-4" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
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
          <LanguageMenu />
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
