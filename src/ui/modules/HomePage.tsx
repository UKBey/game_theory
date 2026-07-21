import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'
import { ArrowRightIcon } from '@/ui/components/icons'
import { cx } from '@/ui/components/styles'
import { MODULES } from './registry'

export function HomePage() {
  const { t } = useI18n()

  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="mx-auto max-w-2xl space-y-4 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          {t.home.heading}
        </h1>
        <p className="text-base text-pretty text-slate-600 sm:text-lg dark:text-slate-300">
          {t.home.intro}
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-center text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {t.home.pickModule}
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {MODULES.map(({ key, path, Icon, accent, phase }) => (
            <Link
              key={path}
              to={path}
              className={cx(
                'group flex gap-4 rounded-2xl p-4 ring-1 transition-all sm:p-5',
                'hover:-translate-y-0.5 hover:shadow-md',
                accent.surface,
              )}
            >
              <Icon className={cx('size-6 shrink-0', accent.text)} />

              <div className="min-w-0 flex-1 space-y-1">
                <h3 className={cx('flex items-center gap-1.5 font-semibold', accent.text)}>
                  {t.modules[key].title}
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
                </h3>
                <p className="text-sm text-pretty text-slate-600 dark:text-slate-300">
                  {t.modules[key].summary}
                </p>
                {/* Henüz yazılmamış modüller net biçimde işaretlensin ki
                    kullanıcı tıklayıp boş bir sayfayla karşılaşmasın. */}
                {phase > 2 && (
                  <span className="inline-block rounded-md bg-white/70 px-1.5 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-950/40 dark:text-slate-400">
                    {t.common.comingSoon}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
