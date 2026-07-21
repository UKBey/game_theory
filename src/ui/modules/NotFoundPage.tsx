import { Link } from 'react-router-dom'
import { useI18n } from '@/i18n'

export function NotFoundPage() {
  const { t } = useI18n()

  return (
    <div className="space-y-4 py-16 text-center">
      <p className="text-6xl" aria-hidden="true">
        🤷
      </p>
      <h1 className="text-2xl font-bold">{t.common.notFound}</h1>
      <Link
        to="/"
        className="inline-block rounded-lg bg-violet-600 px-4 py-2 font-medium text-white transition-colors hover:bg-violet-700"
      >
        {t.common.backHome}
      </Link>
    </div>
  )
}
