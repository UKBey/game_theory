import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'
import { InfoTooltip } from '@/ui/components/InfoTooltip'
import { MODULES } from './registry'

export function HomePage() {
  const { t } = useI18n()

  return (
    <div className="space-y-10">
      <section className="space-y-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          <span className="bg-gradient-to-r from-violet-600 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
            {t.home.heading}
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-300">
          {t.home.intro}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t.concepts.nashEquilibrium.term}:{' '}
          <InfoTooltip
            term={t.concepts.nashEquilibrium.term}
            explanation={t.concepts.nashEquilibrium.explanation}
          />
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-center text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {t.home.pickModule}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {MODULES.map((module) => (
            <Link
              key={module.path}
              to={module.path}
              className={`group rounded-2xl p-6 ring-1 transition-all hover:-translate-y-0.5 hover:shadow-lg ${module.accent.bg} ${module.accent.ring}`}
            >
              <div className="mb-3 text-3xl" aria-hidden="true">
                {module.icon}
              </div>
              <h3 className={`text-xl font-semibold ${module.accent.text}`}>
                {t.modules[module.key].title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {t.modules[module.key].summary}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
