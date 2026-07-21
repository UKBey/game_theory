import { useEffect, useRef, useState } from 'react'
import { strategyLibrary } from '@/engine/strategies/library'
import { format, useI18n } from '@/i18n'
import { useTournamentStore } from '@/state/tournamentStore'
import { startTournament, TournamentCancelled, type TournamentRun } from '@/workers/tournamentClient'
import {
  RunIcon,
  SetupIcon,
  StopIcon,
  StrategiesIcon,
  TournamentIcon,
  WarningIcon,
} from '@/ui/components/icons'
import { Button, Card, Field, SectionTitle } from '@/ui/components/primitives'
import { cx, inputClass } from '@/ui/components/styles'
import { RuleEditor } from './RuleEditor'
import { TournamentResults } from './TournamentResults'

function StrategyPicker() {
  const { t, resolve } = useI18n()
  const selectedIds = useTournamentStore((s) => s.selectedIds)
  const toggleStrategy = useTournamentStore((s) => s.toggleStrategy)
  const selectAll = useTournamentStore((s) => s.selectAll)
  const clearAll = useTournamentStore((s) => s.clearAll)

  return (
    <section>
      <SectionTitle
        icon={<StrategiesIcon className="size-4.5 text-slate-400" />}
        action={
          <span className="flex gap-1">
            <Button onClick={selectAll}>{t.tournament.selectAll}</Button>
            <Button onClick={clearAll}>{t.tournament.clearAll}</Button>
          </span>
        }
      >
        {t.tournament.strategies}
        <span className="text-sm font-normal text-slate-500 tabular-nums dark:text-slate-400">
          {selectedIds.length}/{strategyLibrary.length}
        </span>
      </SectionTitle>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {strategyLibrary.map((strategy) => {
          const checked = selectedIds.includes(strategy.id)
          return (
            <li key={strategy.id}>
              <label
                className={cx(
                  'flex cursor-pointer gap-2.5 rounded-xl p-3 ring-1 transition-colors',
                  checked
                    ? 'bg-emerald-50 ring-emerald-300 dark:bg-emerald-500/10 dark:ring-emerald-500/30'
                    : 'ring-slate-200 hover:bg-slate-50 dark:ring-slate-800 dark:hover:bg-slate-900',
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleStrategy(strategy.id)}
                  className="mt-0.5 size-4 shrink-0 accent-emerald-600"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{resolve(strategy.nameKey)}</span>
                  <span className="block text-xs text-pretty text-slate-500 dark:text-slate-400">
                    {resolve(`strategies.${strategy.id}.description`)}
                  </span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const parsed = Number(event.target.value)
          if (!Number.isFinite(parsed)) return
          onChange(Math.min(max, Math.max(min, parsed)))
        }}
        className={cx(inputClass, 'w-full tabular-nums')}
      />
    </Field>
  )
}

function Setup() {
  const { t } = useI18n()
  const { rounds, repetitions, noise, seed, includeSelfPlay } = useTournamentStore()
  const setParam = useTournamentStore((s) => s.setParam)
  const setIncludeSelfPlay = useTournamentStore((s) => s.setIncludeSelfPlay)

  return (
    <section>
      <SectionTitle icon={<SetupIcon className="size-4.5 text-slate-400" />}>
        {t.tournament.setup}
      </SectionTitle>

      <div className="space-y-3">
        {/* Izgara + tek kelimelik etiketler: etiket sarınca girdiler farklı
            yüksekliklere kayıyordu. Açıklamalar alan başına değil, altta tek satır. */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Üst sınırlar keyfi değil: tarayıcıda birkaç saniyede biten bir turnuvayı
              garanti etmek için seçildi (bkz. PLAN.md, performans stratejisi). */}
          <NumberField
            label={t.tournament.rounds}
            value={rounds}
            min={1}
            max={2000}
            onChange={(value) => setParam('rounds', value)}
          />
          <NumberField
            label={t.tournament.repetitions}
            value={repetitions}
            min={1}
            max={200}
            onChange={(value) => setParam('repetitions', value)}
          />
          <NumberField
            label={t.tournament.noise}
            value={noise}
            min={0}
            max={0.5}
            step={0.01}
            onChange={(value) => setParam('noise', value)}
          />
          <NumberField
            label={t.tournament.seed}
            value={seed}
            min={0}
            max={999999}
            onChange={(value) => setParam('seed', value)}
          />
        </div>

        <p className="text-xs leading-relaxed text-pretty text-slate-500 dark:text-slate-400">
          {t.tournament.paramsHint}
        </p>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includeSelfPlay}
            onChange={(event) => setIncludeSelfPlay(event.target.checked)}
            className="size-4 accent-emerald-600"
          />
          {t.tournament.includeSelfPlay}
        </label>
      </div>
    </section>
  )
}

export function TournamentModule() {
  const { t } = useI18n()
  const store = useTournamentStore()
  const { status, result, setStatus, setResult } = store
  const [runner, setRunner] = useState<TournamentRun | null>(null)
  const runnerRef = useRef<TournamentRun | null>(null)

  // Kullanıcı sayfadan ayrılırsa çalışan worker'ı bırakmayalım.
  useEffect(() => {
    runnerRef.current = runner
  }, [runner])
  useEffect(() => () => runnerRef.current?.cancel(), [])

  const totalStrategies = store.selectedIds.length + store.customStrategies.length
  const canRun = totalStrategies >= 2 && status.kind !== 'running'
  const isRunning = status.kind === 'running'

  const run = () => {
    if (!canRun) return
    setResult(null)
    setStatus({ kind: 'running', completed: 0, total: 1 })

    const started = startTournament(
      {
        builtInIds: store.selectedIds,
        customStrategies: store.customStrategies,
        options: {
          rounds: store.rounds,
          repetitions: store.repetitions,
          noise: store.noise,
          seed: store.seed,
          includeSelfPlay: store.includeSelfPlay,
        },
      },
      (completed, total) => setStatus({ kind: 'running', completed, total }),
    )
    setRunner(started)

    started.promise
      .then((value) => {
        setResult(value)
        setStatus({ kind: 'idle' })
      })
      .catch((error: unknown) => {
        if (error instanceof TournamentCancelled) {
          setStatus({ kind: 'cancelled' })
          return
        }
        setStatus({ kind: 'error', message: error instanceof Error ? error.message : String(error) })
      })
      .finally(() => setRunner(null))
  }

  const progress = isRunning && status.total > 0 ? Math.round((status.completed / status.total) * 100) : 0

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-emerald-600 sm:text-3xl dark:text-emerald-400">
          <TournamentIcon className="size-6 sm:size-7" />
          {t.modules.ipd.title}
        </h1>
        <p className="text-sm text-pretty text-slate-600 dark:text-slate-300">
          {t.modules.ipd.summary}
        </p>
      </header>

      {/* Setup dar ve kısa; strateji listesi ile yan yana konunca sağ sütun boş
          kalıyordu. Tam genişlikte üstte durması hem hizayı hem dengeyi düzeltiyor. */}
      <Card>
        <Setup />
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <StrategyPicker />
        </Card>
        <RuleEditor />
      </div>

      {/* Çalıştır çubuğu: mobilde alta yapışır ki uzun listeyi kaydırırken kaybolmasın. */}
      <div className="sticky bottom-0 z-10 -mx-4 space-y-2 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-4 dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="md"
            onClick={run}
            disabled={!canRun}
            tone="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <RunIcon className="size-4" />
            {isRunning ? t.tournament.running : t.tournament.run}
          </Button>

          {isRunning && (
            <Button size="md" onClick={() => runner?.cancel()}>
              <StopIcon className="size-4" />
              {t.tournament.cancel}
            </Button>
          )}

          {totalStrategies < 2 && (
            <span className="flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400">
              <WarningIcon className="size-4" />
              {t.tournament.needTwo}
            </span>
          )}
          {status.kind === 'cancelled' && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {t.tournament.cancelled}
            </span>
          )}
          {status.kind === 'error' && (
            <span className="text-sm text-rose-600 dark:text-rose-400">
              {format(t.tournament.error, { message: status.message })}
            </span>
          )}
        </div>

        {isRunning && (
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {result ? (
        <TournamentResults result={result} />
      ) : (
        !isRunning && (
          <p className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {t.tournament.results.empty}
          </p>
        )
      )}
    </div>
  )
}
