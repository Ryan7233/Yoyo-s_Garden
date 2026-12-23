import { describe, expect, it } from 'vitest'
import { ROOM, clearRoute, onSomething, settleCritters } from './critters'

const size = { w: 16, h: 8 }
const gap = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z)

describe('3D 花园的小动物不叠在一起', () => {
  it('没有落脚点的刺猬和瓢虫不再挤在同一个默认位置', () => {
    const s = settleCritters(
      [
        { id: 'hedgehog', x: 9.44, z: 6.67, loose: true },
        { id: 'ladybug', x: 9.44, z: 6.67, loose: true },
      ],
      [],
      size,
    )
    expect(gap(s.get('hedgehog')!, s.get('ladybug')!)).toBeGreaterThanOrEqual(ROOM)
  })
  it('够宽敞的就留在原地', () => {
    const s = settleCritters([{ id: 'rabbit', x: 3, z: 4 }, { id: 'frog', x: 8, z: 2 }], [], size)
    expect(s.get('rabbit')).toEqual({ x: 3, z: 4 })
    expect(s.get('frog')).toEqual({ x: 8, z: 2 })
  })
  it('挤着的小动物挪开后不站到花、篮子这些东西上', () => {
    const things = [
      { x: 8, y: 6, w: 1, h: 1 },
      { x: 9, y: 6, w: 1, h: 1 },
      { x: 10, y: 6, w: 1, h: 1 },
      { x: 9, y: 5, w: 1, h: 1 },
    ]
    const s = settleCritters(
      [
        { id: 'a', x: 9.44, z: 6.67, loose: true },
        { id: 'b', x: 9.44, z: 6.67, loose: true },
        { id: 'c', x: 9.44, z: 6.67, loose: true },
      ],
      things,
      size,
    )
    const spots = [...s.values()]
    for (const p of spots) expect(onSomething(p.x, p.z, things)).toBe(false)
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) expect(gap(spots[i], spots[j])).toBeGreaterThanOrEqual(ROOM)
  })
  it('八只挤在一处也都能各找到地方，而且不出花园', () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ id: 'c' + i, x: 5, z: 4, loose: true }))
    const spots = [...settleCritters(many, [], size).values()]
    for (const p of spots) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(size.w)
      expect(p.z).toBeGreaterThan(0)
      expect(p.z).toBeLessThan(size.h)
    }
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) expect(gap(spots[i], spots[j])).toBeGreaterThanOrEqual(ROOM)
  })
  it('溜达路线不踩到别的小动物身上', () => {
    const route = [{ x: 3, z: 4 }, { x: 3.5, z: 4.1 }, { x: 3.2, z: 4.4 }]
    expect(clearRoute(route, [{ x: 3.5, z: 4.2 }])).toEqual([{ x: 3, z: 4 }])
    expect(clearRoute(route, [{ x: 8, z: 2 }])).toEqual(route)
  })
})

describe('团团歇脚的地方小动物让开', () => {
  it('团团停在那儿，没有落脚点的小动物就挪开', () => {
    const s = settleCritters([{ id: 'hedgehog', x: 3, z: 4, loose: true }], [], size, [{ x: 3.2, z: 4.1 }])
    expect(gap(s.get('hedgehog')!, { x: 3.2, z: 4.1 })).toBeGreaterThanOrEqual(ROOM)
  })
  it('池塘里的青蛙不给团团让位，也不给随便站的小动物让位', () => {
    const s = settleCritters(
      [
        { id: 'ladybug', x: 9, z: 2.5, loose: true },
        { id: 'frog', x: 9, z: 2.5 },
      ],
      [],
      size,
      [{ x: 9.3, z: 2.6 }],
    )
    expect(s.get('frog')).toEqual({ x: 9, z: 2.5 })
    expect(gap(s.get('ladybug')!, s.get('frog')!)).toBeGreaterThanOrEqual(ROOM)
  })
})
