import { describe, expect, it } from 'vitest'
import { buildShareUrl, decodeState, encodeState, STATE_PARAM } from './urlState'

describe('encodeState / decodeState', () => {
  it('nesneyi kodlayıp geri çözer', () => {
    const state = { rounds: 200, noise: 0.05, strategies: ['tit-for-tat', 'grudger'] }
    expect(decodeState(encodeState(state))).toEqual(state)
  })

  it('Türkçe karakterleri bozmaz', () => {
    const state = { label: 'İşbirliği ölçümü — ğüşiöç' }
    expect(decodeState(encodeState(state))).toEqual(state)
  })

  it('URL güvenli karakterler üretir', () => {
    const encoded = encodeState({ data: 'a'.repeat(200) })
    expect(encoded).not.toMatch(/[+/=]/)
  })

  it('bozuk girdide çökmez, null döner', () => {
    expect(decodeState('bu-gecerli-degil!!')).toBeNull()
    expect(decodeState(null)).toBeNull()
  })
})

describe('buildShareUrl', () => {
  it('durumu sorgu parametresi olarak ekler', () => {
    const url = buildShareUrl('/ipd', { rounds: 10 }, 'https://example.com')
    const parsed = new URL(url)
    expect(parsed.pathname).toBe('/ipd')
    expect(decodeState(parsed.searchParams.get(STATE_PARAM))).toEqual({ rounds: 10 })
  })
})
