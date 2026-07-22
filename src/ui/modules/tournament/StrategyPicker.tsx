import type { Strategy, StrategyTrait } from '@/engine/core/types'
import { strategyLibrary } from '@/engine/strategies/library'
import { useI18n } from '@/i18n'
import { useTournamentStore } from '@/state/tournamentStore'
import { CheckIcon, StrategiesIcon } from '@/ui/components/icons'
import { SectionTitle } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'

/**
 * Karakter rozetlerinin renkleri anlam taşır: yeşil aile işbirliğine yatkın,
 * kehribar misilleme yapan, kırmızı kışkırtılmadan ihanet eden. Kullanıcı
 * listeye baktığında Axelrod'un bulgusunu renklerden okuyabilir.
 */
const TRAIT_TONE: Record<StrategyTrait, string> = {
  nice: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  forgiving: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
  retaliatory: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  aggressive: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
  random: 'bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300',
}

function TraitBadge({ trait }: { trait: StrategyTrait }) {
  const { t } = useI18n()
  return (
    <span
      className={cx(
        'rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium',
        TRAIT_TONE[trait],
      )}
    >
      {t.traits[trait]}
    </span>
  )
}

function StrategyOption({ strategy }: { strategy: Strategy }) {
  const { resolve } = useI18n()
  const checked = useTournamentStore((s) => s.selectedIds.includes(strategy.id))
  const toggleStrategy = useTournamentStore((s) => s.toggleStrategy)

  return (
    <label
      className={cx(
        'flex h-full cursor-pointer gap-3 rounded-xl border p-3 transition-colors',
        // Gerçek checkbox saklı duruyor (klavye ve ekran okuyucu için); görünen
        // durum React'tan sürülüyor. `peer-checked:` burada işe yaramazdı çünkü
        // tik ikonu input'un kardeşi değil, göstergenin içinde.
        checked
          ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-500/50 dark:bg-emerald-500/10'
          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/40',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-emerald-500',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => toggleStrategy(strategy.id)}
        className="sr-only"
      />

      {/* Özel seçim göstergesi — tarayıcı checkbox'ı yerine. */}
      <span
        aria-hidden="true"
        className={cx(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
          checked
            ? 'border-emerald-600 bg-emerald-600 dark:border-emerald-500 dark:bg-emerald-500'
            : 'border-slate-300 dark:border-slate-600',
        )}
      >
        <CheckIcon
          className={cx('size-3.5 text-white transition-opacity', checked ? 'opacity-100' : 'opacity-0')}
          strokeWidth={3}
        />
      </span>

      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="text-sm leading-tight font-semibold">{resolve(strategy.nameKey)}</span>
        <span className="text-xs leading-relaxed text-pretty text-slate-500 dark:text-slate-400">
          {resolve(`strategies.${strategy.id}.description`)}
        </span>
        {strategy.traits && strategy.traits.length > 0 && (
          <span className="mt-auto flex flex-wrap gap-1 pt-0.5">
            {strategy.traits.map((trait) => (
              <TraitBadge key={trait} trait={trait} />
            ))}
          </span>
        )}
      </span>
    </label>
  )
}

export function StrategyPicker() {
  const { t } = useI18n()
  const selectedCount = useTournamentStore((s) => s.selectedIds.length)
  const selectAll = useTournamentStore((s) => s.selectAll)
  const clearAll = useTournamentStore((s) => s.clearAll)

  const allSelected = selectedCount === strategyLibrary.length

  return (
    <section>
      <SectionTitle
        icon={<StrategiesIcon className="size-4.5 text-slate-400" />}
        action={
          // Tek bir bağlamsal düğme: hepsi seçiliyse temizler, değilse hepsini seçer.
          // İki ayrı düğmeden biri her zaman anlamsız durumdaydı.
          <button
            type="button"
            onClick={allSelected ? clearAll : selectAll}
            className="rounded-lg px-2 py-1 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            {allSelected ? t.tournament.clearAll : t.tournament.selectAll}
          </button>
        }
      >
        {t.tournament.strategies}
        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500 tabular-nums dark:bg-slate-800 dark:text-slate-400">
          {selectedCount}/{strategyLibrary.length}
        </span>
      </SectionTitle>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {strategyLibrary.map((strategy) => (
          <li key={strategy.id}>
            <StrategyOption strategy={strategy} />
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs leading-relaxed text-pretty text-slate-500 dark:text-slate-400">
        {t.traits.hint}
      </p>
    </section>
  )
}
