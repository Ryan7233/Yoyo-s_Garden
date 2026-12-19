import { describe, expect, it } from 'vitest'
import { APART, flowerRounds, type Bloom } from './flights'

const flowers = (n: number): Bloom[] => Array.from({ length: n }, (_, i) => ({ x: 2.5 + (i % 3), z: 3.5 + Math.floor(i / 3), top: 1 }))
const minGap = (a: { x: number; z: number }[], b: { x: number; z: number }[]) =>
  Math.min(...a.flatMap((p) => b.map((q) => Math.hypot(p.x - q.x, p.z - q.z))))

describe('蜜蜂和蝴蝶不叠在一起', () => {
  it.each([1, 2, 3, 4, 6, 9])('%i 朵花：两只停的地方都隔得开', (n) => {
    const r = flowerRounds(flowers(n), { x: 5.5, z: 3.7 }, { x: 5.5, z: 3.7 }, { x: 2.8, z: 3.6 })
    expect(r.bee.length).toBeGreaterThan(0)
    expect(r.butterfly.length).toBeGreaterThan(0)
    expect(minGap(r.bee, r.butterfly)).toBeGreaterThanOrEqual(APART)
  })
  it('花够多时，蝴蝶去蜜蜂不去的花', () => {
    const r = flowerRounds(flowers(9), { x: 5.5, z: 3.7 }, { x: 5.5, z: 3.7 }, { x: 2.8, z: 3.6 })
    const beeSpots = new Set(r.bee.slice(1).map((s) => `${Math.round(s.x)},${Math.round(s.z)}`))
    expect(r.butterfly.every((s) => !beeSpots.has(`${Math.round(s.x)},${Math.round(s.z)}`))).toBe(true)
  })
  it('没有蜂箱时蜜蜂就在花之间飞', () => {
    const r = flowerRounds(flowers(3), null, { x: 3, z: 4 }, { x: 3, z: 4 })
    expect(r.bee).toHaveLength(3)
  })
})
