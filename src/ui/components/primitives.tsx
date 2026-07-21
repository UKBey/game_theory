import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './styles'

/**
 * Ortak arayüz parçaları.
 *
 * Önceden aynı Tailwind sınıf dizisi onlarca yerde kopyalanıyordu; bir düğmenin
 * dolgusu bir ekranda diğerinden farklı olabiliyordu. Buradaki birkaç parça
 * görünümü tek noktada tutar ve modül kodunu okunur hâle getirir.
 *
 * Yalnızca bileşen export eder — `cx`, `inputClass` gibi sabitler `styles.ts`'te
 * (aynı dosyada olsalardı Fast Refresh bozulurdu).
 */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-slate-900 text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white',
  secondary:
    'border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800',
  ghost: 'hover:bg-slate-200/70 dark:hover:bg-slate-800',
  danger: 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'gap-1.5 rounded-lg px-2.5 py-1.5 text-sm',
  md: 'gap-2 rounded-xl px-4 py-2.5 text-sm',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Renk sınıfını dışarıdan geçirmek için (ör. modül vurgu rengi). */
  tone?: string
}

export function Button({
  variant = 'secondary',
  size = 'sm',
  tone,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center font-medium transition-colors',
        'disabled:pointer-events-none disabled:opacity-40',
        SIZES[size],
        tone ?? VARIANTS[variant],
        className,
      )}
      {...props}
    />
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Görsel etiketi olmadığı için zorunlu. */
  label: string
  variant?: ButtonVariant
}

export function IconButton({ label, variant = 'ghost', className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        // Dokunmatik hedef en az 36px — mobilde ikon düğmeleri ıskalanmasın.
        'inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
        'disabled:pointer-events-none disabled:opacity-30',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  )
}

export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode
  className?: string
  padded?: boolean
}) {
  return (
    <div
      className={cx(
        'rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800',
        padded && 'p-4 sm:p-5',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function SectionTitle({
  icon,
  children,
  action,
}: {
  icon?: ReactNode
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        {icon}
        {children}
      </h2>
      {action && <span className="ms-auto">{action}</span>}
    </div>
  )
}

/** Etiket + ipucu sarmalayıcısı; form alanlarının hizası her yerde aynı olsun diye. */
export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cx('flex flex-col gap-1', className)}>
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-400 dark:text-slate-500">{hint}</span>}
    </label>
  )
}
