import type { ReactNode } from 'react'
import { format, useI18n } from '@/i18n'
import type { GameAnalysis, PlayerDominance } from '@/engine/solver'
import type { NormalFormGame } from '@/engine/core/types'
import { InfoTooltip } from '@/ui/components/InfoTooltip'
import {
  DominanceIcon,
  EquilibriumIcon,
  MixedIcon,
  ParetoIcon,
  WarningIcon,
} from '@/ui/components/icons'
import { Card } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'

interface AnalysisPanelProps {
  game: NormalFormGame
  analysis: GameAnalysis
}

function Panel({
  icon,
  title,
  explanation,
  children,
}: {
  icon: ReactNode
  title: string
  explanation: string
  children: ReactNode
}) {
  return (
    <Card className="space-y-2.5">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <span className="text-slate-400 dark:text-slate-500">{icon}</span>
        <InfoTooltip term={title} explanation={explanation} />
      </h3>
      {children}
    </Card>
  )
}

const muted = 'text-sm text-slate-500 dark:text-slate-400'

/** Denge/sonuç hücresini "X / Y" biçiminde okunur hâle getirir. */
function outcomeLabel(
  game: NormalFormGame,
  resolve: (key: string) => string,
  rowMove: number,
  colMove: number,
): string {
  return `${resolve(game.rowMoves[rowMove]!)} / ${resolve(game.colMoves[colMove]!)}`
}

function DominanceLines({
  dominance,
  moves,
  resolve,
  t,
}: {
  dominance: PlayerDominance
  moves: readonly string[]
  resolve: (key: string) => string
  t: ReturnType<typeof useI18n>['t']
}) {
  const headline =
    dominance.strictlyDominant !== null
      ? format(t.matrix.analysis.strictlyDominant, {
          move: resolve(moves[dominance.strictlyDominant]!),
        })
      : dominance.weaklyDominant !== null
        ? format(t.matrix.analysis.weaklyDominant, {
            move: resolve(moves[dominance.weaklyDominant]!),
          })
        : t.matrix.analysis.noDominance

  const hasDominant = dominance.strictlyDominant !== null || dominance.weaklyDominant !== null

  return (
    <div className="space-y-0.5">
      <p className={cx('text-sm', hasDominant ? 'font-medium' : muted)}>{headline}</p>
      {dominance.dominated.length > 0 && (
        <p className={muted}>
          {format(t.matrix.analysis.dominatedMoves, {
            moves: dominance.dominated.map((index) => resolve(moves[index]!)).join(', '),
          })}
        </p>
      )}
    </div>
  )
}

export function AnalysisPanel({ game, analysis }: AnalysisPanelProps) {
  const { t, resolve } = useI18n()

  const nashCells = new Set(analysis.pureEquilibria.map((e) => `${e.rowMove},${e.colMove}`))
  const paretoCells = new Set(analysis.paretoOptimal.map((o) => `${o.rowMove},${o.colMove}`))
  // Mahkumun İkilemi'nin can alıcı noktası: denge var ama Pareto optimal değil.
  const equilibriumIsInefficient =
    nashCells.size > 0 && [...nashCells].every((cell) => !paretoCells.has(cell))

  return (
    <div className="space-y-3">
      <Panel
        icon={<EquilibriumIcon className="size-4" />}
        title={t.matrix.analysis.pureNash}
        explanation={t.concepts.nashEquilibrium.explanation}
      >
        {analysis.pureEquilibria.length === 0 ? (
          <p className={muted}>{t.matrix.analysis.noPureNash}</p>
        ) : (
          <ul className="space-y-1">
            {analysis.pureEquilibria.map((eq) => (
              <li
                key={`${eq.rowMove},${eq.colMove}`}
                className="flex items-baseline justify-between gap-3 rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/25"
              >
                <span className="font-medium">
                  {outcomeLabel(game, resolve, eq.rowMove, eq.colMove)}
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  {eq.rowPayoff} | {eq.colPayoff}
                </span>
              </li>
            ))}
          </ul>
        )}

        {equilibriumIsInefficient && (
          <p className="flex gap-2 rounded-lg bg-rose-50 px-2.5 py-2 text-sm text-pretty text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            <WarningIcon className="mt-0.5 size-4 shrink-0" />
            {t.matrix.analysis.nashNotPareto}
          </p>
        )}
      </Panel>

      <Panel
        icon={<MixedIcon className="size-4" />}
        title={t.matrix.analysis.mixedNash}
        explanation={t.concepts.mixedStrategy.explanation}
      >
        {analysis.mixed.kind === 'found' ? (
          <div className="space-y-1.5 text-sm">
            <p>
              {format(t.matrix.analysis.mixedPlays, {
                player: t.matrix.rowPlayer,
                move: resolve(game.rowMoves[0]!),
                probability: percent(analysis.mixed.equilibrium.rowProbability),
              })}
            </p>
            <p>
              {format(t.matrix.analysis.mixedPlays, {
                player: t.matrix.colPlayer,
                move: resolve(game.colMoves[0]!),
                probability: percent(analysis.mixed.equilibrium.colProbability),
              })}
            </p>
            <p className={muted}>
              {t.matrix.analysis.expectedPayoff}:{' '}
              <span className="tabular-nums">
                {analysis.mixed.equilibrium.rowPayoff.toFixed(2)} |{' '}
                {analysis.mixed.equilibrium.colPayoff.toFixed(2)}
              </span>
            </p>
          </div>
        ) : (
          <p className={muted}>{t.matrix.analysis.mixedNone[analysis.mixed.reason]}</p>
        )}
      </Panel>

      <Panel
        icon={<DominanceIcon className="size-4" />}
        title={t.matrix.analysis.dominance}
        explanation={t.concepts.dominantStrategy.explanation}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <p className="mb-0.5 text-xs font-medium text-violet-600 dark:text-violet-400">
              {t.matrix.rowPlayer}
            </p>
            <DominanceLines
              dominance={analysis.dominance.row}
              moves={game.rowMoves}
              resolve={resolve}
              t={t}
            />
          </div>
          <div>
            <p className="mb-0.5 text-xs font-medium text-sky-600 dark:text-sky-400">
              {t.matrix.colPlayer}
            </p>
            <DominanceLines
              dominance={analysis.dominance.col}
              moves={game.colMoves}
              resolve={resolve}
              t={t}
            />
          </div>
        </div>
      </Panel>

      <Panel
        icon={<ParetoIcon className="size-4" />}
        title={t.matrix.analysis.pareto}
        explanation={t.concepts.paretoOptimal.explanation}
      >
        <ul className="flex flex-wrap gap-1.5">
          {analysis.paretoOptimal.map((outcome) => (
            <li
              key={`${outcome.rowMove},${outcome.colMove}`}
              className="rounded-lg bg-emerald-50 px-2 py-1 text-sm ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/25"
            >
              {outcomeLabel(game, resolve, outcome.rowMove, outcome.colMove)}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

/** 0.6667 → "%67"; kesirli olasılık öğrenciyi boğmasın. */
function percent(value: number): string {
  return `${Math.round(value * 100)}%`
}
