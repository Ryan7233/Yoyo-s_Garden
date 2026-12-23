import { describe, expect, it } from 'vitest'
import { FAVORS, favorById, type FavorDef } from '../data/favors'
import { VISITORS } from '../data/visitors'
import { getCatalogItem } from '../data/catalog'
import { harvestInfo } from '../data/plants'
import type { PlacedItem, PlantInstance, Unlock } from '../data/types'
import { favorProgress, giftsToTake, pickFavors, skipFavor, type FavorContext, type PickInput } from './favors'

const DAY = '2026-12-23'
const AT = new Date(2026, 11, 23, 18).toISOString()
const EARLIER = new Date(2026, 11, 20, 18).toISOString()
const plant = (catalogId: string, x: number, y: number, stage: 0 | 1 | 2 | 3 = 3) =>
  ({ id: `${catalogId}${x}${y}`, childId: 'c', scene: 'outdoor', x, y, catalogId, plantedAt: '', waterCount: 9, stage }) as PlantInstance
const put = (catalogId: string, x: number, y: number, more: Partial<PlacedItem> = {}) =>
  ({ id: `${catalogId}${x}${y}`, childId: 'c', scene: 'outdoor', layer: 'ground', catalogId, x, y, flipped: false, ...more }) as PlacedItem
const ctx = (c: Partial<FavorContext> = {}): FavorContext => ({ plants: [], placed: [], inventory: [], ...c })
const row = (kind: Unlock['kind'], refId: string, at = EARLIER): Unlock => ({ id: kind + refId, childId: 'c', kind, refId, at })
const input = (i: Partial<PickInput> = {}): PickInput => ({ favors: FAVORS, state: undefined, unlocks: [], context: ctx(), day: DAY, ...i })
const get = (id: string) => favorById(id) as FavorDef
const ready = (id: string, c: Partial<FavorContext>) => favorProgress(get(id), ctx(c)).ready

describe('心愿清单', () => {
  it('9 位小动物各 3 个，id 不重复，用到的物品都存在', () => {
    expect(new Set(FAVORS.map((f) => f.id)).size).toBe(27)
    for (const v of VISITORS) expect(FAVORS.filter((f) => f.visitor === v.id), v.id).toHaveLength(3)
    for (const f of FAVORS) {
      const r = f.rule
      const ids = r.kind === 'near' ? [...r.a.ids, ...r.b.ids] : r.kind === 'vase' ? ['in-vase'] : r.ids
      for (const id of ids) expect(r.kind === 'gift' ? harvestInfo(id) : getCatalogItem(id), `${f.id} ${id}`).toBeTruthy()
    }
  })

  it('不拿画画、唱歌当心愿', () => {
    for (const f of FAVORS) {
      expect(f.how, f.id).not.toMatch(/画|唱/)
      const r = f.rule
      if (r.kind === 'has') expect(r.ids).not.toEqual(expect.arrayContaining(['in-my-art', 'in-easel', 'in-sing-corner']))
    }
  })
})

describe('进度判定', () => {
  it('送礼物：背包里够数才行，几种果子可以凑', () => {
    expect(favorProgress(get('rabbit-carrot'), ctx({ inventory: [{ catalogId: 'harvest-carrot', count: 1 }] }))).toEqual({ have: 1, need: 2, ready: false })
    const mixed = ctx({ inventory: [{ catalogId: 'harvest-apple-tree', count: 1 }, { catalogId: 'harvest-peach-tree', count: 5 }] })
    expect(giftsToTake(get('squirrel-fruit'), mixed)).toEqual([{ id: 'harvest-apple-tree', n: 1 }, { id: 'harvest-peach-tree', n: 1 }])
    expect(giftsToTake(get('squirrel-fruit'), ctx())).toBeNull()
  })

  it('种出来：只数长成的', () => {
    const two = [plant('seed-tulip', 3, 4), plant('seed-tulip', 4, 4)]
    expect(ready('butterfly-tulip', { plants: [...two, plant('seed-tulip', 5, 4, 2)] })).toBe(false)
    expect(ready('butterfly-tulip', { plants: [...two, plant('seed-tulip', 5, 4)] })).toBe(true)
  })

  it('挨着放：贴着算，隔一格不算；没开的花不算', () => {
    const bench = put('out-bench', 3, 3)
    expect(ready('butterfly-bench', { placed: [bench], plants: [plant('seed-daisy', 4, 4)] })).toBe(true)
    expect(ready('butterfly-bench', { placed: [bench], plants: [plant('seed-daisy', 4, 5)] })).toBe(false)
    expect(ready('butterfly-bench', { placed: [bench], plants: [plant('seed-daisy', 4, 4, 2)] })).toBe(false)
  })

  it('小屋：花瓶里有花、摆了玩具熊', () => {
    const vase = put('in-vase', 1, 1, { scene: 'indoor' })
    expect(ready('cat-flower', { placed: [vase] })).toBe(false)
    expect(ready('cat-flower', { placed: [{ ...vase, content: 'harvest-daisy' }] })).toBe(true)
    expect(ready('cat-teddy', { inventory: [{ catalogId: 'in-teddy', count: 1 }] })).toBe(false)
    expect(ready('cat-teddy', { placed: [put('in-teddy', 0, 0, { scene: 'indoor' })] })).toBe(true)
  })
})

describe('挑心愿', () => {
  it('没有小动物来过就没有心愿；最多 2 个，来自不同的小动物', () => {
    expect(pickFavors(input()).active).toEqual([])
    expect(pickFavors(input({ unlocks: [row('visitor', 'rabbit')] })).active).toEqual(['rabbit-carrot'])
    const many = pickFavors(input({ unlocks: ['bird', 'rabbit', 'ladybug'].map((v) => row('visitor', v)) })).active
    expect(many).toHaveLength(2)
    expect(new Set(many.map((id) => get(id).visitor)).size).toBe(2)
  })

  it('先挑不用另外买东西就能做到的', () => {
    const unlocks = [row('visitor', 'hedgehog')]
    expect(pickFavors(input({ unlocks })).active).toEqual(['hedgehog-pumpkin'])
    const context = ctx({ placed: [put('out-bench', 5, 1), put('out-street-lamp', 8, 1)] })
    expect(pickFavors(input({ unlocks, context })).active).toEqual(['hedgehog-lamp'])
  })

  it('已经在显示的不会自己变，放多久都在', () => {
    const unlocks = [row('visitor', 'hedgehog')]
    const state = { active: ['hedgehog-lamp'], skipped: [] }
    expect(pickFavors(input({ unlocks, state, day: '2027-12-23' }))).toEqual(state)
  })

  it('一天最多实现 2 个，第二天再来新的', () => {
    const met = ['bird', 'rabbit', 'ladybug'].map((v) => row('visitor', v))
    const unlocks = [...met, row('favor', 'bird-sunflower', AT), row('favor', 'rabbit-carrot', AT)]
    expect(pickFavors(input({ unlocks })).active).toEqual([])
    expect(pickFavors(input({ unlocks, day: '2026-12-24' })).active).toHaveLength(2)
    const one = pickFavors(input({ unlocks: [...met, row('favor', 'bird-sunflower', AT)], state: { active: ['rabbit-carrot'], skipped: [] } }))
    expect(one.active).toEqual(['rabbit-carrot'])
  })

  it('换一个：换成别的，换掉的排到最后还会再来', () => {
    const base = input({ unlocks: [row('visitor', 'rabbit')], state: { active: ['rabbit-carrot'], skipped: [] } })
    const seen: string[] = []
    let state = base.state
    for (let i = 0; i < 4; i++) {
      seen.push(state!.active[0])
      state = skipFavor({ ...base, state }, state!.active[0])
    }
    expect(new Set(seen.slice(0, 3)).size).toBe(3)
    expect(seen[3]).toBe('rabbit-carrot')
  })

  it('全部实现后就没有了，不报错', () => {
    const unlocks = [...VISITORS.map((v) => row('visitor', v.id)), ...FAVORS.map((f) => row('favor', f.id))]
    expect(pickFavors(input({ unlocks })).active).toEqual([])
  })
})
