import type { StrategyTrait } from '@/engine/core/types'
import { useI18n } from '@/i18n'
import { cx } from './styles'

/**
 * Karakter rozetlerinin renkleri anlam taşır: yeşil aile işbirliğine yatkın,
 * kehribar misilleme yapan, kırmızı kışkırtılmadan ihanet eden. Kullanıcı bir
 * strateji listesine baktığında Axelrod'un bulgusunu renklerden okuyabilir.
 *
 * Sabit dışa aktarılmıyor: bileşenle aynı dosyadan sabit export etmek React
 * Fast Refresh'i bozuyor.
 */
const TRAIT_TONE: Record<StrategyTrait, string> = {
  nice: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  forgiving: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
  retaliatory: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  aggressive: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
  random: 'bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300',
}

export function TraitBadge({ trait, className }: { trait: StrategyTrait; className?: string }) {
  const { t } = useI18n()

  return (
    <span
      className={cx(
        'rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium',
        TRAIT_TONE[trait],
        className,
      )}
    >
      {t.traits[trait]}
    </span>
  )
}
