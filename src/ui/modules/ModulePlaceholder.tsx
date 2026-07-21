import { format, useI18n } from '@/i18n'
import type { ModuleMeta } from './registry'

/**
 * Henüz yazılmamış modüller için geçici ekran.
 *
 * Faz 0'da navigasyonun uçtan uca çalıştığını göstermek için var; her modül
 * kendi fazında gerçek içerikle değiştirilecek.
 */
export function ModulePlaceholder({ module }: { module: ModuleMeta }) {
  const { t } = useI18n()
  const meta = t.modules[module.key]

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-12 text-center">
      <div className="text-6xl" aria-hidden="true">
        {module.icon}
      </div>

      <div className="space-y-2">
        <h1 className={`text-3xl font-bold ${module.accent.text}`}>{meta.title}</h1>
        <p className="text-slate-600 dark:text-slate-300">{meta.summary}</p>
      </div>

      <div
        className={`inline-flex flex-col gap-1 rounded-xl px-5 py-3 ring-1 ${module.accent.bg} ${module.accent.ring}`}
      >
        <span className="font-semibold">{t.common.comingSoon}</span>
        <span className="text-sm text-slate-600 dark:text-slate-300">
          {format(t.common.plannedFor, { phase: module.phase })}
        </span>
      </div>
    </div>
  )
}
