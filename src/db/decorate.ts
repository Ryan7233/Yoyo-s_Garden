// 装扮：摆放、移动、翻转、收回、墙纸地板、花瓶、卖家具（SPEC 5.4–5.5）
import { db, uid } from './schema'
import type { CatalogItem, PlacedItem, RoomId } from '../data/types'
import { ownsRoom, roomOf } from '../data/rooms'
import { gardenRows } from '../engine/plots'
import { getCatalogItem } from '../data/catalog'
import { harvestInfo } from '../data/plants'
import { BALANCE } from '../data/balance'
import { toTaskDay } from '../engine/taskDay'
import { buildSceneState, canPlace, footprintOf, slotFor, type Layer, type Scene, type SceneState } from '../engine/placement'
import { addInventory, takeInventory } from './inventory'

/** 读取某个场景（室内是某个房间）当前的占格情况 */
export async function sceneState(childId: string, scene: Scene, room: RoomId = 'bedroom'): Promise<SceneState> {
  const [plots, placed, plants, child] = await Promise.all([
    db.plots.where('childId').equals(childId).toArray(),
    db.placed.where('childId').equals(childId).toArray(),
    db.plants.where('childId').equals(childId).toArray(),
    db.children.get(childId),
  ])
  return buildSceneState(scene, plots, placed, plants, room, gardenRows(child))
}

const TABLES = () => [db.children, db.placed, db.plants, db.plots, db.inventory]

/** 把花园往前扩大几排（免费）；已经最大就返回 false。摆好的东西坐标都不变 */
export async function growGarden(childId: string): Promise<boolean> {
  return db.transaction('rw', db.children, async () => {
    const now = gardenRows(await db.children.get(childId))
    if (now >= BALANCE.gardenMaxRows) return false
    await db.children.update(childId, { gardenRows: Math.min(BALANCE.gardenMaxRows, now + BALANCE.gardenGrowRows) })
    return true
  })
}

/** 从背包摆放到格子上；室内盆栽种在地板上。room：室内摆在哪个房间（要已经解锁） */
export async function placeFromInventory(childId: string, catalogId: string, x: number, y: number, now = new Date(), room: RoomId = 'bedroom'): Promise<boolean> {
  const item = getCatalogItem(catalogId)
  const slot = item && slotFor(item)
  if (!item || !slot) return false
  const inRoom = slot.scene === 'indoor' && room !== 'bedroom' ? { room } : {}
  return db.transaction('rw', TABLES(), async () => {
    if (slot.scene === 'indoor' && !ownsRoom(await db.inventory.where('childId').equals(childId).toArray(), room)) return false
    const s = await sceneState(childId, slot.scene, room)
    if (!canPlace(footprintOf(item, x, y), slot.scene, slot.layer, s)) return false
    if (!(await takeInventory(childId, catalogId))) return false
    if (item.plant) {
      await db.plants.add({ id: uid(), childId, scene: 'indoor', ...inRoom, x, y, catalogId, plantedAt: now.toISOString(), waterCount: 0, stage: 0 })
    } else {
      await db.placed.add({ id: uid(), childId, scene: slot.scene, ...inRoom, layer: slot.layer, catalogId, x, y, flipped: false })
    }
    return true
  })
}

/** 移动已摆放的物品或室内盆栽 */
export async function moveTo(childId: string, id: string, x: number, y: number): Promise<boolean> {
  return db.transaction('rw', TABLES(), async () => {
    const placed = await db.placed.get(id)
    const plant = placed ? undefined : await db.plants.get(id)
    const catalogId = placed?.catalogId ?? plant?.catalogId
    const item = catalogId ? getCatalogItem(catalogId) : undefined
    if (!item) return false
    const scene: Scene = placed?.scene ?? 'indoor'
    const layer: Layer = placed?.layer ?? 'ground'
    if (plant && plant.scene !== 'indoor') return false
    // 只在自己的房间里挪
    const s = await sceneState(childId, scene, roomOf(placed ?? plant ?? {}))
    if (!canPlace(footprintOf(item, x, y), scene, layer, s, id)) return false
    if (placed) {
      await db.placed.update(id, { x, y })
      // 池塘里的植物跟着池塘走
      await db.plants.where('childId').equals(childId).filter((p) => p.pondId === id).modify({ x, y })
    } else await db.plants.update(id, { x, y })
    return true
  })
}

/**
 * 家具改了摆法（比如平底锅从墙上改到地上）以后，已经摆错层的收回背包，让她重新摆。
 * 每次读数据前跑一遍，没有摆错的就什么都不做。返回收回了几件
 */
export async function storeMisplaced(childId: string): Promise<number> {
  return db.transaction('rw', [db.placed, db.inventory], async () => {
    const wrong = (await db.placed.where('childId').equals(childId).toArray()).filter((p) => {
      const item = getCatalogItem(p.catalogId)
      const slot = item && slotFor(item)
      return !!slot && (slot.scene !== p.scene || slot.layer !== p.layer)
    })
    for (const p of wrong) {
      await db.placed.delete(p.id)
      await addInventory(childId, p.catalogId, 1)
      if (p.content && harvestInfo(p.content)) await addInventory(childId, p.content, 1)
    }
    return wrong.length
  })
}

export async function flip(id: string) {
  const p = await db.placed.get(id)
  if (p) await db.placed.update(id, { flipped: !p.flipped })
}

export type StoreBackResult = { ok: true } | { ok: false; reason: 'pondPlanted' | 'missing' }

/** 收回背包；花瓶里的花也一起收回。池塘里种着植物时不能收回 */
export async function storeBack(id: string): Promise<StoreBackResult> {
  return db.transaction('rw', [db.placed, db.plants, db.inventory], async () => {
    const p = await db.placed.get(id)
    if (!p) return { ok: false, reason: 'missing' } as const
    if (await db.plants.where('childId').equals(p.childId).filter((pl) => pl.pondId === id).count()) {
      return { ok: false, reason: 'pondPlanted' } as const
    }
    await db.placed.delete(id)
    await addInventory(p.childId, p.catalogId, 1)
    // 花瓶里的花回背包；画框里的画留在“我的画”里，不用收
    if (p.content && harvestInfo(p.content)) await addInventory(p.childId, p.content, 1)
    return { ok: true } as const
  })
}

/** 存一张她拍下来的画，返回它的 id */
export async function addDrawing(childId: string, picture: { image: string; w: number; h: number }, now = new Date()): Promise<string> {
  const id = uid()
  await db.drawings.add({ id, childId, ...picture, createdAt: now.toISOString() })
  return id
}

/** 把一张画挂进“我的画框”（原来挂的那张还在“我的画”里，随时能换回来） */
export async function hangDrawing(frameId: string, drawingId: string): Promise<boolean> {
  return db.transaction('rw', [db.placed, db.drawings], async () => {
    const frame = await db.placed.get(frameId)
    const drawing = await db.drawings.get(drawingId)
    if (!frame || frame.catalogId !== 'in-my-art' || !drawing || drawing.childId !== frame.childId) return false
    await db.placed.update(frameId, { content: drawingId } satisfies Partial<PlacedItem>)
    return true
  })
}

/** 把鲜花插进花瓶；原来的花放回背包 */
export async function putInVase(vaseId: string, harvestId: string): Promise<boolean> {
  const info = harvestInfo(harvestId)
  if (info?.kind !== 'flower') return false
  return db.transaction('rw', [db.placed, db.inventory], async () => {
    const vase = await db.placed.get(vaseId)
    if (!vase || vase.catalogId !== 'in-vase') return false
    if (!(await takeInventory(vase.childId, harvestId))) return false
    if (vase.content) await addInventory(vase.childId, vase.content, 1)
    await db.placed.update(vaseId, { content: harvestId } satisfies Partial<PlacedItem>)
    return true
  })
}

/** 换某个房间的墙纸或地板（买过的或初始的才能用） */
export async function applyStyle(childId: string, styleId: string, room: RoomId = 'bedroom'): Promise<boolean> {
  const item = getCatalogItem(styleId)
  if (!item || (item.kind !== 'wallStyle' && item.kind !== 'floorStyle')) return false
  if (!item.starter) {
    const owned = await db.inventory.where({ childId, catalogId: styleId }).first()
    if (!owned) return false
  }
  const wall = item.kind === 'wallStyle'
  if (room === 'bedroom') {
    await db.children.update(childId, wall ? { wallStyle: styleId } : { floorStyle: styleId })
    return true
  }
  const child = await db.children.get(childId)
  if (!child) return false
  const styles = { ...child.roomStyles, [room]: { ...child.roomStyles?.[room], [wall ? 'wall' : 'floor']: styleId } }
  await db.children.update(childId, { roomStyles: styles })
  return true
}

export function sellPriceOf(item: CatalogItem): number {
  return Math.floor(item.price * BALANCE.sellRatio)
}

/** 家具和装饰半价卖回（背包里的） */
export async function sellItem(childId: string, catalogId: string, now = new Date()): Promise<boolean> {
  const item = getCatalogItem(catalogId)
  if (!item || item.starter || item.plant || item.price <= 0) return false
  if (item.kind === 'wallStyle' || item.kind === 'floorStyle' || item.kind === 'room') return false
  return db.transaction('rw', [db.inventory, db.ledger], async () => {
    if (!(await takeInventory(childId, catalogId))) return false
    const amount = sellPriceOf(item)
    if (amount > 0) {
      await db.ledger.add({ id: uid(), childId, at: now.toISOString(), date: toTaskDay(now), currency: 'coin', amount, reason: 'sell', refId: catalogId })
    }
    return true
  })
}
