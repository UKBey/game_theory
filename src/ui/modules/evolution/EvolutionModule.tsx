import { useEffect, useMemo } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { buildEcologyMatrix } from '@/engine/evolution/ecology'
import { analyzeEss } from '@/engine/evolution/ess'
import { evolutionaryGames, findEvolutionaryGame } from '@/engine/evolution/games'
import { runReplicator } from '@/engine/evolution/replicator'
import type { Strategy } from '@/engine/core/types'
import { findStrategy, strategyLibrary } from '@/engine/strategies/library'
import { format, useI18n } from '@/i18n'
import { useEvolutionStore, type PopulationSource } from '@/state/evolutionStore'
import { InfoTooltip } from '@/ui/components/InfoTooltip'
import { TraitBadge } from '@/ui/components/TraitBadge'
import { EvolutionIcon, InfoIcon, SetupIcon, StrategiesIcon } from '@/ui/components/icons'
import { Button, Card, Field, SectionTitle } from '@/ui/components/primitives'
import { cx, selectClass } from '@/ui/components/styles'
import { ShareButton } from '@/ui/components/ShareButton'
import { useUrlStateOnMount } from '@/lib/useShare'
import { parseEvolutionShare } from '@/state/shareState'
import { PhasePortrait } from './PhasePortrait'
import { seriesColor } from './series'

/** Kaç adım kaydedileceği — grafik için yeterince yumuşak, hesap için ucuz. */
const STEPS = 400

function SourcePicker() {
  const { t } = useI18n()
  const source = useEvolutionStore((s) => s.source)
  const setSource = useEvolutionStore((s) => s.setSource)

  const options: Array<{ value: PopulationSource; label: string }> = [
    { value: 'game', label: t.evolution.sources.game },
    { value: 'ecology', label: t.evolution.sources.ecology },
  ]

  return (
    <Field label={t.evolution.source}>
      {/* Segment kontrolü: iki seçenek arasındaki fark temel olduğu için
          açılır listede saklamak yerine ikisi de görünür duruyor. */}
      <div className="flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setSource(option.value)}
            className={cx(
              'flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
              source === option.value
                ? 'bg-amber-500 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </Field>
  )
}

/**
 * Strateji adının yanındaki bilgi baloncuğu.
 *
 * Turnuva modülünde açıklama ve karakter rozetleri kartın içinde sığıyor; burada
 * liste dar bir sütunda olduğu için aynı bilgi baloncuğa taşındı. Tetikleyici
 * sağ kenarda durduğundan balon sona hizalanıyor, yoksa ekran dışına taşardı.
 */
function StrategyInfo({ strategy }: { strategy: Strategy }) {
  const { resolve } = useI18n()
  const name = resolve(strategy.nameKey)

  return (
    <InfoTooltip
      align="end"
      // Görsel olarak yalnızca ikon görünür; ad ekran okuyucu için burada.
      term={<span className="sr-only">{name}</span>}
      explanation={
        <span className="flex flex-col gap-1.5">
          <span>{resolve(`strategies.${strategy.id}.description`)}</span>
          {strategy.traits && strategy.traits.length > 0 && (
            <span className="flex flex-wrap gap-1">
              {strategy.traits.map((trait) => (
                <TraitBadge key={trait} trait={trait} />
              ))}
            </span>
          )}
        </span>
      }
    />
  )
}

export function EvolutionModule() {
  const { t, resolve } = useI18n()
  const store = useEvolutionStore()

  useUrlStateOnMount((state) => {
    const current = useEvolutionStore.getState()
    const shared = parseEvolutionShare(state, current)
    if (shared) useEvolutionStore.setState(shared)
  })

  const game = findEvolutionaryGame(store.gameId) ?? evolutionaryGames[0]!
  const ecologyStrategies = store.strategyIds
    .map((id) => findStrategy(id))
    .filter((strategy) => strategy !== undefined)

  // Popülasyonun kimlerden oluştuğu ve ödeme matrisi kaynağa göre değişir.
  const { payoff, labels } = useMemo(() => {
    if (store.source === 'ecology') {
      return {
        payoff: buildEcologyMatrix(ecologyStrategies, {
          rounds: store.rounds,
          noise: store.noise,
          seed: 42,
        }),
        labels: ecologyStrategies.map((strategy) => resolve(strategy.nameKey)),
      }
    }
    return {
      payoff: game.payoff,
      labels: game.strategyKeys.map((key) => resolve(key)),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.source, store.gameId, store.strategyIds.join(','), store.rounds, store.noise, resolve])

  // Strateji sayısı değişince paylar da uyumlanmalı, yoksa motor eksik/fazla
  // uzunlukta dizi alır ve yörünge anlamsız çıkar.
  useEffect(() => {
    if (useEvolutionStore.getState().shares.length !== labels.length) {
      useEvolutionStore.getState().equalise(labels.length)
    }
  }, [labels.length])

  const ready = payoff.length >= 2 && store.shares.length === payoff.length

  const trajectory = useMemo(
    () =>
      ready
        ? runReplicator({
            payoff,
            initial: store.shares,
            duration: store.duration,
            steps: STEPS,
          })
        : null,
    [ready, payoff, store.shares, store.duration],
  )

  const ess = useMemo(() => analyzeEss(payoff), [payoff])
  const finalShares = trajectory?.shares.at(-1) ?? []

  const chartData = useMemo(
    () =>
      trajectory?.times.map((time, index) => {
        const point: Record<string, number> = { time: Number(time.toFixed(2)) }
        labels.forEach((label, i) => {
          point[label] = trajectory.shares[index]![i]! * 100
        })
        return point
      }) ?? [],
    [trajectory, labels],
  )

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-amber-600 sm:text-3xl dark:text-amber-400">
          <EvolutionIcon className="size-6 sm:size-7" />
          {t.modules.evolution.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
          {t.evolution.intro}
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Card>
            <h3 className="mb-3 text-sm font-semibold">{t.evolution.chartTitle}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -24 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    className="stroke-slate-200 dark:stroke-slate-800"
                  />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} width={40} unit="%" />
                  {labels.map((label, index) => (
                    <Line
                      key={label}
                      type="monotone"
                      dataKey={label}
                      stroke={seriesColor(index)}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>

            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {labels.map((label, index) => (
                <li key={label} className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: seriesColor(index) }}
                  />
                  <span className="font-medium">{label}</span>
                  <span className="text-slate-500 tabular-nums dark:text-slate-400">
                    {finalShares[index] !== undefined
                      ? finalShares[index]! < 0.001
                        ? t.evolution.extinct
                        : `${(finalShares[index]! * 100).toFixed(1)}%`
                      : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-sm font-semibold">{t.evolution.phase.title}</h3>
            {trajectory && (
              <PhasePortrait payoff={payoff} ess={ess} labels={labels} trajectory={trajectory} />
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="space-y-3">
            <SectionTitle icon={<SetupIcon className="size-4.5 text-slate-400" />}>
              {t.tournament.setup}
            </SectionTitle>

            <SourcePicker />

            {store.source === 'game' ? (
              <>
                <Field label={t.evolution.game}>
                  <select
                    value={store.gameId}
                    onChange={(event) => store.setGame(event.target.value)}
                    className={cx(selectClass, 'w-full')}
                  >
                    {evolutionaryGames.map((option) => (
                      <option key={option.id} value={option.id}>
                        {resolve(option.nameKey)}
                      </option>
                    ))}
                  </select>
                </Field>
                <p className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm leading-relaxed text-pretty text-slate-700 dark:bg-amber-500/10 dark:text-slate-300">
                  <InfoIcon className="mt-0.5 size-4 shrink-0 text-amber-500" />
                  {resolve(game.descriptionKey)}
                </p>
              </>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-pretty text-slate-500 dark:text-slate-400">
                  {t.evolution.ecologyHint}
                </p>
                <fieldset className="space-y-1.5">
                  <legend className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <StrategiesIcon className="size-3.5" />
                    {t.tournament.strategies}
                  </legend>
                  <ul className="space-y-1">
                    {strategyLibrary.map((strategy) => (
                      <li key={strategy.id} className="flex items-center gap-1.5">
                        {/* Balon düğmesi etiketin dışında: içinde olsaydı ona
                            tıklamak seçim kutusunu da değiştirirdi. */}
                        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={store.strategyIds.includes(strategy.id)}
                            onChange={() => store.toggleStrategy(strategy.id)}
                            className="size-4 shrink-0 accent-amber-600"
                          />
                          <span className="truncate">{resolve(strategy.nameKey)}</span>
                        </label>
                        <StrategyInfo strategy={strategy} />
                      </li>
                    ))}
                  </ul>
                </fieldset>
              </>
            )}
          </Card>

          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{t.evolution.initialShares}</h3>
              <span className="flex items-center gap-2">
                <Button onClick={() => store.equalise(labels.length)}>{t.evolution.equalise}</Button>
                <ShareButton
                  buildState={() => {
                    const s = useEvolutionStore.getState()
                    return {
                      source: s.source,
                      gameId: s.gameId,
                      strategyIds: s.strategyIds,
                      shares: s.shares,
                      duration: s.duration,
                      rounds: s.rounds,
                      noise: s.noise,
                    }
                  }}
                />
              </span>
            </div>

            {labels.map((label, index) => (
              <Field
                key={label}
                label={`${label}: ${Math.round(((store.shares[index] ?? 0) / totalOf(store.shares)) * 100)}%`}
              >
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={store.shares[index] ?? 0}
                  onChange={(event) => store.setShare(index, Number(event.target.value))}
                  className="w-full accent-amber-600"
                  style={{ accentColor: seriesColor(index) }}
                />
              </Field>
            ))}

            <Field label={`${t.evolution.duration}: ${store.duration}`}>
              <input
                type="range"
                min={10}
                max={200}
                step={10}
                value={store.duration}
                onChange={(event) => store.setDuration(Number(event.target.value))}
                className="w-full accent-amber-600"
              />
            </Field>
          </Card>

          <Card className="space-y-2">
            <h3 className="text-sm font-semibold">
              <InfoTooltip term={t.evolution.ess.title} explanation={t.evolution.ess.explanation} />
            </h3>

            {ess.pureEss.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.evolution.ess.none}</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {ess.pureEss.map((index) => (
                  <li
                    key={index}
                    className="rounded-lg bg-amber-50 px-2.5 py-1.5 dark:bg-amber-500/10"
                  >
                    {format(t.evolution.ess.pure, { strategy: labels[index] ?? '' })}
                  </li>
                ))}
              </ul>
            )}

            {ess.interior && (
              <p className="text-sm text-pretty text-slate-600 dark:text-slate-300">
                {format(
                  ess.interior.stable
                    ? t.evolution.ess.mixedStable
                    : t.evolution.ess.mixedUnstable,
                  {
                    strategy: labels[0] ?? '',
                    share: `${Math.round(ess.interior.share * 100)}%`,
                  },
                )}
              </p>
            )}

            {payoff.length > 2 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.evolution.ess.onlyPairs}
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

/** Kaydırıcılar ham değer tutuyor; ekranda gösterilen yüzde normalize edilmiş orandır. */
function totalOf(shares: readonly number[]): number {
  const total = shares.reduce((sum, share) => sum + Math.max(0, share), 0)
  return total > 0 ? total : 1
}
