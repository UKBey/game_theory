import { useEffect, useMemo, useRef, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { Frame, InitialPattern, Neighborhood, UpdateRule } from '@/engine/spatial/types'
import { format, useI18n } from '@/i18n'
import { selectConfig, useSpatialStore } from '@/state/spatialStore'
import { SpatialController } from '@/workers/spatialClient'
import { NewIcon, ResetIcon, RunIcon, SetupIcon, SpatialIcon, StopIcon } from '@/ui/components/icons'
import { Button, Card, Field, SectionTitle } from '@/ui/components/primitives'
import { cx, inputClass, selectClass } from '@/ui/components/styles'
import { ShareButton } from '@/ui/components/ShareButton'
import { useUrlStateOnMount } from '@/lib/useShare'
import { parseSpatialShare } from '@/state/shareState'
import { GridCanvas } from './GridCanvas'
import { CELL_COLORS, rgb } from './painting'

function Legend() {
  const { t } = useI18n()

  const items = [
    { color: CELL_COLORS.stayedCooperate, label: t.spatial.legend.stayedCooperate },
    { color: CELL_COLORS.turnedCooperate, label: t.spatial.legend.turnedCooperate },
    { color: CELL_COLORS.turnedDefect, label: t.spatial.legend.turnedDefect },
    { color: CELL_COLORS.stayedDefect, label: t.spatial.legend.stayedDefect },
  ]

  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <dt className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: rgb(item.color) }} />
          <dd>{item.label}</dd>
        </span>
      ))}
    </dl>
  )
}

/** Sayısal okuma — nesil ve işbirliği oranı. */
function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
    </div>
  )
}

function CooperationChart() {
  const { t } = useI18n()
  const history = useSpatialStore((s) => s.history)

  const data = useMemo(
    () => history.map((point) => ({ ...point, percent: point.cooperation * 100 })),
    [history],
  )

  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold">{t.spatial.chartTitle}</h3>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <XAxis dataKey="generation" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} width={40} unit="%" />
            <Area
              type="monotone"
              dataKey="percent"
              stroke={rgb(CELL_COLORS.stayedCooperate)}
              fill={rgb(CELL_COLORS.stayedCooperate)}
              fillOpacity={0.18}
              isAnimationActive={false}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export function SpatialModule() {
  const { t } = useI18n()
  const store = useSpatialStore()
  const [frame, setFrame] = useState<Frame | null>(null)
  const controllerRef = useRef<SpatialController | null>(null)

  // Paylaşılan bağlantı, simülasyon kurulmadan önce uygulanmalı.
  useUrlStateOnMount((state) => {
    const shared = parseSpatialShare(state, selectConfig(useSpatialStore.getState()))
    if (shared) useSpatialStore.setState(shared)
  })

  const config = selectConfig(store)
  // Yapılandırma alanlarından herhangi biri değişince simülasyon baştan kurulur.
  const configKey = JSON.stringify(config)

  // Worker sayfa boyunca yaşar; simülasyon durumu onun içinde tutulur.
  useEffect(() => {
    const controller = new SpatialController((incoming) => {
      setFrame(incoming)
      useSpatialStore.getState().recordFrame(incoming.generation, incoming.cooperationRate)
    })
    controllerRef.current = controller
    return () => {
      controller.dispose()
      controllerRef.current = null
    }
  }, [])

  // Ayar değişince yeniden kur ve durdur — kullanıcı yeni dünyayı görüp başlatsın.
  useEffect(() => {
    useSpatialStore.getState().setRunning(false)
    useSpatialStore.getState().clearHistory()
    controllerRef.current?.init(JSON.parse(configKey))
  }, [configKey])

  useEffect(() => {
    if (store.running) controllerRef.current?.play(store.fps)
    else controllerRef.current?.pause()
  }, [store.running, store.fps])

  const randomize = () => {
    store.setRunning(false)
    store.clearHistory()
    // Tohumu değiştirmek configKey'i de değiştirir; init efekti devreye girer.
    store.setSeed(Math.floor(Math.random() * 1_000_000))
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-sky-600 sm:text-3xl dark:text-sky-400">
          <SpatialIcon className="size-6 sm:size-7" />
          {t.modules.spatial.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
          {t.spatial.intro}
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Card className="space-y-3">
            <GridCanvas
              frame={frame}
              label={format(t.spatial.canvasLabel, {
                generation: store.generation,
                cooperation: Math.round(store.cooperation * 100),
              })}
            />
            <Legend />
          </Card>
          <CooperationChart />
        </div>

        <div className="space-y-4">
          <Card className="space-y-4">
            <SectionTitle icon={<SetupIcon className="size-4.5 text-slate-400" />}>
              {t.spatial.controls}
            </SectionTitle>

            {/* Sayılar canlı bölgede: simülasyon ilerlerken ekran okuyucu
                kullanan biri de nerede olduğunu takip edebilsin. */}
            <div className="flex gap-4" role="status" aria-live="polite" aria-atomic="true">
              <Readout label={t.spatial.generation} value={String(store.generation)} />
              <Readout
                label={t.spatial.cooperation}
                value={`${Math.round(store.cooperation * 100)}%`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="md"
                onClick={() => store.setRunning(!store.running)}
                tone="bg-sky-600 text-white hover:bg-sky-700"
              >
                {store.running ? <StopIcon className="size-4" /> : <RunIcon className="size-4" />}
                {store.running ? t.spatial.pause : t.spatial.play}
              </Button>
              <Button
                onClick={() => {
                  store.setRunning(false)
                  controllerRef.current?.step()
                }}
              >
                {t.spatial.step}
              </Button>
              <Button
                onClick={() => {
                  store.setRunning(false)
                  store.clearHistory()
                  controllerRef.current?.reset()
                }}
              >
                <ResetIcon className="size-4" />
                {t.spatial.reset}
              </Button>
              <Button onClick={randomize}>
                <NewIcon className="size-4" />
                {t.spatial.randomize}
              </Button>
            </div>

            <ShareButton buildState={() => selectConfig(useSpatialStore.getState())} />

            <Field label={`${t.spatial.speed}: ${store.fps}/s`}>
              <input
                type="range"
                min={1}
                max={30}
                value={store.fps}
                onChange={(event) => store.setFps(Number(event.target.value))}
                className="w-full accent-sky-600"
              />
            </Field>
          </Card>

          <Card className="space-y-3">
            <Field label={`${t.spatial.temptation}: ${store.temptation.toFixed(2)}`}>
              <input
                type="range"
                min={1}
                max={2}
                step={0.01}
                value={store.temptation}
                onChange={(event) => store.setTemptation(Number(event.target.value))}
                className="w-full accent-sky-600"
              />
            </Field>
            <p className="text-xs leading-relaxed text-pretty text-slate-500 dark:text-slate-400">
              {t.spatial.temptationHint}
            </p>

            <Field label={`${t.spatial.size}: ${store.size}×${store.size}`}>
              <input
                type="range"
                min={20}
                max={200}
                step={10}
                value={store.size}
                onChange={(event) => store.setSize(Number(event.target.value))}
                className="w-full accent-sky-600"
              />
            </Field>

            <Field label={t.spatial.initialPattern}>
              <select
                value={store.initialPattern}
                onChange={(event) => store.setInitialPattern(event.target.value as InitialPattern)}
                className={cx(selectClass, 'w-full')}
              >
                <option value="singleDefector">{t.spatial.initialPatterns.singleDefector}</option>
                <option value="random">{t.spatial.initialPatterns.random}</option>
              </select>
            </Field>

            {/* Oran yalnızca rastgele dizilimde anlamlı. */}
            {store.initialPattern === 'random' && (
              <Field
                label={`${t.spatial.cooperatorRatio}: ${Math.round(store.cooperatorRatio * 100)}%`}
              >
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={store.cooperatorRatio}
                  onChange={(event) => store.setCooperatorRatio(Number(event.target.value))}
                  className="w-full accent-sky-600"
                />
              </Field>
            )}

            <Field label={t.spatial.neighborhood}>
              <select
                value={store.neighborhood}
                onChange={(event) => store.setNeighborhood(event.target.value as Neighborhood)}
                className={cx(selectClass, 'w-full')}
              >
                <option value="moore">{t.spatial.neighborhoods.moore}</option>
                <option value="vonNeumann">{t.spatial.neighborhoods.vonNeumann}</option>
              </select>
            </Field>

            <Field label={t.spatial.updateRule}>
              <select
                value={store.updateRule}
                onChange={(event) => store.setUpdateRule(event.target.value as UpdateRule)}
                className={cx(selectClass, 'w-full')}
              >
                <option value="imitateBest">{t.spatial.updateRules.imitateBest}</option>
                <option value="fermi">{t.spatial.updateRules.fermi}</option>
              </select>
            </Field>

            <Field label="Seed">
              <input
                type="number"
                min={0}
                max={999999}
                value={store.seed}
                onChange={(event) => store.setSeed(Number(event.target.value) || 0)}
                className={cx(inputClass, 'w-full tabular-nums')}
              />
            </Field>
          </Card>
        </div>
      </div>
    </div>
  )
}
