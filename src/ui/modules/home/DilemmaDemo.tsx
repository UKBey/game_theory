import { useState } from 'react'
import { Link } from 'react-router-dom'
import { prisonersDilemma } from '@/engine/games/classic'
import { format, useI18n } from '@/i18n'
import { encodeState, STATE_PARAM } from '@/lib/urlState'
import { ArrowRightIcon, CheckIcon, InfoIcon, WarningIcon } from '@/ui/components/icons'
import { Button, Card } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'

/**
 * Fiyat savaşı demosu — sayfanın öğretici çekirdeği.
 *
 * Anlatmak yerine *gösteriyor*: kullanıcı bir hamle seçer, iki olası rakip
 * tepkisinde ne kazanacağını yan yana görür ve baskınlığı kendi gözüyle
 * keşfeder. Ancak ondan sonra tuzak açıklanır — sıra önemli, çünkü kişi önce
 * "kırmak mantıklı" sonucuna kendi varmalı ki paradoks etkili olsun.
 *
 * Sayılar Mahkumun İkilemi'nin matrisinden alınıyor; hikâye değişiyor ama
 * uygulamanın geri kalanıyla aynı oyunu anlatıyor.
 */

/** 0 = fiyatı yüksek tut (işbirliği), 1 = fiyatı kır (ihanet). */
type Move = 0 | 1

const payoff = (mine: Move, theirs: Move) => prisonersDilemma.matrix[mine]![theirs]!.row

/** Tek bir "eğer o şunu yaparsa" karşılaştırması. */
function Outcome({
  title,
  theirMove,
  chosen,
}: {
  title: string
  theirMove: Move
  chosen: Move
}) {
  const { t } = useI18n()
  const options: Move[] = [0, 1]
  const best = payoff(1, theirMove) > payoff(0, theirMove) ? 1 : 0

  return (
    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
      <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>

      <div className="space-y-1.5">
        {options.map((move) => {
          const isChosen = move === chosen
          const isBest = move === best
          return (
            <div
              key={move}
              className={cx(
                'flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-sm ring-1',
                isChosen
                  ? 'bg-violet-50 ring-violet-300 dark:bg-violet-500/10 dark:ring-violet-500/30'
                  : 'ring-transparent',
              )}
            >
              <span className={cx('flex items-center gap-1.5', isChosen && 'font-semibold')}>
                {move === 0 ? t.home.demo.keepHigh : t.home.demo.cut}
                {isChosen && (
                  <span className="text-xs font-normal text-violet-600 dark:text-violet-400">
                    ({t.home.demo.yourChoice})
                  </span>
                )}
              </span>

              <span
                className={cx(
                  'flex shrink-0 items-center gap-1.5 tabular-nums',
                  isBest
                    ? 'font-bold text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400',
                )}
              >
                {format(t.home.demo.points, { value: payoff(move, theirMove) })}
                {isBest && <CheckIcon className="size-3.5" />}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function DilemmaDemo() {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<Move | null>(null)
  const [revealed, setRevealed] = useState(false)

  const choose = (move: Move) => {
    setChosen(move)
    setRevealed(false)
  }

  return (
    <Card className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{t.home.demo.heading}</h3>
        <p className="leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
          {t.home.demo.intro}
        </p>
      </div>

      <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
        <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          {t.home.demo.rulesTitle}
        </p>
        <ul className="space-y-1.5 text-sm text-pretty text-slate-600 dark:text-slate-300">
          {[t.home.demo.ruleBoth, t.home.demo.ruleOneCuts, t.home.demo.ruleBothCut].map((rule) => (
            <li key={rule} className="flex gap-2">
              <span aria-hidden="true" className="text-slate-400">
                •
              </span>
              {rule}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2.5">
        <p className="font-medium">{t.home.demo.prompt}</p>
        <div className="flex flex-wrap gap-2">
          {([0, 1] as Move[]).map((move) => (
            <Button
              key={move}
              size="md"
              onClick={() => choose(move)}
              aria-pressed={chosen === move}
              tone={
                chosen === move
                  ? 'bg-violet-600 text-white hover:bg-violet-700'
                  : 'border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
              }
            >
              {move === 0 ? t.home.demo.keepHigh : t.home.demo.cut}
            </Button>
          ))}
        </div>
      </div>

      {chosen !== null && (
        // Sonuç dinamik olarak beliriyor; ekran okuyucu kullananlar da fark etsin.
        <div className="space-y-4" role="region" aria-live="polite">
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold">{t.home.demo.compareTitle}</h4>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Outcome title={t.home.demo.theyKeepHigh} theirMove={0} chosen={chosen} />
              <Outcome title={t.home.demo.theyCut} theirMove={1} chosen={chosen} />
            </div>
          </div>

          <p className="flex gap-2.5 rounded-xl bg-sky-50 px-3 py-2.5 text-sm leading-relaxed text-pretty text-slate-700 dark:bg-sky-500/10 dark:text-slate-300">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-sky-500" />
            {t.home.demo.insight}
          </p>

          {!revealed ? (
            <Button size="md" onClick={() => setRevealed(true)}>
              {t.home.demo.revealPrompt}
              <ArrowRightIcon className="size-4 rtl:rotate-180" />
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2 rounded-xl bg-rose-50 p-4 dark:bg-rose-500/10">
                <h4 className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300">
                  <WarningIcon className="size-4" />
                  {t.home.demo.twistTitle}
                </h4>
                <p className="text-sm leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
                  {t.home.demo.twistBody}
                </p>
                <p className="text-sm leading-relaxed text-pretty text-slate-700 dark:text-slate-300">
                  {t.home.demo.twistClose}
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-sm font-semibold">{t.home.demo.nameTitle}</h4>
                <p className="text-sm leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
                  {t.home.demo.nameBody}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button onClick={() => choose(chosen === 0 ? 1 : 0)}>
                  {t.home.demo.tryAgain}
                </Button>
                {/* Aynı oyunu araca taşıyoruz: okuduğu şeyi hemen kurcalayabilsin. */}
                <Link
                  to={`/matrix?${STATE_PARAM}=${encodeState(prisonersDilemma)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-violet-700 transition-colors hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-500/10"
                >
                  {t.home.demo.openInMatrix}
                  <ArrowRightIcon className="size-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
