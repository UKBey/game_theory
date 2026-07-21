import type { Dictionary } from '@/i18n/en'

/**
 * Modül kaydı — navigasyon, ana sayfa kartları ve yönlendirme aynı listeden
 * beslenir. Yeni modül eklerken tek yerde değişiklik yeter.
 */
export interface ModuleMeta {
  /** i18n sözlüğündeki `nav` ve `modules` anahtarı. */
  key: keyof Dictionary['nav'] & keyof Dictionary['modules']
  path: string
  icon: string
  /** Tailwind sınıf parçaları — her modülün kimlik rengi. */
  accent: { text: string; bg: string; ring: string }
  /** Hangi fazda hayata geçeceği (placeholder ekranında gösterilir). */
  phase: number
}

export const MODULES: readonly ModuleMeta[] = [
  {
    key: 'matrix',
    path: '/matrix',
    icon: '🎲',
    accent: {
      text: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-500/10',
      ring: 'ring-violet-500/30',
    },
    phase: 1,
  },
  {
    key: 'ipd',
    path: '/tournament',
    icon: '🏆',
    accent: {
      text: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
      ring: 'ring-emerald-500/30',
    },
    phase: 2,
  },
  {
    key: 'spatial',
    path: '/spatial',
    icon: '🌐',
    accent: {
      text: 'text-sky-600 dark:text-sky-400',
      bg: 'bg-sky-500/10',
      ring: 'ring-sky-500/30',
    },
    phase: 3,
  },
  {
    key: 'evolution',
    path: '/evolution',
    icon: '🧬',
    accent: {
      text: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10',
      ring: 'ring-amber-500/30',
    },
    phase: 4,
  },
]
