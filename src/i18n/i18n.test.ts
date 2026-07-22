import { describe, expect, it } from 'vitest'
import { en } from './en'
import { tr } from './tr'
import { format, resolveKey } from './dictionaries'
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
  it('TR ve EN aynı anahtar kümesine sahip', () => {
    expect(leafKeys(tr).sort()).toEqual(leafKeys(en).sort())
  })

  it('hiçbir çeviri boş değil', () => {
    const empty = leafKeys(tr).filter((key) => resolveKey(tr, key).trim() === '')
    expect(empty).toEqual([])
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
  it('her klasik oyunun adı ve hamle etiketleri iki dilde de karşılığı var', () => {
    for (const game of classicGames) {
      for (const key of [game.nameKey, ...game.rowMoves, ...game.colMoves]) {
        expect(resolveKey(tr, key), `TR eksik: ${key}`).not.toBe(key)
        expect(resolveKey(en, key), `EN eksik: ${key}`).not.toBe(key)
      }
    }
  })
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
