import { useI18n } from '@/i18n'
import type { EssAnalysis } from '@/engine/evolution/ess'
import type { Trajectory } from '@/engine/evolution/replicator'
import { fitness } from '@/engine/evolution/replicator'

/**
 * İki stratejili oyunun faz çizgisi.
 *
 * Popülasyon durumu tek bir sayıya (ilk stratejinin payı) indiği için tüm
 * dinamik bir doğru parçasına sığar. Oklar akış yönünü, noktalar dengeleri
 * gösterir — hangi dengenin çekici hangisinin itici olduğu buradan okunur.
 */
function PhaseLine({
  payoff,
  ess,
  labels,
}: {
  payoff: readonly (readonly number[])[]
  ess: EssAnalysis
  labels: readonly string[]
}) {
  const { t } = useI18n()

  // Akış yönünü birkaç örnek noktada ölçüyoruz: dx/dt işareti hangi yöne
  // gidildiğini söyler, büyüklüğü burada önemsiz.
  const samples = [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9].map((x) => {
    const fitnesses = fitness(payoff, [x, 1 - x])
    return { x, rightward: fitnesses[0]! > fitnesses[1]! }
  })

  const fixedPoints = [
    { x: 0, stable: ess.pureEss.includes(1) },
    { x: 1, stable: ess.pureEss.includes(0) },
    ...(ess.interior ? [{ x: ess.interior.share, stable: ess.interior.stable }] : []),
  ]

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 100 26" className="w-full" role="img" aria-label={t.evolution.phase.title}>
        <line x1="4" y1="13" x2="96" y2="13" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="0.6" />

        {samples.map(({ x, rightward }) => {
          const cx = 4 + x * 92
          const direction = rightward ? 1 : -1
          return (
            <path
              key={x}
              d={`M ${cx - direction * 2.2} 13 L ${cx + direction * 2.2} 13 M ${cx + direction * 0.6} 11.6 L ${cx + direction * 2.2} 13 L ${cx + direction * 0.6} 14.4`}
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeWidth="0.7"
              fill="none"
            />
          )
        })}

        {fixedPoints.map((point) => (
          <circle
            key={point.x}
            cx={4 + point.x * 92}
            cy={13}
            r={2}
            strokeWidth="0.8"
            // Dolu = çekici (kararlı), boş = itici (kararsız).
            className={
              point.stable
                ? 'fill-violet-600 stroke-violet-600'
                : 'fill-white stroke-violet-600 dark:fill-slate-900'
            }
          />
        ))}
      </svg>

      <div className="flex justify-between text-xs font-medium">
        <span>100% {labels[1]}</span>
        <span>100% {labels[0]}</span>
      </div>
      <p className="text-xs text-pretty text-slate-500 dark:text-slate-400">
        {t.evolution.phase.lineHint}
      </p>
    </div>
  )
}

/**
 * Üç stratejili oyunun simpleksi.
 *
 * Üç payın toplamı 1 olduğu için durum uzayı bir üçgendir: her köşe saf bir
 * popülasyon, iç noktalar karışımlar. Yörünge bu üçgende bir yol çizer —
 * Taş-Kağıt-Makas'ın kapalı çevrimi ancak böyle görünür.
 */
function Simplex({ trajectory, labels }: { trajectory: Trajectory; labels: readonly string[] }) {
  const { t } = useI18n()

  // Köşeler: üst (strateji 0), sol alt (1), sağ alt (2).
  const corners = [
    [50, 6],
    [8, 82],
    [92, 82],
  ] as const

  const project = (shares: readonly number[]) => {
    const x = shares.reduce((sum, share, i) => sum + share * corners[i]![0], 0)
    const y = shares.reduce((sum, share, i) => sum + share * corners[i]![1], 0)
    return [x, y] as const
  }

  const path = trajectory.shares
    .map((shares, index) => {
      const [x, y] = project(shares)
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')

  const start = project(trajectory.shares[0]!)
  const end = project(trajectory.shares.at(-1)!)

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 100 92" className="w-full" role="img" aria-label={t.evolution.phase.title}>
        <polygon
          points={corners.map(([x, y]) => `${x},${y}`).join(' ')}
          className="fill-slate-50 stroke-slate-300 dark:fill-slate-950 dark:stroke-slate-700"
          strokeWidth="0.6"
        />
        <path d={path} className="stroke-violet-500" strokeWidth="0.9" fill="none" />
        <circle cx={start[0]} cy={start[1]} r={1.6} className="fill-slate-400" />
        <circle cx={end[0]} cy={end[1]} r={2} className="fill-violet-600" />

        {corners.map(([x, y], index) => (
          <text
            key={labels[index]}
            x={x}
            y={index === 0 ? y - 1.5 : y + 6}
            textAnchor="middle"
            className="fill-slate-600 text-[5px] font-medium dark:fill-slate-300"
          >
            {labels[index]}
          </text>
        ))}
      </svg>
      <p className="text-xs text-pretty text-slate-500 dark:text-slate-400">
        {t.evolution.phase.simplexHint}
      </p>
    </div>
  )
}

export function PhasePortrait({
  payoff,
  ess,
  labels,
  trajectory,
}: {
  payoff: readonly (readonly number[])[]
  ess: EssAnalysis
  labels: readonly string[]
  trajectory: Trajectory
}) {
  const { t } = useI18n()

  if (payoff.length === 2) return <PhaseLine payoff={payoff} ess={ess} labels={labels} />
  if (payoff.length === 3) return <Simplex trajectory={trajectory} labels={labels} />

  return (
    <p className="text-sm text-slate-500 dark:text-slate-400">{t.evolution.phase.unsupported}</p>
  )
}
