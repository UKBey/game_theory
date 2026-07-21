import { format, useI18n } from '@/i18n'
import { cx } from '@/ui/components/styles'
import type { ModuleMeta } from './registry'

/**
 * Henüz yazılmamış modüller için geçici ekran.
 * Her modül kendi fazında gerçek içerikle değiştirilecek.
 */
export function ModulePlaceholder({ module }: { module: ModuleMeta }) {
  const { t } = useI18n()
  const meta = t.modules[module.key]
  const { Icon, accent } = module

  return (
    <div className="mx-auto max-w-md space-y-5 py-12 text-center sm:py-20">
      <span
        className={cx('inline-flex rounded-2xl p-4 ring-1', accent.surface)}
        aria-hidden="true"
      >
        <Icon className={cx('size-8', accent.text)} />
      </span>

      <div className="space-y-2">
        <h1 className={cx('text-2xl font-bold', accent.text)}>{meta.title}</h1>
        <p className="text-pretty text-slate-600 dark:text-slate-300">{meta.summary}</p>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        <span className="font-medium">{t.common.comingSoon}</span>
        {' · '}
        {format(t.common.plannedFor, { phase: module.phase })}
      </p>
    </div>
  )
}
