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
