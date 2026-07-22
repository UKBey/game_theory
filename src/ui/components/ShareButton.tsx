import { useI18n } from '@/i18n'
import { useShare } from '@/lib/useShare'
import { CheckIcon, ShareIcon, WarningIcon } from './icons'
import { Button } from './primitives'

/**
 * Mevcut deneyi paylaşılabilir bir bağlantıya çevirir.
 *
 * Sonuç `aria-live` ile duyurulur: kopyalandı bilgisi yalnızca renk/ikon
 * değişimiyle verilseydi ekran okuyucu kullanan biri geri bildirim alamazdı.
 */
export function ShareButton({ buildState }: { buildState: () => unknown }) {
  const { t } = useI18n()
  const { share, status } = useShare(buildState)

  const Icon = status === 'copied' ? CheckIcon : status === 'failed' ? WarningIcon : ShareIcon
  const label =
    status === 'copied' ? t.share.copied : status === 'failed' ? t.share.failed : t.share.action

  return (
    <span className="flex items-center gap-2">
      <Button onClick={() => void share()} title={t.share.hint}>
        <Icon className="size-4" />
        {t.share.action}
      </Button>
      <span role="status" aria-live="polite" className="text-xs text-slate-500 dark:text-slate-400">
        {status === 'idle' ? '' : label}
      </span>
    </span>
  )
}
