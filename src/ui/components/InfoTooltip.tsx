import { useId, useState, type ReactNode } from 'react'
import { InfoIcon } from './icons'

interface InfoTooltipProps {
  /** Kısa kavram adı. */
  term: ReactNode
  /** Açılan kutuda gösterilen açıklama. */
  explanation: ReactNode
}

/**
 * Kavram açıklama balonu.
 *
 * Platform eğitim odaklı olduğu için "Nash dengesi" gibi terimler her geçtikleri
 * yerde açıklanabilir olmalı. Hem hover hem odak/tıklama ile açılır ki klavye ve
 * dokunmatik kullanıcılar da erişebilsin.
 */
export function InfoTooltip({ term, explanation }: InfoTooltipProps) {
  const [open, setOpen] = useState(false)
  const tooltipId = useId()

  return (
    <span
      className="relative inline-flex items-center gap-1"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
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
          className="absolute bottom-full left-0 z-20 mb-1.5 w-60 rounded-xl bg-slate-900 px-3 py-2 text-xs leading-relaxed font-normal text-pretty text-slate-100 shadow-lg dark:bg-slate-800 dark:ring-1 dark:ring-slate-700"
        >
          {explanation}
        </span>
      )}
    </span>
  )
}
