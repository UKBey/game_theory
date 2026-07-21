import { format, useI18n } from '@/i18n'
import type { GameAnalysis, PlayerDominance } from '@/engine/solver'
import type { NormalFormGame, PlayerId } from '@/engine/core/types'
import { InfoTooltip } from '@/ui/components/InfoTooltip'

interface AnalysisPanelProps {
  game: NormalFormGame
  analysis: GameAnalysis
}

function Section({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <h3 className="mb-2 text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        {title}
      </h3>
      {children}
    </section>
  )
}

function DominanceSummary({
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
  const lines: string[] = []

  if (dominance.strictlyDominant !== null) {
    lines.push(
      format(t.matrix.analysis.strictlyDominant, {
        move: resolve(moves[dominance.strictlyDominant]!),
      }),
    )
  } else if (dominance.weaklyDominant !== null) {
    lines.push(
      format(t.matrix.analysis.weaklyDominant, {
        move: resolve(moves[dominance.weaklyDominant]!),
      }),
    )
  } else {
    lines.push(t.matrix.analysis.noDominance)
  }

  if (dominance.dominated.length > 0) {
    lines.push(
      format(t.matrix.analysis.dominatedMoves, {
        moves: dominance.dominated.map((index) => resolve(moves[index]!)).join(', '),
      }),
    )
  }

  return (
    <ul className="space-y-0.5 text-sm">
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  )
}

/** Denge/sonuç hücresini "Satır: X · Sütun: Y" biçiminde okunur hâle getirir. */
function outcomeLabel(
  game: NormalFormGame,
  resolve: (key: string) => string,
  rowMove: number,
  colMove: number,
): string {
  return `${resolve(game.rowMoves[rowMove]!)} · ${resolve(game.colMoves[colMove]!)}`
}

export function AnalysisPanel({ game, analysis }: AnalysisPanelProps) {
  const { t, resolve } = useI18n()

  const nashCells = new Set(analysis.pureEquilibria.map((e) => `${e.rowMove},${e.colMove}`))
  const paretoCells = new Set(analysis.paretoOptimal.map((o) => `${o.rowMove},${o.colMove}`))
  // Mahkumun İkilemi'nin can alıcı noktası: denge var ama Pareto optimal değil.
  const equilibriumIsInefficient =
    nashCells.size > 0 && [...nashCells].every((cell) => !paretoCells.has(cell))

  const playerMoves = (player: PlayerId) => (player === 0 ? game.rowMoves : game.colMoves)

  return (
    <div className="space-y-3">
      <Section
        title={
          <InfoTooltip
            term={t.matrix.analysis.pureNash}
            explanation={t.concepts.nashEquilibrium.explanation}
          />
        }
      >
        {analysis.pureEquilibria.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.matrix.analysis.noPureNash}
          </p>
        ) : (
          <ul className="space-y-1">
            {analysis.pureEquilibria.map((eq) => (
              <li
                key={`${eq.rowMove},${eq.colMove}`}
                className="flex items-baseline justify-between gap-3 rounded-lg bg-amber-100 px-3 py-1.5 text-sm dark:bg-amber-500/15"
              >
                <span className="font-medium">
                  {outcomeLabel(game, resolve, eq.rowMove, eq.colMove)}
                </span>
                <span className="tabular-nums text-slate-600 dark:text-slate-300">
                  {eq.rowPayoff}, {eq.colPayoff}
                </span>
              </li>
            ))}
          </ul>
        )}

        {equilibriumIsInefficient && (
          <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {t.matrix.analysis.nashNotPareto}
          </p>
        )}
      </Section>

      <Section
        title={
          <InfoTooltip
            term={t.matrix.analysis.mixedNash}
            explanation={t.concepts.mixedStrategy.explanation}
          />
        }
      >
        {analysis.mixed.kind === 'found' ? (
          <div className="space-y-1 text-sm">
            <p>
              {format(t.matrix.analysis.mixedPlays, {
                player: t.matrix.rowPlayer,
                move: resolve(game.rowMoves[0]!),
                probability: formatProbability(analysis.mixed.equilibrium.rowProbability),
              })}
            </p>
            <p>
              {format(t.matrix.analysis.mixedPlays, {
                player: t.matrix.colPlayer,
                move: resolve(game.colMoves[0]!),
                probability: formatProbability(analysis.mixed.equilibrium.colProbability),
              })}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {t.matrix.analysis.expectedPayoff}:{' '}
              <span className="tabular-nums">
                {analysis.mixed.equilibrium.rowPayoff.toFixed(2)},{' '}
                {analysis.mixed.equilibrium.colPayoff.toFixed(2)}
              </span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t.matrix.analysis.mixedNone[analysis.mixed.reason]}
          </p>
        )}
      </Section>

      <Section
        title={
          <InfoTooltip
            term={t.matrix.analysis.dominance}
            explanation={t.concepts.dominantStrategy.explanation}
          />
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold text-violet-600 dark:text-violet-400">
              {t.matrix.rowPlayer}
            </p>
            <DominanceSummary
              dominance={analysis.dominance.row}
              moves={playerMoves(0)}
              resolve={resolve}
              t={t}
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
              {t.matrix.colPlayer}
            </p>
            <DominanceSummary
              dominance={analysis.dominance.col}
              moves={playerMoves(1)}
              resolve={resolve}
              t={t}
            />
          </div>
        </div>
      </Section>

      <Section
        title={
          <InfoTooltip
            term={t.matrix.analysis.pareto}
            explanation={t.concepts.paretoOptimal.explanation}
          />
        }
      >
        <ul className="flex flex-wrap gap-1.5">
          {analysis.paretoOptimal.map((outcome) => (
            <li
              key={`${outcome.rowMove},${outcome.colMove}`}
              className="rounded-lg bg-emerald-100 px-2.5 py-1 text-sm dark:bg-emerald-500/15"
            >
              {outcomeLabel(game, resolve, outcome.rowMove, outcome.colMove)}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

/** 0.6667 → "%67" okunabilirliği; kesirli olasılık öğrenciyi boğmasın. */
function formatProbability(value: number): string {
  return `${Math.round(value * 100)}%`
}
