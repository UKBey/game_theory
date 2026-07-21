/**
 * Paylaşılan stil parçaları.
 *
 * Bileşenlerden ayrı bir dosyada duruyorlar: bir modül hem bileşen hem sabit
 * export ederse React Fast Refresh çalışmaz (düzenleme yaptıkça sayfa tamamen
 * yeniden yüklenir).
 */

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export const inputClass =
  'rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm transition-colors focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-slate-500'

export const selectClass = cx(inputClass, 'cursor-pointer')
