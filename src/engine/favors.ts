// 小动物的心愿：进度判定、挑哪几个显示。纯函数，不碰数据库。
import type { FavorState, InventoryItem, PlacedItem, PlantInstance, Unlock } from '../data/types'
import type { ThingMatcher } from '../data/combos'
import type { FavorDef } from '../data/favors'
import { POND_ID, harvestInfo } from '../data/plants'
import { getCatalogItem } from '../data/catalog'
import { matches, thingsOf, touching } from './combos'
import { toTaskDay } from './taskDay'

/** 同时最多几个心愿；一天最多也完成这么多，做完了明天再来新的（游戏时长自然有限） */
export const MAX_FAVORS = 2

export interface FavorContext {
  plants: PlantInstance[]
  placed: PlacedItem[]
  inventory: Pick<InventoryItem, 'catalogId' | 'count'>[]
}

export interface FavorProgress {
  have: number
  need: number
  ready: boolean
}

const countOf = (c: FavorContext, id: string) => c.inventory.filter((i) => i.catalogId === id).reduce((s, i) => s + i.count, 0)

export function favorProgress(f: FavorDef, c: FavorContext): FavorProgress {
  const r = f.rule
  let have = 0
  let need = 1
  switch (r.kind) {
    case 'gift':
      need = r.count
      have = r.ids.reduce((s, id) => s + countOf(c, id), 0)
      break
    case 'grow':
      need = r.count
      have = c.plants.filter((p) => p.stage === 3 && r.ids.includes(p.catalogId)).length
      break
    case 'near': {
      const things = thingsOf(c.plants, c.placed)
      const bs = things.filter((t) => matches(r.b, t))
      have = things.some((a) => matches(r.a, a) && bs.some((b) => touching(a, b))) ? 1 : 0
      break
    }
    case 'has':
      have = c.placed.some((p) => p.scene === 'indoor' && r.ids.includes(p.catalogId)) ? 1 : 0
      break
    case 'vase':
      have = c.placed.some((p) => p.catalogId === 'in-vase' && !!p.content) ? 1 : 0
      break
  }
  return { have: Math.min(have, need), need, ready: have >= need }
}

/** 送礼物要从背包拿走什么；不够返回 null */
export function giftsToTake(f: FavorDef, c: FavorContext): { id: string; n: number }[] | null {
  if (f.rule.kind !== 'gift') return []
  let left = f.rule.count
  const out: { id: string; n: number }[] = []
  for (const id of f.rule.ids) {
    const n = Math.min(left, countOf(c, id))
    if (n > 0) out.push({ id, n })
    left -= n
  }
  return left > 0 ? null : out
}

/** 种得出来吗：花和菜随时能种；树要种过，莲花要有池塘 */
function growable(seedId: string, c: FavorContext): boolean {
  if (c.plants.some((p) => p.catalogId === seedId) || countOf(c, seedId) > 0) return true
  if (getCatalogItem(seedId)?.plant?.needs === 'pond') return c.placed.some((p) => p.catalogId === POND_ID)
  return !seedId.endsWith('-tree')
}

const owns = (id: string, c: FavorContext) => c.placed.some((p) => p.catalogId === id) || countOf(c, id) > 0

const canGet = (m: ThingMatcher, c: FavorContext) => m.ids.some((id) => (id.startsWith('seed-') ? growable(id, c) : owns(id, c)))

/** 不用另外买装饰、家具或果树就能做到 */
export function withinReach(f: FavorDef, c: FavorContext): boolean {
  const r = f.rule
  switch (r.kind) {
    case 'gift':
      return !!giftsToTake(f, c) || r.ids.some((id) => growable(harvestInfo(id)?.seedId ?? '', c))
    case 'grow':
      return r.ids.some((id) => growable(id, c))
    case 'near':
      return canGet(r.a, c) && canGet(r.b, c)
    case 'has':
      return r.ids.some((id) => owns(id, c))
    case 'vase':
      return owns('in-vase', c)
  }
}

/** 完成过的心愿 */
export function doneFavors(unlocks: Pick<Unlock, 'kind' | 'refId'>[]): Set<string> {
  return new Set(unlocks.filter((u) => u.kind === 'favor').map((u) => u.refId))
}

export function favorsDoneOn(unlocks: Pick<Unlock, 'kind' | 'at'>[], day: string): number {
  return unlocks.filter((u) => u.kind === 'favor' && toTaskDay(new Date(u.at)) === day).length
}

/** 和这位小动物的友情爱心：完成几个心愿就有几颗 */
export function heartsOf(visitorId: string, favors: FavorDef[], done: Set<string>): { have: number; total: number } {
  const mine = favors.filter((f) => f.visitor === visitorId)
  return { have: mine.filter((f) => done.has(f.id)).length, total: mine.length }
}

export interface PickInput {
  favors: FavorDef[]
  state: FavorState | undefined
  unlocks: Unlock[]
  context: FavorContext
  day: string
}

/**
 * 现在该显示哪几个心愿。已经在显示的一直留着，不会自己变或消失；有空位才补：
 * 只找来过的小动物，每位同时最多一个；换掉过的排最后，先挑手头就能做到的，再挑爱心少的。
 */
export function pickFavors({ favors, state, unlocks, context, day }: PickInput): FavorState {
  const done = doneFavors(unlocks)
  const met = new Set(unlocks.filter((u) => u.kind === 'visitor').map((u) => u.refId))
  const open = favors.filter((f) => !done.has(f.id) && met.has(f.visitor))
  const isOpen = (id: string) => open.some((f) => f.id === id)
  const active = (state?.active ?? []).filter(isOpen).slice(0, MAX_FAVORS)
  const skipped = (state?.skipped ?? []).filter(isOpen)

  const room = MAX_FAVORS - favorsDoneOn(unlocks, day)
  while (active.length < room) {
    const busy = new Set(active.map((id) => favors.find((f) => f.id === id)?.visitor))
    const best = open
      .filter((f) => !busy.has(f.visitor))
      .map((f, i) => ({ f, key: [skipped.indexOf(f.id), withinReach(f, context) ? 0 : 1, heartsOf(f.visitor, favors, done).have, i] }))
      .sort((a, b) => a.key.map((k, n) => k - b.key[n]).find((d) => d !== 0) ?? 0)[0]
    if (!best) break
    active.push(best.f.id)
  }
  return { active, skipped }
}

/** 换一个：排到最后，以后还会再出现，没有任何损失 */
export function skipFavor(i: PickInput, favorId: string): FavorState {
  const cur = pickFavors(i)
  if (!cur.active.includes(favorId)) return cur
  const rest = cur.active.filter((id) => id !== favorId)
  return pickFavors({ ...i, state: { active: rest, skipped: [...cur.skipped.filter((id) => id !== favorId), favorId] } })
}
