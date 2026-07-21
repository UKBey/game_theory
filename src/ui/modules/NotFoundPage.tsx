import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'
import { BackIcon, NotFoundIcon } from '@/ui/components/icons'

export function NotFoundPage() {
  const { t } = useI18n()

  return (
    <div className="mx-auto max-w-sm space-y-5 py-16 text-center sm:py-24">
      <NotFoundIcon className="mx-auto size-10 text-slate-400" aria-hidden="true" />
      <h1 className="text-xl font-semibold">{t.common.notFound}</h1>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
      >
        <BackIcon className="size-4 rtl:rotate-180" />
        {t.common.backHome}
      </Link>
    </div>
  )
}
