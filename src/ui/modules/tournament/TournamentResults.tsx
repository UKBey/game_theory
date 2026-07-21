import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import type { TournamentResult } from '@/engine/tournament/tournament'
import { format, useI18n } from '@/i18n'
import { useTournamentStore } from '@/state/tournamentStore'
import { findStrategy } from '@/engine/strategies/library'

/** Sıralamada birinciyi vurgulamak için kullanılan renk skalası. */
const BAR_COLORS = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0']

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
  return { backgroundColor: `color-mix(in oklab, var(--color-emerald-500) ${18 + normalized * 55}%, transparent)` }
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
    <div className="space-y-6">
      <section className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">{t.tournament.results.title}</h2>
          <span className="text-sm text-slate-500 dark:text-slate-400">
            {format(t.tournament.results.matches, { count: result.totalMatches })}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pe-2">{t.tournament.results.rank}</th>
                <th className="py-2 pe-2">{t.tournament.results.strategy}</th>
                <th className="py-2 pe-2 text-right">{t.tournament.results.averageScore}</th>
                <th className="py-2 pe-2 text-right">{t.tournament.results.totalScore}</th>
                <th className="py-2 pe-2 text-right">{t.tournament.results.cooperation}</th>
                <th className="py-2 text-right">{t.tournament.results.record}</th>
              </tr>
            </thead>
            <tbody>
              {result.ranking.map((entry, index) => (
                <tr
                  key={entry.strategyId}
                  className="border-b border-slate-100 last:border-0 dark:border-slate-800/60"
                >
                  <td className="py-2 pe-2 tabular-nums text-slate-500 dark:text-slate-400">
                    {index + 1}
                  </td>
                  <td className="py-2 pe-2 font-medium">{nameOf(entry.strategyId)}</td>
                  <td className="py-2 pe-2 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {entry.averageScore.toFixed(3)}
                  </td>
                  <td className="py-2 pe-2 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {entry.totalScore}
                  </td>
                  <td className="py-2 pe-2 text-right tabular-nums">
                    {Math.round(entry.cooperationRate * 100)}%
                  </td>
                  <td className="py-2 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {entry.wins} / {entry.draws} / {entry.losses}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h3 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {t.tournament.results.chartTitle}
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11 }} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={entry.name} fill={BAR_COLORS[Math.min(index, BAR_COLORS.length - 1)]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="space-y-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h3 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {t.tournament.results.headToHead}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t.tournament.results.headToHeadHint}
        </p>
        <div className="overflow-x-auto">
          <table className="text-sm">
            <thead>
              <tr>
                <th />
                {result.strategyIds.map((id) => (
                  <th
                    key={id}
                    className="px-2 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400"
                  >
                    {nameOf(id)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.strategyIds.map((rowId, i) => (
                <tr key={rowId}>
                  <th className="pe-2 text-right text-xs font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                    {nameOf(rowId)}
                  </th>
                  {result.strategyIds.map((colId, j) => {
                    const value = result.headToHead[i]![j]!
                    return (
                      <td
                        key={colId}
                        style={heatStyle(value, min, max)}
                        className="rounded px-2 py-1 text-center tabular-nums"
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
      </section>
    </div>
  )
}
