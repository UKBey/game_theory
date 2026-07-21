import { useId, useState, type ReactNode } from 'react'

interface InfoTooltipProps {
  /** Kısa kavram adı — altı noktalı çizgiyle işaretlenir. */
  term: ReactNode
  /** Açılan kutuda gösterilen açıklama. */
  explanation: ReactNode
}

/**
 * Kavram açıklama balonu.
 *
 * Platform eğitim odaklı olduğu için "Nash dengesi" gibi terimler her geçtikleri
 * yerde tıklanıp açıklanabilir olmalı. Hem hover hem odak/tıklama ile açılır ki
 * klavye ve dokunmatik kullanıcılar da erişebilsin.
 */
export function InfoTooltip({ term, explanation }: InfoTooltipProps) {
  const [open, setOpen] = useState(false)
  const tooltipId = useId()

  return (
    <span
      className="relative inline-block"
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
        className="cursor-help border-b border-dotted border-violet-500 font-medium text-violet-700 dark:border-violet-400 dark:text-violet-300"
      >
        {term}
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-sm leading-snug font-normal text-slate-100 shadow-lg dark:bg-slate-800 dark:ring-1 dark:ring-slate-700"
        >
          {explanation}
        </span>
      )}
    </span>
  )
}
