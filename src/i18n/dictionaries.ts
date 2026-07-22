import { de } from './de'
import { en, type Dictionary } from './en'
import { ru } from './ru'
import { tr } from './tr'

/**
 * Saf sözlük katmanı; React'a bağımlı değildir.
 *
 * `settingsStore` buradan `Language` tipini alır; provider'ın kendisi store'a
 * bağımlı olduğu için tip tanımı orada dursaydı döngüsel import olurdu.
 */

export type Language = 'tr' | 'en' | 'de' | 'ru'

export const dictionaries: Record<Language, Dictionary> = { tr, en, de, ru }

/** Dil seçicide görünen adlar; her dil kendi adıyla yazılır. */
export const languageNames: Record<Language, string> = {
  tr: 'Türkçe',
  en: 'English',
  de: 'Deutsch',
  ru: 'Русский',
}

/** Dar alanlarda kullanılan iki harfli kısaltmalar. */
export const languageCodes: Record<Language, string> = {
  tr: 'TR',
  en: 'EN',
  de: 'DE',
  ru: 'RU',
}

/** Seçici listelerinin sırası; kaynak dil olan İngilizce başta. */
export const languageOrder: readonly Language[] = ['en', 'tr', 'de', 'ru']

export const fallbackDictionary = en

/**
 * Nokta ile ayrılmış bir anahtarı sözlükte çözer: `'moves.cooperate'` → `'İşbirliği'`.
 *
 * Engine çeviriden habersizdir ve etiketleri çeviri anahtarı olarak taşır
 * (bkz. `engine/games/classic.ts`); UI bunları burada metne dönüştürür.
 * Anahtar bulunamazsa sessizce kaybolmasın diye anahtarın kendisi döner.
 */
export function resolveKey(dict: Dictionary, key: string): string {
  const value = key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dict)
  return typeof value === 'string' ? value : key
}

/** `{phase}` gibi yer tutucuları doldurur. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match,
  )
}
