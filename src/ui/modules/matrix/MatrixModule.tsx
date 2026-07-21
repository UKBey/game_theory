import { useMemo } from 'react'
import { classicGames } from '@/engine/games/classic'
import { analyzeGame } from '@/engine/solver'
import { useI18n } from '@/i18n'
import { useMatrixStore } from '@/state/matrixStore'
import { AnalysisPanel } from './AnalysisPanel'
import { PayoffMatrix } from './PayoffMatrix'

function Toolbar() {
  const { t, resolve } = useI18n()
  const game = useMatrixStore((s) => s.game)
  const selectPreset = useMatrixStore((s) => s.selectPreset)
  const addMove = useMatrixStore((s) => s.addMove)
  const removeMove = useMatrixStore((s) => s.removeMove)
  const reset = useMatrixStore((s) => s.reset)

  const buttonClass =
    'rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800'

  const rows = game.matrix.length
  const cols = game.matrix[0]?.length ?? 0

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {t.matrix.presets}
        </span>
        <select
          value={game.id}
          onChange={(event) => selectPreset(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-900"
        >
          {/* Kullanıcı matrisi değiştirdiğinde oyun "özel" olur; seçicinin boş
              görünmemesi için bu durumu ayrı bir seçenek olarak gösteriyoruz. */}
          {game.id === 'custom' && <option value="custom">{t.matrix.custom}</option>}
          {classicGames.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {resolve(preset.nameKey)}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={buttonClass} onClick={() => addMove(0)}>
          + {t.matrix.addRow}
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => removeMove(0)}
          disabled={rows <= 2}
        >
          − {t.matrix.removeRow}
        </button>
        <button type="button" className={buttonClass} onClick={() => addMove(1)}>
          + {t.matrix.addCol}
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => removeMove(1)}
          disabled={cols <= 2}
        >
          − {t.matrix.removeCol}
        </button>
        <button type="button" className={buttonClass} onClick={reset}>
          ↺ {t.matrix.reset}
        </button>
      </div>
    </div>
  )
}

function Legend() {
  const { t } = useI18n()

  const items = [
    { swatch: 'text-violet-600 dark:text-violet-400 font-bold', mark: '3', label: t.matrix.legend.rowBest },
    { swatch: 'text-sky-600 dark:text-sky-400 font-bold', mark: '3', label: t.matrix.legend.colBest },
    { swatch: 'bg-amber-100 dark:bg-amber-500/15 ring-2 ring-amber-500 rounded px-1', mark: '', label: t.matrix.legend.nash },
    { swatch: 'text-emerald-600 dark:text-emerald-400', mark: '★', label: t.matrix.legend.pareto },
  ]

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span className={`inline-block min-w-4 text-center tabular-nums ${item.swatch}`}>
            {item.mark || ' '}
          </span>
          {item.label}
        </span>
      ))}
    </div>
  )
}

export function MatrixModule() {
  const { t } = useI18n()
  const game = useMatrixStore((s) => s.game)

  // Analiz saf ve ucuz; yalnızca matris değiştiğinde yeniden hesaplanır.
  const analysis = useMemo(() => analyzeGame(game), [game])

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-violet-600 dark:text-violet-400">
          {t.modules.matrix.title}
        </h1>
        <p className="text-slate-600 dark:text-slate-300">{t.matrix.editHint}</p>
      </header>

      <Toolbar />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          <PayoffMatrix game={game} analysis={analysis} />
          <Legend />
        </div>

        <AnalysisPanel game={game} analysis={analysis} />
      </div>
    </div>
  )
}
