import 'fake-indexeddb/auto'
import { beforeEach, expect, it } from 'vitest'
import { GardenDB, db, useDatabase } from './schema'
import { giveBonus, setupChild } from './actions'
import { addInventory } from './inventory'
import { growGarden, placeFromInventory, sceneState } from './decorate'
import { expandPlot } from './garden'
import { exportBackup, importBackup, parseBackup } from './backup'
import { gardenRows } from '../engine/plots'
import { hasRoomFor } from '../engine/placement'
import { getCatalogItem } from '../data/catalog'

let childId = ''
const rows = async () => gardenRows(await db.children.get(childId))
const room = async (id: string) => hasRoomFor(getCatalogItem(id)!, await sceneState(childId, 'outdoor'))

beforeEach(async () => {
  useDatabase(new GardenDB(`grow-${Math.random()}`))
  childId = (await setupChild({ name: '小花', gardenName: '彩虹园', theme: 'sakura', houseColor: '#FF9EC0', mascotName: '苞苞', pin: '1234' })).id
})

it('默认 8 排；摆满后放不下，扩大一次多 4 排，原来的东西不动，再扩大不会超过最大', async () => {
  expect(await rows()).toBe(8)
  await addInventory(childId, 'out-rock', 200)
  for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) await placeFromInventory(childId, 'out-rock', x, y)
  expect(await room('out-rock')).toBe(false)
  expect(await placeFromInventory(childId, 'out-rock', 0, 8)).toBe(false)
  const before = await db.placed.toArray()
  expect(await growGarden(childId)).toBe(true)
  expect(await rows()).toBe(12)
  expect(await db.placed.toArray()).toEqual(before)
  expect(await room('out-fountain')).toBe(true)
  expect(await placeFromInventory(childId, 'out-rock', 15, 11)).toBe(true)
  expect(await placeFromInventory(childId, 'out-rock', 0, 12)).toBe(false)
  expect(await growGarden(childId)).toBe(false)
  expect(await rows()).toBe(12)
})

it('小的放得下、大的放不下，也算没地方', async () => {
  await addInventory(childId, 'out-rock', 200)
  for (let y = 0; y < 8; y++) for (let x = y % 2; x < 12; x += 2) await placeFromInventory(childId, 'out-rock', x, y)
  expect(await room('out-rock')).toBe(true)
  expect(await room('out-fountain')).toBe(false)
})

it('扩大以后菜畦也能往新草地开', async () => {
  await giveBonus(childId, '测试', 200)
  await db.plots.add({ childId, x: 3, y: 7, kind: 'soil' })
  expect((await expandPlot(childId, 3, 8)).ok).toBe(false)
  await growGarden(childId)
  expect((await expandPlot(childId, 3, 8)).ok).toBe(true)
})

it('备份和恢复带着花园大小', async () => {
  await growGarden(childId)
  const file = parseBackup(JSON.stringify(await exportBackup()))
  await db.children.update(childId, { gardenRows: 8 })
  await importBackup(file)
  expect(await rows()).toBe(12)
})
