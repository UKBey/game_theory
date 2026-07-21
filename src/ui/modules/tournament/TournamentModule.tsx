import { useEffect, useRef, useState } from 'react'
import { strategyLibrary } from '@/engine/strategies/library'
import { format, useI18n } from '@/i18n'
import { useTournamentStore } from '@/state/tournamentStore'
import { startTournament, TournamentCancelled, type TournamentRun } from '@/workers/tournamentClient'
import { RuleEditor } from './RuleEditor'
import { TournamentResults } from './TournamentResults'

function StrategyPicker() {
  const { t, resolve } = useI18n()
  const selectedIds = useTournamentStore((s) => s.selectedIds)
  const toggleStrategy = useTournamentStore((s) => s.toggleStrategy)
  const selectAll = useTournamentStore((s) => s.selectAll)
  const clearAll = useTournamentStore((s) => s.clearAll)

  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{t.tournament.strategies}</h2>
        <span className="flex gap-2 text-sm">
          <button type="button" onClick={selectAll} className="text-emerald-600 hover:underline dark:text-emerald-400">
            {t.tournament.selectAll}
          </button>
          <button type="button" onClick={clearAll} className="text-slate-500 hover:underline dark:text-slate-400">
            {t.tournament.clearAll}
          </button>
        </span>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {strategyLibrary.map((strategy) => {
          const checked = selectedIds.includes(strategy.id)
          return (
            <li key={strategy.id}>
              <label
                className={[
                  'flex cursor-pointer gap-2.5 rounded-xl p-3 ring-1 transition-colors',
                  checked
                    ? 'bg-emerald-50 ring-emerald-400 dark:bg-emerald-500/10 dark:ring-emerald-500/40'
                    : 'bg-white ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:ring-slate-800 dark:hover:bg-slate-800/60',
                ].join(' ')}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleStrategy(strategy.id)}
                  className="mt-0.5 size-4 accent-emerald-600"
                />
                <span>
                  <span className="block text-sm font-semibold">{resolve(strategy.nameKey)}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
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
  hint,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  hint?: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {label}
      </span>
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
        className="w-28 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-900"
      />
      {hint && <span className="max-w-40 text-xs text-slate-400 dark:text-slate-500">{hint}</span>}
    </label>
  )
}

function Setup() {
  const { t } = useI18n()
  const { rounds, repetitions, noise, seed, includeSelfPlay } = useTournamentStore()
  const setParam = useTournamentStore((s) => s.setParam)
  const setIncludeSelfPlay = useTournamentStore((s) => s.setIncludeSelfPlay)

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{t.tournament.setup}</h2>
      <div className="flex flex-wrap gap-5">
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
          hint={t.tournament.noiseHint}
          value={noise}
          min={0}
          max={0.5}
          step={0.01}
          onChange={(value) => setParam('noise', value)}
        />
        <NumberField
          label={t.tournament.seed}
          hint={t.tournament.seedHint}
          value={seed}
          min={0}
          max={999999}
          onChange={(value) => setParam('seed', value)}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={includeSelfPlay}
          onChange={(event) => setIncludeSelfPlay(event.target.checked)}
          className="size-4 accent-emerald-600"
        />
        {t.tournament.includeSelfPlay}
      </label>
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

  const progress =
    status.kind === 'running' && status.total > 0
      ? Math.round((status.completed / status.total) * 100)
      : 0

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
          {t.modules.ipd.title}
        </h1>
        <p className="text-slate-600 dark:text-slate-300">{t.modules.ipd.summary}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <StrategyPicker />
        <div className="space-y-8">
          <Setup />
          <RuleEditor />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={run}
            disabled={!canRun}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {status.kind === 'running' ? t.tournament.running : t.tournament.run}
          </button>

          {status.kind === 'running' && (
            <button
              type="button"
              onClick={() => runner?.cancel()}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {t.tournament.cancel}
            </button>
          )}

          {totalStrategies < 2 && (
            <span className="text-sm text-amber-600 dark:text-amber-400">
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

        {status.kind === 'running' && (
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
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
        status.kind !== 'running' && (
          <p className="rounded-xl bg-slate-100 px-4 py-8 text-center text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            {t.tournament.results.empty}
          </p>
        )
      )}
    </div>
  )
}
