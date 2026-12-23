// 小动物的心愿：补位、换一个、完成。完成记录进 unlocks（kind: favor），正在显示的存在 settings.favors
import { db, uid } from './schema'
import { takeInventory } from './inventory'
import { FAVORS, favorById } from '../data/favors'
import type { FavorState } from '../data/types'
import { doneFavors, favorProgress, giftsToTake, pickFavors, skipFavor, type PickInput } from '../engine/favors'
import { toTaskDay } from '../engine/taskDay'

const TABLES = () => [db.settings, db.unlocks, db.plants, db.placed, db.inventory]

async function readInput(childId: string, now: Date): Promise<PickInput> {
  const [settings, unlocks, plants, placed, inventory] = await Promise.all([
    db.settings.get('settings'),
    db.unlocks.where('childId').equals(childId).toArray(),
    db.plants.where('childId').equals(childId).toArray(),
    db.placed.where('childId').equals(childId).toArray(),
    db.inventory.where('childId').equals(childId).toArray(),
  ])
  return { favors: FAVORS, state: settings?.favors, unlocks, context: { plants, placed, inventory }, day: toTaskDay(now) }
}

/** 有空位就补上新心愿。幂等：没变化时不写 */
export async function syncFavors(childId: string, now = new Date()): Promise<FavorState> {
  return db.transaction('rw', TABLES(), async () => {
    const i = await readInput(childId, now)
    const next = pickFavors(i)
    if (JSON.stringify(next) !== JSON.stringify(i.state)) await db.settings.update('settings', { favors: next })
    return next
  })
}

/** 换一个：不算失败，换掉的以后还会出现 */
export async function changeFavor(childId: string, favorId: string, now = new Date()): Promise<FavorState> {
  return db.transaction('rw', TABLES(), async () => {
    const next = skipFavor(await readInput(childId, now), favorId)
    await db.settings.update('settings', { favors: next })
    return next
  })
}

/** 实现心愿：送礼物的从背包拿走；记一颗友情爱心，不发金币。条件不满足或已经完成过返回 false */
export async function completeFavor(childId: string, favorId: string, now = new Date()): Promise<boolean> {
  const f = favorById(favorId)
  if (!f) return false
  return db.transaction('rw', TABLES(), async () => {
    const i = await readInput(childId, now)
    if (doneFavors(i.unlocks).has(favorId) || !i.state?.active.includes(favorId)) return false
    const gifts = giftsToTake(f, i.context)
    if (!gifts || !favorProgress(f, i.context).ready) return false
    for (const g of gifts) await takeInventory(childId, g.id, g.n)
    const at = now.toISOString()
    await db.unlocks.add({ id: uid(), childId, kind: 'favor', refId: favorId, at, seenAt: at })
    await db.settings.update('settings', { favors: { ...i.state, active: i.state.active.filter((id) => id !== favorId) } })
    return true
  })
}
