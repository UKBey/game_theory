import { describe, expect, it } from 'vitest'
import { createRng, hashSeed } from './rng'

describe('createRng', () => {
  it('aynı tohum aynı diziyi üretir (tekrar üretilebilirlik)', () => {
    const a = createRng(42)
    const b = createRng(42)
    const seqA = Array.from({ length: 10 }, a)
    const seqB = Array.from({ length: 10 }, b)
    expect(seqA).toEqual(seqB)
  })

  it('farklı tohumlar farklı dizi üretir', () => {
    const a = Array.from({ length: 10 }, createRng(1))
    const b = Array.from({ length: 10 }, createRng(2))
    expect(a).not.toEqual(b)
  })

  it('üretilen değerler [0, 1) aralığındadır', () => {
    const rng = createRng(7)
    for (let i = 0; i < 1000; i++) {
      const value = rng()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})

describe('hashSeed', () => {
  it('aynı metin aynı tohumu verir', () => {
    expect(hashSeed('deney-1')).toBe(hashSeed('deney-1'))
  })

  it('farklı metinler farklı tohum verir', () => {
    expect(hashSeed('deney-1')).not.toBe(hashSeed('deney-2'))
  })
})
