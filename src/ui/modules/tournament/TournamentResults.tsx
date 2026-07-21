import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { TournamentResult } from '@/engine/tournament/tournament'
import { format, useI18n } from '@/i18n'
import { useTournamentStore } from '@/state/tournamentStore'
import { findStrategy } from '@/engine/strategies/library'
import { Card, SectionTitle } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'
import { TournamentIcon } from '@/ui/components/icons'

/** İlk üç sıra vurgulanır; gerisi nötr kalır ki sıralama bir bakışta okunsun. */
const BAR_COLORS = ['#059669', '#34d399', '#6ee7b7']
const BAR_DEFAULT = '#cbd5e1'

function useStrategyName() {
  const { t, resolve } = useI18n()
  const customStrategies = useTournamentStore((s) => s.customStrategies)

  return (id: string): string => {
    const custom = customStrategies.find((strategy) => strategy.id === id)
    if (custom) return custom.name || t.rules.namePlaceholder
    const builtIn = findStrategy(id)
    return builtIn ? resolve(builtIn.nameKey) : id
  }
}

/** Karşılaşma matrisinde puanı renk yoğunluğuna çevirir (yüksek puan = koyu yeşil). */
function heatStyle(value: number, min: number, max: number): React.CSSProperties {
  const span = max - min
  const normalized = span > 0 ? (value - min) / span : 0.5
  return {
    backgroundColor: `color-mix(in oklab, var(--color-emerald-500) ${12 + normalized * 55}%, transparent)`,
  }
}

export function TournamentResults({ result }: { result: TournamentResult }) {
  const { t } = useI18n()
  const nameOf = useStrategyName()

  const chartData = result.ranking.map((entry) => ({
    name: nameOf(entry.strategyId),
    score: Number(entry.averageScore.toFixed(3)),
  }))

  const flatScores = result.headToHead.flat()
  const min = Math.min(...flatScores)
  const max = Math.max(...flatScores)

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle
          icon={<TournamentIcon className="size-4.5 text-slate-400" />}
          action={
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {format(t.tournament.results.matches, { count: result.totalMatches })}
            </span>
          }
        >
          {t.tournament.results.title}
        </SectionTitle>

        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-md text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="w-8 py-2">{t.tournament.results.rank}</th>
                <th className="py-2 pe-2">{t.tournament.results.strategy}</th>
                <th className="py-2 pe-2 text-right">{t.tournament.results.averageScore}</th>
                <th className="py-2 pe-2 text-right">{t.tournament.results.cooperation}</th>
                {/* Toplam puan ve galibiyet dökümü dar ekranda gizlenir; asıl ölçü
                    tur başına ortalamadır, gerisi ayrıntı. */}
                <th className="hidden py-2 pe-2 text-right sm:table-cell">
                  {t.tournament.results.totalScore}
                </th>
                <th className="hidden py-2 text-right sm:table-cell">
                  {t.tournament.results.record}
                </th>
              </tr>
            </thead>
            <tbody>
              {result.ranking.map((entry, index) => (
                <tr
                  key={entry.strategyId}
                  className="border-b border-slate-100 last:border-0 dark:border-slate-800/60"
                >
                  <td className="py-2 tabular-nums">
                    <span
                      className={cx(
                        'inline-flex size-5 items-center justify-center rounded-md text-xs font-semibold',
                        index === 0
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 dark:text-slate-500',
                      )}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-2 pe-2 font-medium">{nameOf(entry.strategyId)}</td>
                  <td className="py-2 pe-2 text-right font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {entry.averageScore.toFixed(3)}
                  </td>
                  <td className="py-2 pe-2 text-right tabular-nums">
                    {Math.round(entry.cooperationRate * 100)}%
                  </td>
                  <td className="hidden py-2 pe-2 text-right text-slate-500 tabular-nums sm:table-cell dark:text-slate-400">
                    {entry.totalScore}
                  </td>
                  <td className="hidden py-2 text-right text-slate-500 tabular-nums sm:table-cell dark:text-slate-400">
                    {entry.wins} / {entry.draws} / {entry.losses}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-semibold">{t.tournament.results.chartTitle}</h3>
        <div className="h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                interval={0}
                angle={-30}
                textAnchor="end"
                height={70}
              />
              <YAxis tick={{ fontSize: 10 }} width={36} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={entry.name} fill={BAR_COLORS[index] ?? BAR_DEFAULT} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold">{t.tournament.results.headToHead}</h3>
        <p className="mt-0.5 mb-3 text-xs text-slate-500 dark:text-slate-400">
          {t.tournament.results.headToHeadHint}
        </p>
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="text-xs">
            <thead>
              <tr>
                <th />
                {result.strategyIds.map((id) => (
                  <th
                    key={id}
                    className="px-1 pb-1 text-center font-medium text-slate-500 dark:text-slate-400"
                  >
                    {/* Dikey başlık: 10 strateji yan yana yazıldığında tablo taşardı. */}
                    <span className="inline-block max-w-24 truncate">{nameOf(id)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.strategyIds.map((rowId, i) => (
                <tr key={rowId}>
                  <th className="pe-2 text-right font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                    {nameOf(rowId)}
                  </th>
                  {result.strategyIds.map((colId, j) => {
                    const value = result.headToHead[i]![j]!
                    return (
                      <td
                        key={colId}
                        style={heatStyle(value, min, max)}
                        className="rounded px-1.5 py-1 text-center tabular-nums"
                      >
                        {value.toFixed(2)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
