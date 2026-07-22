import { useMemo } from 'react'
import { classicGames } from '@/engine/games/classic'
import { analyzeGame } from '@/engine/solver'
import { useI18n } from '@/i18n'
import { MAX_MATRIX_SIZE, useMatrixStore } from '@/state/matrixStore'
import {
  AddIcon,
  InfoIcon,
  MatrixIcon,
  ParetoIcon,
  RemoveIcon,
  ResetIcon,
} from '@/ui/components/icons'
import { Button, Card, Field } from '@/ui/components/primitives'
import { cx, selectClass } from '@/ui/components/styles'
import { ShareButton } from '@/ui/components/ShareButton'
import { useUrlStateOnMount } from '@/lib/useShare'
import { parseMatrixShare } from '@/state/shareState'
import { AnalysisPanel } from './AnalysisPanel'
import { PayoffMatrix } from './PayoffMatrix'

function Toolbar() {
  const { t, resolve } = useI18n()
  const game = useMatrixStore((s) => s.game)
  const selectPreset = useMatrixStore((s) => s.selectPreset)
  const addMove = useMatrixStore((s) => s.addMove)
  const removeMove = useMatrixStore((s) => s.removeMove)
  const reset = useMatrixStore((s) => s.reset)

  const rows = game.matrix.length
  const cols = game.matrix[0]?.length ?? 0

  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <Field label={t.matrix.presets} className="min-w-44 flex-1 sm:flex-none">
        <select
          value={game.id}
          onChange={(event) => selectPreset(event.target.value)}
          className={cx(selectClass, 'w-full sm:w-56')}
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
      </Field>

      {/* Boyut kontrolleri: sayı ortada, artı/eksi iki yanda — mobilde de sığar. */}
      <div className="flex gap-4">
        <Field label={t.matrix.rowPlayer}>
          <div className="flex items-center gap-1">
            <Button
              aria-label={t.matrix.removeRow}
              onClick={() => removeMove(0)}
              disabled={rows <= 2}
            >
              <RemoveIcon className="size-4" />
            </Button>
            <span className="w-5 text-center text-sm font-semibold tabular-nums">{rows}</span>
            <Button
              aria-label={t.matrix.addRow}
              onClick={() => addMove(0)}
              disabled={rows >= MAX_MATRIX_SIZE}
            >
              <AddIcon className="size-4" />
            </Button>
          </div>
        </Field>

        <Field label={t.matrix.colPlayer}>
          <div className="flex items-center gap-1">
            <Button
              aria-label={t.matrix.removeCol}
              onClick={() => removeMove(1)}
              disabled={cols <= 2}
            >
              <RemoveIcon className="size-4" />
            </Button>
            <span className="w-5 text-center text-sm font-semibold tabular-nums">{cols}</span>
            <Button
              aria-label={t.matrix.addCol}
              onClick={() => addMove(1)}
              disabled={cols >= MAX_MATRIX_SIZE}
            >
              <AddIcon className="size-4" />
            </Button>
          </div>
        </Field>
      </div>

      <Button onClick={reset} className="self-end">
        <ResetIcon className="size-4" />
        {t.matrix.reset}
      </Button>

      <span className="self-end">
        <ShareButton buildState={() => useMatrixStore.getState().game} />
      </span>
    </div>
  )
}

/**
 * Seçili hazır oyunun mantığını anlatan not.
 *
 * Matris tek başına "neden bu oyun ilginç?" sorusunu cevaplamıyor; öğrenci
 * sayıları görüyor ama hikâyeyi görmüyordu. Kullanıcı matrisi değiştirip oyun
 * "özel" hâle gelince not kaybolur, çünkü artık o hikâyeyi anlatmıyor olabilir.
 */
function GameDescription() {
  const { resolve } = useI18n()
  const game = useMatrixStore((s) => s.game)
  if (!game.descriptionKey) return null

  return (
    <p className="flex gap-2.5 rounded-xl bg-violet-50 px-3 py-2.5 text-sm leading-relaxed text-pretty text-slate-700 dark:bg-violet-500/10 dark:text-slate-300">
      <InfoIcon className="mt-0.5 size-4 shrink-0 text-violet-500" />
      {resolve(game.descriptionKey)}
    </p>
  )
}

function Legend() {
  const { t } = useI18n()

  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
      <span className="flex items-center gap-1.5">
        <dt className="font-bold text-violet-600 dark:text-violet-400">3</dt>
        <dd>{t.matrix.legend.rowBest}</dd>
      </span>
      <span className="flex items-center gap-1.5">
        <dt className="font-bold text-sky-600 dark:text-sky-400">3</dt>
        <dd>{t.matrix.legend.colBest}</dd>
      </span>
      <span className="flex items-center gap-1.5">
        <dt className="size-3 rounded-sm bg-amber-100 ring-2 ring-amber-500 dark:bg-amber-500/15" />
        <dd>{t.matrix.legend.nash}</dd>
      </span>
      <span className="flex items-center gap-1.5">
        <dt>
          <ParetoIcon className="size-3 fill-emerald-500 text-emerald-500" />
        </dt>
        <dd>{t.matrix.legend.pareto}</dd>
      </span>
    </dl>
  )
}

export function MatrixModule() {
  const { t } = useI18n()
  const game = useMatrixStore((s) => s.game)

  // Paylaşılan bağlantıyla açıldıysa matrisi oradan kur.
  useUrlStateOnMount((state) => {
    const shared = parseMatrixShare(state)
    if (shared) useMatrixStore.setState({ game: shared })
  })

  // Analiz saf ve ucuz; yalnızca matris değiştiğinde yeniden hesaplanır.
  const analysis = useMemo(() => analyzeGame(game), [game])

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-violet-600 sm:text-3xl dark:text-violet-400">
          <MatrixIcon className="size-6 sm:size-7" />
          {t.modules.matrix.title}
        </h1>
        <p className="text-sm text-pretty text-slate-600 dark:text-slate-300">
          {t.matrix.editHint}
        </p>
      </header>

      <Card className="space-y-3">
        <Toolbar />
        <GameDescription />
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Card className="space-y-3 self-start">
          <PayoffMatrix game={game} analysis={analysis} />
          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            {t.matrix.payoffOrder}
          </p>
          <hr className="border-slate-200 dark:border-slate-800" />
          <Legend />
        </Card>

        <AnalysisPanel game={game} analysis={analysis} />
      </div>
    </div>
  )
}
