import { useId, useState, type ReactNode } from 'react'
import { InfoIcon } from './icons'
import { cx } from './styles'

interface InfoTooltipProps {
  /** Kısa kavram adı. Görsel olarak gizlemek için `sr-only` bir düğüm geçilebilir. */
  term: ReactNode
  /** Açılan kutuda gösterilen açıklama. */
  explanation: ReactNode
  /**
   * Balonun tetikleyiciye göre hizası.
   *
   * Sağ kenara yakın tetikleyicilerde `start` hizası balonu ekran dışına
   * taşırır; böyle yerlerde `end` kullanılır.
   */
  align?: 'start' | 'end'
}

/**
 * Kavram açıklama balonu.
 *
 * Platform eğitim odaklı olduğu için "Nash dengesi" gibi terimler her geçtikleri
 * yerde açıklanabilir olmalı.
 *
 * Görünürlük iki ayrı duruma dayanıyor ve bu bilinçli: tek bir bayrak
 * kullanıldığında etkileşimler birbirini eziyordu — fare tıklamasında önce
 * hover açıyor, hemen ardından tıklama kapatıyordu; dokunmatik cihazda ise balon
 * hiç görünmüyordu. Ayrı tutunca her giriş yöntemi kendi durumunu yönetiyor:
 *
 * - `hovered`: fareyle geçici gösterim.
 * - `pinned`: tıklama/Enter ile sabitleme — dokunmatik ve klavye bunu kullanır.
 */
export function InfoTooltip({ term, explanation, align = 'start' }: InfoTooltipProps) {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const tooltipId = useId()

  const open = hovered || pinned

  return (
    <span
      className="relative inline-flex items-center gap-1"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => setPinned((value) => !value)}
        onBlur={() => setPinned(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setPinned(false)
        }}
        className="inline-flex cursor-help items-center gap-1 text-start"
      >
        {term}
        <InfoIcon className="size-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cx(
            'absolute bottom-full z-20 mb-1.5 w-60 rounded-xl bg-slate-900 px-3 py-2 text-xs leading-relaxed font-normal text-pretty text-slate-100 shadow-lg dark:bg-slate-800 dark:ring-1 dark:ring-slate-700',
            align === 'end' ? 'end-0' : 'start-0',
          )}
        >
          {explanation}
        </span>
      )}
    </span>
  )
}
