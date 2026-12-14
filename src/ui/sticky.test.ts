import { describe, expect, it } from 'vitest'
import { readProgress, writeProgress } from './sticky'

describe('卡片进度按天保存', () => {
  it('存了能读回来；8 天以后算过期', () => {
    const now = Date.parse('2026-12-13T19:00:00')
    writeProgress('recite:2026-12-13', { 升国旗: 2 }, now)
    expect(readProgress<Record<string, number>>('recite:2026-12-13', now + 3600_000)).toEqual({ 升国旗: 2 })
    expect(readProgress('recite:2026-12-13', now + 9 * 86400_000)).toBeUndefined()
    expect(readProgress('没存过的')).toBeUndefined()
  })
})

describe('存不下的时候', () => {
  it('localStorage 写不进去（空间满）：关掉再打开读到的是刚才的值，不是旧值', () => {
    const store = new Map<string, string>()
    const fake = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { if (store.has(k)) throw new Error('QuotaExceededError'); store.set(k, v) },
      removeItem: (k: string) => store.delete(k),
      key: () => null,
      length: 0,
    }
    const g = globalThis as { localStorage?: unknown }
    const before = g.localStorage
    g.localStorage = fake
    try {
      const now = Date.parse('2026-12-14T19:00:00')
      writeProgress('note:writing:2026-12-14', ['第一步'], now)
      writeProgress('note:writing:2026-12-14', ['第一步', '第二步'], now)
      expect(readProgress('note:writing:2026-12-14', now)).toEqual(['第一步', '第二步'])
    } finally {
      g.localStorage = before
    }
  })
})
