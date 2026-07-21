import { useI18n } from '@/i18n'
import type { GameAnalysis } from '@/engine/solver'
import type { NormalFormGame, PlayerId } from '@/engine/core/types'
import { useMatrixStore } from '@/state/matrixStore'
import { ParetoIcon } from '@/ui/components/icons'
import { cx } from '@/ui/components/styles'

interface PayoffMatrixProps {
  game: NormalFormGame
  analysis: GameAnalysis
}

const isEquilibrium = (analysis: GameAnalysis, row: number, col: number) =>
  analysis.pureEquilibria.some((e) => e.rowMove === row && e.colMove === col)

const isPareto = (analysis: GameAnalysis, row: number, col: number) =>
  analysis.paretoOptimal.some((o) => o.rowMove === row && o.colMove === col)

/** Sayı girişi — boş bırakılınca 0'a düşer ki analiz hiçbir zaman NaN görmesin. */
function PayoffInput({
  value,
  onChange,
  isBest,
  tone,
  label,
}: {
  value: number
  onChange: (value: number) => void
  isBest: boolean
  tone: string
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
      className={cx(
        'w-11 rounded-md border border-transparent bg-transparent py-1 text-center text-sm tabular-nums sm:w-13',
        'hover:border-slate-300 focus:border-slate-400 dark:hover:border-slate-600',
        '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
        isBest ? cx('font-bold', tone) : 'text-slate-500 dark:text-slate-400',
      )}
    />
  )
}

function LabelInput({ player, index, value }: { player: PlayerId; index: number; value: string }) {
  const setLabel = useMatrixStore((s) => s.setLabel)
  const { resolve } = useI18n()

  return (
    <input
      type="text"
      value={resolve(value)}
      onChange={(event) => setLabel(player, index, event.target.value)}
      className="w-full min-w-16 rounded-md border border-transparent bg-transparent px-1 py-1 text-center text-xs font-semibold hover:border-slate-300 focus:border-slate-400 sm:text-sm dark:hover:border-slate-600"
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
    // Büyük matrisler dar ekranda taşar; sayfa değil tablo kaysın.
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="mx-auto border-separate border-spacing-1">
        <thead>
          <tr>
            <td />
            <th
              scope="colgroup"
              colSpan={game.colMoves.length}
              className="pb-0.5 text-[11px] font-medium tracking-wide text-sky-600 uppercase dark:text-sky-400"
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
              <th scope="row" className="pe-1 align-middle text-violet-700 dark:text-violet-300">
                {i === 0 && (
                  <div className="pb-0.5 text-[11px] font-medium tracking-wide text-violet-600 uppercase dark:text-violet-400">
                    {t.matrix.rowPlayer}
                  </div>
                )}
                <LabelInput player={0} index={i} value={rowLabel} />
              </th>

              {game.colMoves.map((_, j) => {
                const cell = game.matrix[i]![j]!
                const nash = isEquilibrium(analysis, i, j)
                const pareto = isPareto(analysis, i, j)
                const outcome = `${resolve(rowLabel)} / ${resolve(game.colMoves[j]!)}`

                return (
                  <td
                    key={j}
                    className={cx(
                      'relative rounded-lg px-1 py-2 text-center ring-1 transition-colors',
                      nash
                        ? 'bg-amber-100 ring-2 ring-amber-500 dark:bg-amber-500/15 dark:ring-amber-500/60'
                        : 'bg-slate-50 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800',
                    )}
                  >
                    {pareto && (
                      <ParetoIcon
                        aria-label={t.matrix.legend.pareto}
                        className="absolute end-1 top-1 size-3 fill-emerald-500 text-emerald-500"
                      />
                    )}
                    <div className="flex items-center justify-center">
                      <PayoffInput
                        value={cell.row}
                        onChange={(value) => setPayoff(i, j, 0, value)}
                        isBest={analysis.bestResponses.row[i]![j]!}
                        tone="text-violet-600 dark:text-violet-400"
                        label={`${t.matrix.rowPlayer}: ${outcome}`}
                      />
                      <span className="text-slate-300 dark:text-slate-700">|</span>
                      <PayoffInput
                        value={cell.col}
                        onChange={(value) => setPayoff(i, j, 1, value)}
                        isBest={analysis.bestResponses.col[i]![j]!}
                        tone="text-sky-600 dark:text-sky-400"
                        label={`${t.matrix.colPlayer}: ${outcome}`}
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
