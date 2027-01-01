// 摆放规则与占格校验（SPEC 5.5）
import type { CatalogItem, PlacedItem, PlantInstance, Plot, RoomId } from '../data/types'
import { roomOf } from '../data/rooms'
import { BALANCE } from '../data/balance'
import { HOUSE_RECT, ORCHARD_RECT, plantRect, type Rect } from './plots'
import { getCatalogItem } from '../data/catalog'
import { TILE_IDS } from '../data/indoor'

export type Scene = 'outdoor' | 'indoor'
export type Layer = 'ground' | 'wall'

export interface Footprint extends Rect {
  /** 图块（小路、地毯）：其他物品可以叠放在上面，图块之间不能重叠 */
  tile: boolean
}

export interface SceneState {
  plots: Plot[]
  /** 本场景已摆放的物品及其占格 */
  placed: (PlacedItem & { footprint: Footprint })[]
  plants: PlantInstance[]
  /** 室外有几排（不写就是默认大小） */
  rows?: number
}

/** 物品放到哪个场景、哪一层；不能摆放的返回 null */
export function slotFor(item: CatalogItem): { scene: Scene; layer: Layer } | null {
  if (item.kind === 'outdoor') return { scene: 'outdoor', layer: 'ground' }
  if (item.kind === 'special' && !item.plant) return { scene: 'outdoor', layer: 'ground' }
  if (item.kind === 'indoor') return { scene: 'indoor', layer: 'ground' }
  if (item.kind === 'wall') return { scene: 'indoor', layer: 'wall' }
  if (item.plant?.needs === 'indoor') return { scene: 'indoor', layer: 'ground' }
  return null
}

export function gridSize(scene: Scene, layer: Layer, rows: number = BALANCE.gridHeight): { w: number; h: number } {
  if (scene === 'outdoor') return { w: BALANCE.gridWidth, h: rows }
  if (layer === 'wall') return { w: BALANCE.wallSlots, h: 1 }
  return { w: BALANCE.indoorWidth, h: BALANCE.indoorHeight }
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
}

/**
 * 能不能把一个占格放到 (x, y)。
 * ignoreId：移动已摆放的物品时，忽略它自己。
 */
export function canPlace(
  fp: Footprint,
  scene: Scene,
  layer: Layer,
  s: SceneState,
  ignoreId?: string,
): boolean {
  const g = gridSize(scene, layer, s.rows)
  if (fp.x < 0 || fp.y < 0 || fp.x + fp.w > g.w || fp.y + fp.h > g.h) return false

  for (const p of s.placed) {
    if (p.id === ignoreId || p.layer !== layer) continue
    // 图块和普通物品可以叠放
    if (p.footprint.tile !== fp.tile) continue
    if (overlaps(fp, p.footprint)) return false
  }
  if (layer === 'wall') return true

  // 植物占格（室外植物在地块上，已经被地块挡住）
  if (!fp.tile) {
    for (const pl of s.plants) {
      if (pl.id === ignoreId) continue
      if (overlaps(fp, plantRect(pl))) return false
    }
  }
  if (scene === 'outdoor') {
    // 户外装饰只能放在草地或小路：不能压小屋和地块
    // 果园整片留给果树
    if (overlaps(fp, HOUSE_RECT) || overlaps(fp, ORCHARD_RECT)) return false
    if (s.plots.some((p) => overlaps(fp, { x: p.x, y: p.y, w: 1, h: 1 }))) return false
  }
  return true
}

/** 这件东西在场景里还有没有能放下的地方 */
export function hasRoomFor(item: CatalogItem, s: SceneState): boolean {
  const slot = slotFor(item)
  if (!slot) return false
  const g = gridSize(slot.scene, slot.layer, s.rows)
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (canPlace(footprintOf(item, x, y), slot.scene, slot.layer, s)) return true
  return false
}

export function footprintOf(item: CatalogItem, x: number, y: number): Footprint {
  return { x, y, w: item.size[0], h: item.size[1], tile: TILE_IDS.has(item.id) }
}

/** 从全部数据里取出某个场景的占格情况；室内只看这一个房间 */
export function buildSceneState(scene: Scene, plots: Plot[], placed: PlacedItem[], plants: PlantInstance[], room: RoomId = 'bedroom', rows?: number): SceneState {
  const here = (p: { scene: Scene; room?: RoomId }) => p.scene === scene && (scene === 'outdoor' || roomOf(p) === room)
  return {
    rows,
    plots: scene === 'outdoor' ? plots : [],
    // 池塘里的植物在池塘占格之内，不另外占格
    plants: plants.filter((p) => here(p) && !p.pondId),
    placed: placed.flatMap((p) => {
      if (!here(p)) return []
      const item = getCatalogItem(p.catalogId)
      return item ? [{ ...p, footprint: footprintOf(item, p.x, p.y) }] : []
    }),
  }
}
