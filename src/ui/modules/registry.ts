import type { LucideIcon } from 'lucide-react'
import type { Dictionary } from '@/i18n/en'
import { EvolutionIcon, MatrixIcon, SpatialIcon, TournamentIcon } from '@/ui/components/icons'

/**
 * Modül kaydı — navigasyon, ana sayfa kartları ve yönlendirme aynı listeden
 * beslenir. Yeni modül eklerken tek yerde değişiklik yeter.
 */
export interface ModuleMeta {
  /** i18n sözlüğündeki `nav` ve `modules` anahtarı. */
  key: keyof Dictionary['nav'] & keyof Dictionary['modules']
  path: string
  Icon: LucideIcon
  /** Modülün kimlik rengi — kart, başlık ve vurgu bu renkten türetilir. */
  accent: {
    text: string
    /** Kart yüzeyi + kenarlık. */
    surface: string
    /** Dolu düğme/rozet. */
    solid: string
  }
  /** Hangi fazda hayata geçeceği (placeholder ekranında gösterilir). */
  phase: number
}

export const MODULES: readonly ModuleMeta[] = [
  {
    key: 'matrix',
    path: '/matrix',
    Icon: MatrixIcon,
    accent: {
      text: 'text-violet-600 dark:text-violet-400',
      surface: 'bg-violet-50 ring-violet-200 dark:bg-violet-500/10 dark:ring-violet-500/25',
      solid: 'bg-violet-600 text-white hover:bg-violet-700',
    },
    phase: 1,
  },
  {
    key: 'ipd',
    path: '/tournament',
    Icon: TournamentIcon,
    accent: {
      text: 'text-emerald-600 dark:text-emerald-400',
      surface: 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/25',
      solid: 'bg-emerald-600 text-white hover:bg-emerald-700',
    },
    phase: 2,
  },
  {
    key: 'spatial',
    path: '/spatial',
    Icon: SpatialIcon,
    accent: {
      text: 'text-sky-600 dark:text-sky-400',
      surface: 'bg-sky-50 ring-sky-200 dark:bg-sky-500/10 dark:ring-sky-500/25',
      solid: 'bg-sky-600 text-white hover:bg-sky-700',
    },
    phase: 3,
  },
  {
    key: 'evolution',
    path: '/evolution',
    Icon: EvolutionIcon,
    accent: {
      text: 'text-amber-600 dark:text-amber-400',
      surface: 'bg-amber-50 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/25',
      solid: 'bg-amber-600 text-white hover:bg-amber-700',
    },
    phase: 4,
  },
]
