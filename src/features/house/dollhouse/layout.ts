import { getCatalogItem } from '../../../data/catalog'
import { roomOf } from '../../../data/rooms'
import type { PlacedItem, PlantInstance, RoomId } from '../../../data/types'
import { BALANCE } from '../../../data/balance'

/**
 * 木作娃娃屋的尺寸：一格就是 1。地板 8 × 5 格（和 2D 小屋同一套格子），
 * 后墙在 z = 0，前面是剖开的（z = ROOM_D），左墙有窗，右墙有门。
 */
export const ROOM_W = BALANCE.indoorWidth
export const ROOM_D = BALANCE.indoorHeight
export const WALL_H = 3.3
/** 墙上挂件的中心高度；一排 wallSlots 个位置 */
export const WALL_Y = 2.25
export const WALL_SLOTS = BALANCE.wallSlots
/** 左墙上的窗洞（z 从前往后、y 从下往上） */
export const WINDOW = { z0: 1.4, z1: 3.4, y0: 0.95, y1: 2.55 }
/** 右墙上的门 */
export const DOOR = { z0: 1.8, z1: 3.1, y1: 2.35 }

export interface RoomToy {
  key: string
  catalogId: string
  /** 摆放物品 / 盆栽 */
  kind: 'placed' | 'plant'
  /** 摆放物品或盆栽的 id，点了交给 2D 小屋同样的处理 */
  id: string
  /** 中心点 */
  x: number
  y: number
  z: number
  /** 占几格（宽、深） */
  w: number
  d: number
  wall: boolean
  mirror: boolean
  /** 花瓶里插的花 */
  content?: string
  stage?: number
}

/** 墙上第 i 个挂件位置的中心 */
export const wallSlot = (i: number) => ({ x: i + 0.5, y: WALL_Y, z: 0.06 })

/** 这间房里要摆出来的东西：地上的家具和盆栽站在格子中间，挂件贴在后墙上 */
export function roomToys(placed: PlacedItem[], plants: PlantInstance[], room: RoomId): RoomToy[] {
  const out: RoomToy[] = []
  for (const p of placed) {
    if (p.scene !== 'indoor' || roomOf(p) !== room) continue
    const [w, d] = getCatalogItem(p.catalogId)?.size ?? [1, 1]
    if (p.layer === 'wall') {
      const s = wallSlot(p.x)
      out.push({ key: p.id, catalogId: p.catalogId, kind: 'placed', id: p.id, ...s, w: 1, d: 1, wall: true, mirror: p.flipped, content: p.content })
    } else
      out.push({ key: p.id, catalogId: p.catalogId, kind: 'placed', id: p.id, x: p.x + w / 2, y: 0, z: p.y + d / 2, w, d, wall: false, mirror: p.flipped, content: p.content })
  }
  for (const p of plants) {
    if (p.scene !== 'indoor' || roomOf(p) !== room) continue
    out.push({ key: p.id, catalogId: p.catalogId, kind: 'plant', id: p.id, x: p.x + 0.5, y: 0, z: p.y + 0.5, w: 1, d: 1, wall: false, mirror: false, stage: p.stage })
  }
  return out
}

/** 小猫来了趴在哪：地毯正中 → 沙发上 → 床尾 → 地板右前方 */
export function catSpot(toys: RoomToy[]): { x: number; y: number; z: number } {
  const rug = toys.find((t) => t.catalogId === 'in-rug')
  if (rug) return { x: rug.x + 0.15, y: 0.03, z: rug.z + 0.1 }
  const sofa = toys.find((t) => t.catalogId === 'in-sofa')
  if (sofa) return { x: sofa.x + 0.35, y: 0.5, z: sofa.z + 0.05 }
  const bed = toys.find((t) => t.catalogId === 'in-bed')
  if (bed) return { x: bed.x + 0.6, y: 0.55, z: bed.z + 0.05 }
  return { x: ROOM_W - 1.5, y: 0, z: ROOM_D - 1.2 }
}

/** 冬天（12–2 月）窗外下雪 */
export const isWinter = (date: Date) => [11, 0, 1].includes(date.getMonth())
