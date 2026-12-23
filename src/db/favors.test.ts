import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { GardenDB, db, uid, useDatabase } from './schema'
import { setupChild } from './actions'
import { addInventory } from './inventory'
import { changeFavor, completeFavor, syncFavors } from './favors'
import { exportBackup, importBackup, parseBackup } from './backup'

const NOW = new Date(2026, 11, 23, 18)
const TOMORROW = new Date(2026, 11, 24, 18)
let childId = ''
const active = async () => (await db.settings.get('settings'))?.favors?.active
const carrots = async () => (await db.inventory.where({ childId, catalogId: 'harvest-carrot' }).first())?.count ?? 0

beforeEach(async () => {
  useDatabase(new GardenDB(`favor-${Math.random()}`))
  childId = (await setupChild({ name: '小花', gardenName: '彩虹园', theme: 'sakura', houseColor: '#FF9EC0', mascotName: '苞苞', pin: '1234' }, NOW)).id
  await db.unlocks.add({ id: uid(), childId, kind: 'visitor', refId: 'rabbit', at: NOW.toISOString(), seenAt: NOW.toISOString() })
  await syncFavors(childId, NOW)
})

describe('实现心愿', () => {
  it('不够时不动背包；够了拿走该送的，记一颗爱心，不发金币', async () => {
    expect(await active()).toEqual(['rabbit-carrot'])
    await addInventory(childId, 'harvest-carrot', 1)
    expect(await completeFavor(childId, 'rabbit-carrot', NOW)).toBe(false)
    expect(await carrots()).toBe(1)

    await addInventory(childId, 'harvest-carrot', 2)
    const ledger = await db.ledger.count()
    expect(await completeFavor(childId, 'rabbit-carrot', NOW)).toBe(true)
    expect(await carrots()).toBe(1)
    expect(await db.ledger.count()).toBe(ledger)
    expect(await db.unlocks.where({ childId, kind: 'favor', refId: 'rabbit-carrot' }).count()).toBe(1)
  })

  it('连点两下只算一次', async () => {
    await addInventory(childId, 'harvest-carrot', 4)
    const r = await Promise.all([completeFavor(childId, 'rabbit-carrot', NOW), completeFavor(childId, 'rabbit-carrot', NOW)])
    expect(r.filter(Boolean)).toHaveLength(1)
    expect(await carrots()).toBe(2)
  })

  it('没在显示的心愿不能直接完成', async () => {
    await addInventory(childId, 'harvest-sunflower', 1)
    expect(await completeFavor(childId, 'bird-sunflower', NOW)).toBe(false)
  })
})

it('换一个不动背包，也不留完成记录', async () => {
  await addInventory(childId, 'harvest-carrot', 2)
  await changeFavor(childId, 'rabbit-carrot', NOW)
  expect(await active()).not.toContain('rabbit-carrot')
  expect(await carrots()).toBe(2)
  expect(await db.unlocks.where({ childId, kind: 'favor' }).count()).toBe(0)
})

it('爱心和正在许的心愿进备份，导回来都在', async () => {
  await addInventory(childId, 'harvest-carrot', 2)
  await completeFavor(childId, 'rabbit-carrot', NOW)
  await syncFavors(childId, TOMORROW)
  const before = await active()
  expect(before).toHaveLength(1)
  const text = JSON.stringify(await exportBackup(NOW))
  await db.unlocks.clear()
  await db.settings.update('settings', { favors: undefined })
  await importBackup(parseBackup(text))
  expect(await active()).toEqual(before)
  expect(await db.unlocks.where({ childId, kind: 'favor', refId: 'rabbit-carrot' }).count()).toBe(1)
})
