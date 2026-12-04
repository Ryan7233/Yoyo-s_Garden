import { describe, expect, it } from 'vitest'
import { ROOMS, ROOM_ITEMS, ownsRoom, roomStyle } from './rooms'
import { INDOOR, STYLES, STYLE_CSS } from './indoor'
import { getCatalogItem } from './catalog'
import { buildSceneState } from '../engine/placement'
import type { PlacedItem } from './types'

describe('房间', () => {
  it('卧室免费；厨房、浴室 300，阁楼 500；商店卖的是三间', () => {
    expect(ROOMS.map((r) => [r.id, r.price])).toEqual([['bedroom', 0], ['kitchen', 300], ['bath', 300], ['attic', 500]])
    expect(ROOM_ITEMS.map((i) => i.id)).toEqual(['room-kitchen', 'room-bath', 'room-attic'])
    expect(getCatalogItem('room-attic')?.kind).toBe('room')
  })
  it('有没有这个房间看背包；没换过的房间用自己的默认墙地', () => {
    expect(ownsRoom([], 'bedroom')).toBe(true)
    expect(ownsRoom([], 'kitchen')).toBe(false)
    expect(ownsRoom([{ catalogId: 'room-kitchen', count: 1 }], 'kitchen')).toBe(true)
    expect(roomStyle({}, 'bath')).toEqual({ wall: 'wall-bath', floor: 'floor-bath' })
    expect(roomStyle({ wallStyle: 'wall-pink' }, 'bedroom')).toEqual({ wall: 'wall-pink', floor: 'floor-wood' })
    expect(roomStyle({ roomStyles: { attic: { floor: 'floor-night' } } }, 'attic')).toEqual({ wall: 'wall-attic', floor: 'floor-night' })
  })
  it('每件墙地都有画法；每个新房间都有成套家具，最贵的要攒一阵', () => {
    for (const s of STYLES) expect(STYLE_CSS[s.id], s.id).toBeTruthy()
    for (const r of ['kitchen', 'bath', 'attic'] as const) {
      const set = INDOOR.filter((i) => i.room === r)
      expect(set.length, r).toBeGreaterThanOrEqual(5)
      expect(Math.max(...set.map((i) => i.price)), r).toBeGreaterThanOrEqual(250)
    }
  })
  it('占格只看同一个房间', () => {
    const p = (id: string, room?: PlacedItem['room']): PlacedItem => ({ id, childId: 'c', scene: 'indoor', room, layer: 'ground', catalogId: 'in-teddy', x: 0, y: 0, flipped: false })
    const all = [p('a'), p('b', 'kitchen'), p('c', 'bedroom')]
    expect(buildSceneState('indoor', [], all, []).placed.map((x) => x.id)).toEqual(['a', 'c'])
    expect(buildSceneState('indoor', [], all, [], 'kitchen').placed.map((x) => x.id)).toEqual(['b'])
  })
})
