import { useEffect, useRef, useState } from 'react'
import { format, useI18n } from '@/i18n'
import { useTournamentStore } from '@/state/tournamentStore'
import { startTournament, TournamentCancelled, type TournamentRun } from '@/workers/tournamentClient'
import { RunIcon, SetupIcon, StopIcon, TournamentIcon, WarningIcon } from '@/ui/components/icons'
import { Button, Card, Field, SectionTitle } from '@/ui/components/primitives'
import { cx, inputClass } from '@/ui/components/styles'
import { ShareButton } from '@/ui/components/ShareButton'
import { useUrlStateOnMount } from '@/lib/useShare'
import { parseTournamentShare } from '@/state/shareState'
import { RuleEditor } from './RuleEditor'
import { StrategyPicker } from './StrategyPicker'
import { TournamentResults } from './TournamentResults'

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

  useUrlStateOnMount((state) => {
    const current = useTournamentStore.getState()
    const shared = parseTournamentShare(state, current)
    if (shared) useTournamentStore.setState(shared)
  })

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
        <div className="flex flex-wrap items-center gap-3" role="status" aria-live="polite">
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

          <span className="ms-auto">
            <ShareButton
              buildState={() => {
                const s = useTournamentStore.getState()
                return {
                  selectedIds: s.selectedIds,
                  customStrategies: s.customStrategies,
                  rounds: s.rounds,
                  repetitions: s.repetitions,
                  noise: s.noise,
                  seed: s.seed,
                  includeSelfPlay: s.includeSelfPlay,
                }
              }}
            />
          </span>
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
