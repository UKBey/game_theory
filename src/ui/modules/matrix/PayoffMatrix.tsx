import { useI18n } from '@/i18n'
import type { GameAnalysis } from '@/engine/solver'
import type { NormalFormGame, PlayerId } from '@/engine/core/types'
import { useMatrixStore } from '@/state/matrixStore'

interface PayoffMatrixProps {
  game: NormalFormGame
  analysis: GameAnalysis
}

/** Hücrenin bir saf Nash dengesi olup olmadığı. */
function isEquilibrium(analysis: GameAnalysis, row: number, col: number): boolean {
  return analysis.pureEquilibria.some((e) => e.rowMove === row && e.colMove === col)
}

function isPareto(analysis: GameAnalysis, row: number, col: number): boolean {
  return analysis.paretoOptimal.some((o) => o.rowMove === row && o.colMove === col)
}

/** Sayı girişi — boş bırakılınca 0'a düşer ki analiz hiçbir zaman NaN görmesin. */
function PayoffInput({
  value,
  onChange,
  isBest,
  color,
  label,
}: {
  value: number
  onChange: (value: number) => void
  isBest: boolean
  color: string
  label: string
}) {
  return (
    <input
      type="number"
      aria-label={label}
      value={value}
      onChange={(event) => {
        const parsed = Number(event.target.value)
        onChange(Number.isFinite(parsed) ? parsed : 0)
      }}
      className={[
        'w-14 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-center tabular-nums',
        'hover:border-slate-300 focus:border-slate-400 dark:hover:border-slate-600',
        '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
        isBest ? `font-bold ${color}` : 'text-slate-600 dark:text-slate-300',
      ].join(' ')}
    />
  )
}

/** Düzenlenebilir hamle etiketi. */
function LabelInput({ player, index, value }: { player: PlayerId; index: number; value: string }) {
  const setLabel = useMatrixStore((s) => s.setLabel)
  const { resolve } = useI18n()

  return (
    <input
      type="text"
      value={resolve(value)}
      onChange={(event) => setLabel(player, index, event.target.value)}
      className="w-full min-w-20 rounded-md border border-transparent bg-transparent px-2 py-1 text-center text-sm font-semibold hover:border-slate-300 focus:border-slate-400 dark:hover:border-slate-600"
    />
  )
}

/**
 * Ödeme matrisi.
 *
 * Görsel dilbilgisi tek bir fikre dayanır: **en iyi tepkiler renklendirilir.**
 * Bir hücrede her iki sayı da renkliyse orası bir Nash dengesidir — öğrenci
 * dengenin tanımını ezberlemeden görerek kavrar.
 */
export function PayoffMatrix({ game, analysis }: PayoffMatrixProps) {
  const { t, resolve } = useI18n()
  const setPayoff = useMatrixStore((s) => s.setPayoff)

  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-separate border-spacing-1">
        <caption className="caption-bottom pt-3 text-sm text-slate-500 dark:text-slate-400">
          {t.matrix.payoffOrder}
        </caption>
        <thead>
          <tr>
            <td />
            <th
              scope="colgroup"
              colSpan={game.colMoves.length}
              className="pb-1 text-xs font-semibold tracking-wide text-sky-600 uppercase dark:text-sky-400"
            >
              {t.matrix.colPlayer}
            </th>
          </tr>
          <tr>
            <td />
            {game.colMoves.map((label, j) => (
              <th key={j} scope="col" className="text-sky-700 dark:text-sky-300">
                <LabelInput player={1} index={j} value={label} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {game.rowMoves.map((rowLabel, i) => (
            <tr key={i}>
              <th scope="row" className="pe-1 text-violet-700 dark:text-violet-300">
                {i === 0 && (
                  <div className="pb-1 text-xs font-semibold tracking-wide text-violet-600 uppercase dark:text-violet-400">
                    {t.matrix.rowPlayer}
                  </div>
                )}
                <LabelInput player={0} index={i} value={rowLabel} />
              </th>

              {game.colMoves.map((_, j) => {
                const cell = game.matrix[i]![j]!
                const nash = isEquilibrium(analysis, i, j)
                const pareto = isPareto(analysis, i, j)

                return (
                  <td
                    key={j}
                    className={[
                      'relative rounded-lg px-2 py-3 text-center ring-1 transition-colors',
                      nash
                        ? 'bg-amber-100 ring-2 ring-amber-500 dark:bg-amber-500/15'
                        : 'bg-slate-100 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800',
                    ].join(' ')}
                  >
                    {pareto && (
                      <span
                        title={t.matrix.legend.pareto}
                        aria-label={t.matrix.legend.pareto}
                        className="absolute end-1 top-0.5 text-[10px] leading-none text-emerald-600 dark:text-emerald-400"
                      >
                        ★
                      </span>
                    )}
                    <div className="flex items-center justify-center gap-0.5">
                      <PayoffInput
                        value={cell.row}
                        onChange={(value) => setPayoff(i, j, 0, value)}
                        isBest={analysis.bestResponses.row[i]![j]!}
                        color="text-violet-600 dark:text-violet-400"
                        label={`${t.matrix.rowPlayer}: ${resolve(rowLabel)} / ${resolve(game.colMoves[j]!)}`}
                      />
                      <span className="text-slate-400">,</span>
                      <PayoffInput
                        value={cell.col}
                        onChange={(value) => setPayoff(i, j, 1, value)}
                        isBest={analysis.bestResponses.col[i]![j]!}
                        color="text-sky-600 dark:text-sky-400"
                        label={`${t.matrix.colPlayer}: ${resolve(rowLabel)} / ${resolve(game.colMoves[j]!)}`}
                      />
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
