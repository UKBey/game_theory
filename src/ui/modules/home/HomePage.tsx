import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'
import {
  ArrowRightIcon,
  DominanceIcon,
  EquilibriumIcon,
  EvolutionIcon,
  MatrixIcon,
  ParetoIcon,
  SpatialIcon,
  StrategiesIcon,
  TournamentIcon,
} from '@/ui/components/icons'
import { Card } from '@/ui/components/primitives'
import { cx } from '@/ui/components/styles'
import { MODULES } from '../registry'
import { DilemmaDemo } from './DilemmaDemo'

/**
 * Ana sayfa — oyun teorisine sıfırdan giriş.
 *
 * Sıralama bilinçli: önce tek bir fikir, sonra kullanıcının kendi oynadığı bir
 * örnek, ancak ondan sonra terimler. Tanımlarla başlamak, terimleri henüz bir
 * karşılığı olmadan okutmak demekti; oysa örnek yaşandıktan sonra "baskın
 * strateji" zaten deneyimlenmiş bir şeyin adı oluyor.
 */

function Section({
  id,
  heading,
  body,
  children,
}: {
  id?: string
  heading: string
  body?: string
  children?: ReactNode
}) {
  return (
    <section id={id} className="space-y-4">
      <div className="max-w-2xl space-y-2">
        <h2 className="text-xl font-bold sm:text-2xl">{heading}</h2>
        {body && (
          <p className="leading-relaxed text-pretty text-slate-600 dark:text-slate-300">{body}</p>
        )}
      </div>
      {children}
    </section>
  )
}

/** Başlık + metin taşıyan küçük kart; sayfadaki üç listede de aynı ritim. */
function InfoCard({
  icon,
  title,
  body,
  tone,
}: {
  icon?: ReactNode
  title: string
  body: string
  tone?: string
}) {
  return (
    <Card className="space-y-1.5">
      <h3 className={cx('flex items-center gap-2 font-semibold', tone)}>
        {icon}
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
        {body}
      </p>
    </Card>
  )
}

function Hero() {
  const { t } = useI18n()

  return (
    <section className="space-y-5 py-4 sm:py-8">
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-medium tracking-wide text-violet-600 uppercase dark:text-violet-400">
          {t.home.hero.eyebrow}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
          {t.home.hero.heading}
        </h1>
        <p className="text-lg leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
          {t.home.hero.lead}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href="#demo"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700"
        >
          {t.home.hero.cta}
          <ArrowRightIcon className="size-4 rtl:rotate-180" />
        </a>
        <a
          href="#tools"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {t.home.hero.skip}
        </a>
      </div>
    </section>
  )
}

function CoreIdea() {
  const { t } = useI18n()

  const ingredients = [
    { icon: <StrategiesIcon className="size-4" />, title: t.home.core.players, body: t.home.core.playersBody },
    { icon: <DominanceIcon className="size-4" />, title: t.home.core.strategies, body: t.home.core.strategiesBody },
    { icon: <MatrixIcon className="size-4" />, title: t.home.core.payoffs, body: t.home.core.payoffsBody },
  ]

  return (
    <Section heading={t.home.core.heading} body={t.home.core.body}>
      <Card className="max-w-2xl space-y-1.5 border-s-4 border-s-violet-500">
        <h3 className="font-semibold">{t.home.core.exampleTitle}</h3>
        <p className="leading-relaxed text-pretty text-slate-600 dark:text-slate-300">
          {t.home.core.exampleBody}
        </p>
      </Card>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {t.home.core.ingredientsTitle}
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {ingredients.map((item) => (
            <InfoCard key={item.title} {...item} tone="text-violet-600 dark:text-violet-400" />
          ))}
        </div>
      </div>
    </Section>
  )
}

function Concepts() {
  const { t } = useI18n()

  const concepts = [
    { icon: <MatrixIcon className="size-4" />, title: t.home.concepts.payoffTitle, body: t.home.concepts.payoffBody },
    { icon: <StrategiesIcon className="size-4" />, title: t.home.concepts.strategyTitle, body: t.home.concepts.strategyBody },
    { icon: <DominanceIcon className="size-4" />, title: t.home.concepts.dominantTitle, body: t.home.concepts.dominantBody },
    { icon: <EquilibriumIcon className="size-4" />, title: t.home.concepts.nashTitle, body: t.home.concepts.nashBody },
    { icon: <ParetoIcon className="size-4" />, title: t.home.concepts.paretoTitle, body: t.home.concepts.paretoBody },
  ]

  return (
    <Section heading={t.home.concepts.heading} body={t.home.concepts.body}>
      <div className="grid gap-3 sm:grid-cols-2">
        {concepts.map((concept) => (
          <InfoCard key={concept.title} {...concept} />
        ))}
      </div>
    </Section>
  )
}

/** Oyun türleri — her biri bir modüle karşılık gelir, o modülün rengini taşır. */
function Kinds() {
  const { t } = useI18n()

  const kinds = [
    {
      icon: <MatrixIcon className="size-4" />,
      title: t.home.kinds.onceTitle,
      body: t.home.kinds.onceBody,
      tone: 'text-violet-600 dark:text-violet-400',
    },
    {
      icon: <TournamentIcon className="size-4" />,
      title: t.home.kinds.repeatedTitle,
      body: t.home.kinds.repeatedBody,
      tone: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      icon: <SpatialIcon className="size-4" />,
      title: t.home.kinds.neighboursTitle,
      body: t.home.kinds.neighboursBody,
      tone: 'text-sky-600 dark:text-sky-400',
    },
    {
      icon: <EvolutionIcon className="size-4" />,
      title: t.home.kinds.populationTitle,
      body: t.home.kinds.populationBody,
      tone: 'text-amber-600 dark:text-amber-400',
    },
  ]

  return (
    <Section heading={t.home.kinds.heading} body={t.home.kinds.body}>
      <div className="grid gap-3 sm:grid-cols-2">
        {kinds.map((kind) => (
          <InfoCard key={kind.title} {...kind} />
        ))}
      </div>
    </Section>
  )
}

function Reality() {
  const { t } = useI18n()

  const examples = [
    t.home.reality.pricing,
    t.home.reality.traffic,
    t.home.reality.vaccine,
    t.home.reality.climate,
    t.home.reality.queue,
    t.home.reality.trust,
  ]

  return (
    <Section heading={t.home.reality.heading} body={t.home.reality.body}>
      <ul className="grid gap-2 sm:grid-cols-2">
        {examples.map((example) => (
          <li
            key={example}
            className="flex gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-pretty text-slate-600 dark:bg-slate-900 dark:text-slate-300"
          >
            <span aria-hidden="true" className="text-slate-400">
              →
            </span>
            {example}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Tools() {
  const { t } = useI18n()

  return (
    <Section id="tools" heading={t.home.next.heading} body={t.home.next.body}>
      <div className="grid gap-3 sm:grid-cols-2">
        {MODULES.map(({ key, path, Icon, accent }) => (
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
            </div>
          </Link>
        ))}
      </div>
    </Section>
  )
}

export function HomePage() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <Hero />
      <CoreIdea />
      <div id="demo" className="scroll-mt-20">
        <DilemmaDemo />
      </div>
      <Concepts />
      <Kinds />
      <Reality />
      <Tools />
    </div>
  )
}
