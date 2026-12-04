// 小屋的房间：卧室一开始就有；厨房、浴室、阁楼星空房要花金币解锁（攒钱的大目标）
import type { CatalogItem, Child, InventoryItem, RoomId } from './types'

export interface RoomInfo {
  id: RoomId
  name: string
  icon: string
  /** 解锁要多少金币（卧室是 0） */
  price: number
  /** 这间房默认的墙纸和地板 */
  wall: string
  floor: string
  /** 解锁时的一句话 */
  hello: string
}

export const ROOMS: RoomInfo[] = [
  { id: 'bedroom', name: '卧室', icon: '🛏️', price: 0, wall: 'wall-default', floor: 'floor-wood', hello: '' },
  { id: 'kitchen', name: '厨房', icon: '🍳', price: 300, wall: 'wall-kitchen', floor: 'floor-checker', hello: '厨房开张啦！去商店挑烤箱和小蛋糕吧' },
  { id: 'bath', name: '浴室', icon: '🛁', price: 300, wall: 'wall-bath', floor: 'floor-bath', hello: '浴室装好啦！浴缸能吹泡泡哦' },
  { id: 'attic', name: '阁楼星空房', icon: '🔭', price: 500, wall: 'wall-attic', floor: 'floor-wood', hello: '爬上阁楼啦！晚上用望远镜看星星吧' },
]

export const roomInfo = (id: RoomId): RoomInfo => ROOMS.find((r) => r.id === id) ?? ROOMS[0]

/** 解锁房间的商品 id */
export const roomItemId = (id: RoomId) => `room-${id}`

/** 商店里卖的房间（卧室不卖） */
export const ROOM_ITEMS: CatalogItem[] = ROOMS.filter((r) => r.price > 0).map((r) => ({
  id: roomItemId(r.id),
  kind: 'room',
  name: r.name,
  icon: r.icon,
  price: r.price,
  size: [1, 1],
  room: r.id,
  note: '解锁一个新房间，进小屋点上面的房间名就能去',
}))

/** 已经有的房间：卧室 + 买过的 */
export function ownsRoom(inventory: Pick<InventoryItem, 'catalogId' | 'count'>[], id: RoomId): boolean {
  return id === 'bedroom' || inventory.some((i) => i.catalogId === roomItemId(id) && i.count > 0)
}

/** 某个房间现在用的墙纸和地板 */
export function roomStyle(child: Pick<Child, 'wallStyle' | 'floorStyle' | 'roomStyles'>, id: RoomId): { wall: string; floor: string } {
  const info = roomInfo(id)
  if (id === 'bedroom') return { wall: child.wallStyle ?? info.wall, floor: child.floorStyle ?? info.floor }
  const s = child.roomStyles?.[id]
  return { wall: s?.wall ?? info.wall, floor: s?.floor ?? info.floor }
}

/** 摆放物品 / 盆栽在哪个房间 */
export const roomOf = (p: { room?: RoomId }): RoomId => p.room ?? 'bedroom'
