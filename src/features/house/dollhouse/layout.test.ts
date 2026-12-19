import { describe, expect, it } from 'vitest'
import type { PlacedItem, PlantInstance } from '../../../data/types'
import { catSpot, isWinter, roomToys, wallSlot, ROOM_D, ROOM_W } from './layout'
import { MODELED } from './models'
import { INDOOR } from '../../../data/indoor'

const item = (id: string, catalogId: string, x: number, y: number, extra: Partial<PlacedItem> = {}): PlacedItem => ({
  id, childId: 'c', scene: 'indoor', layer: 'ground', catalogId, x, y, flipped: false, ...extra,
})

describe('木作小屋：和 2D 小屋同一套格子', () => {
  it('地上的家具站在它占的格子正中间；2 × 1 的床在两格中间', () => {
    const [bed, chair] = roomToys([item('a', 'in-bed', 0, 3), item('b', 'in-chair', 5, 1)], [], 'bedroom')
    expect(bed).toMatchObject({ x: 1, z: 3.5, w: 2, d: 1, wall: false })
    expect(chair).toMatchObject({ x: 5.5, z: 1.5, wall: false })
  })

  it('挂件贴在后墙第几个位置上；翻转的记下来', () => {
    const [clock] = roomToys([item('w', 'in-clock', 3, 0, { layer: 'wall', flipped: true })], [], 'bedroom')
    expect(clock).toMatchObject({ ...wallSlot(3), wall: true, mirror: true })
  })

  it('只摆这间房的东西：别的房间、室外的都不出现；没写房间的算卧室', () => {
    const placed = [item('a', 'in-bed', 0, 0), item('k', 'in-fridge', 1, 1, { room: 'kitchen' }), item('o', 'out-bench', 0, 0, { scene: 'outdoor' })]
    expect(roomToys(placed, [], 'bedroom').map((t) => t.id)).toEqual(['a'])
    expect(roomToys(placed, [], 'kitchen').map((t) => t.id)).toEqual(['k'])
  })

  it('室内盆栽也摆出来，带着长到第几阶段', () => {
    const pot = { id: 'p', childId: 'c', catalogId: 'seed-cactus', scene: 'indoor', x: 2, y: 4, stage: 2 } as PlantInstance
    expect(roomToys([], [pot], 'bedroom')[0]).toMatchObject({ kind: 'plant', x: 2.5, z: 4.5, stage: 2 })
  })

  it('小猫：有地毯趴地毯上，没有就去沙发、床尾，都没有就在地板右前方', () => {
    const toys = roomToys([item('r', 'in-rug', 3, 2), item('s', 'in-sofa', 6, 0)], [], 'bedroom')
    expect(catSpot(toys).x).toBeCloseTo(4.15)
    expect(catSpot(toys.filter((t) => t.id !== 'r')).y).toBe(0.5)
    const empty = catSpot([])
    expect(empty.x).toBeLessThan(ROOM_W)
    expect(empty.z).toBeLessThan(ROOM_D)
  })

  it('冬天是 12、1、2 月', () => {
    expect([0, 1, 2, 5, 11].map((m) => isWinter(new Date(2026, m, 15)))).toEqual([true, true, false, false, true])
  })

  it('做了木作模型的家具都是真的家具（名字没写错）', () => {
    const ids = new Set(INDOOR.map((i) => i.id))
    for (const id of MODELED) expect(ids.has(id), id).toBe(true)
  })
})
