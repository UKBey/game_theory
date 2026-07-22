import { describe, expect, it } from 'vitest'
import { en } from './en'
import { tr } from './tr'
import {
  dictionaries,
  format,
  languageCodes,
  languageNames,
  languageOrder,
  resolveKey,
} from './dictionaries'
import { classicGames } from '@/engine/games/classic'

/** Sözlükteki tüm yaprak anahtarları `a.b.c` biçiminde toplar. */
function leafKeys(node: unknown, prefix = ''): string[] {
  if (typeof node === 'string') return [prefix]
  if (node && typeof node === 'object') {
    return Object.entries(node).flatMap(([key, value]) =>
      leafKeys(value, prefix ? `${prefix}.${key}` : key),
    )
  }
  return []
}

describe('sözlükler', () => {
  const reference = leafKeys(en).sort()

  it.each(languageOrder)('%s sözlüğü referansla aynı anahtar kümesine sahip', (code) => {
    expect(leafKeys(dictionaries[code]).sort()).toEqual(reference)
  })

  it.each(languageOrder)('%s sözlüğünde boş çeviri yok', (code) => {
    const dict = dictionaries[code]
    const empty = leafKeys(dict).filter((key) => resolveKey(dict, key).trim() === '')
    expect(empty).toEqual([])
  })

  it.each(languageOrder)('%s sözlüğünde yer tutucular korunmuş', (code) => {
    // `{move}` gibi yer tutucular çeviride kaybolursa arayüzde boşluk kalır.
    const dict = dictionaries[code]
    const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

    for (const key of reference) {
      expect(placeholders(resolveKey(dict, key)), `${code}: ${key}`).toEqual(
        placeholders(resolveKey(en, key)),
      )
    }
  })

  it('her dilin adı ve kodu tanımlı', () => {
    for (const code of languageOrder) {
      expect(languageNames[code]).toBeTruthy()
      expect(languageCodes[code]).toHaveLength(2)
    }
  })

  it('sıralama tüm dilleri tam olarak bir kez içerir', () => {
    expect([...languageOrder].sort()).toEqual(Object.keys(dictionaries).sort())
  })
})

describe('resolveKey', () => {
  it('iç içe anahtarı çözer', () => {
    expect(resolveKey(tr, 'moves.cooperate')).toBe('İşbirliği')
    expect(resolveKey(en, 'moves.cooperate')).toBe('Cooperate')
  })

  it('bilinmeyen anahtarda anahtarın kendisini döndürür', () => {
    expect(resolveKey(en, 'yok.boyle.bir.sey')).toBe('yok.boyle.bir.sey')
  })
})

describe('engine ↔ i18n bağlantısı', () => {
  it.each(languageOrder)(
    '%s dilinde her klasik oyunun adı ve hamle etiketleri karşılığı var',
    (code) => {
      const dict = dictionaries[code]
      for (const game of classicGames) {
        for (const key of [game.nameKey, ...game.rowMoves, ...game.colMoves]) {
          // Çözülemeyen anahtar, anahtarın kendisini döndürür.
          expect(resolveKey(dict, key), `${code}: eksik ${key}`).not.toBe(key)
        }
      }
    },
  )
})

describe('format', () => {
  it('yer tutucuları doldurur', () => {
    expect(format(en.evolution.ess.pure, { strategy: 'Hawk' })).toBe(
      'Hawk is evolutionarily stable',
    )
  })

  it('karşılığı olmayan yer tutucuyu olduğu gibi bırakır', () => {
    expect(format('a {x} b', {})).toBe('a {x} b')
  })
})
