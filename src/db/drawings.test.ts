import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { GardenDB, db, useDatabase } from './schema'
import { giveBonus, setupChild } from './actions'
import { buyItem } from './garden'
import { addDrawing, hangDrawing, placeFromInventory, storeBack } from './decorate'
import { exportBackup, importBackup, parseBackup } from './backup'

const NOW = new Date(2026, 11, 19, 18)
const PIC = { image: 'data:image/jpeg;base64,AAAA', w: 480, h: 640 }
let childId = ''

beforeEach(async () => {
  useDatabase(new GardenDB(`art-${Math.random()}`))
  childId = (await setupChild({ name: '小花', gardenName: '彩虹园', theme: 'sakura', houseColor: '#FF9EC0', mascotName: '苞苞', pin: '1234' }, NOW)).id
  await giveBonus(childId, '测试', 200, NOW)
})

const hangFrame = async () => {
  await buyItem(childId, 'in-my-art', NOW)
  expect(await placeFromInventory(childId, 'in-my-art', 3, 0)).toBe(true)
  return (await db.placed.toArray()).find((p) => p.catalogId === 'in-my-art')!
}

describe('我的画', () => {
  it('画框挂在墙上；拍的画存起来挂进去，换一张时旧的还留着', async () => {
    const frame = await hangFrame()
    expect(frame.layer).toBe('wall')
    const a = await addDrawing(childId, PIC, NOW)
    expect(await hangDrawing(frame.id, a)).toBe(true)
    const b = await addDrawing(childId, { ...PIC, w: 640, h: 480 }, NOW)
    expect(await hangDrawing(frame.id, b)).toBe(true)
    expect((await db.placed.get(frame.id))!.content).toBe(b)
    expect((await db.drawings.toArray()).map((d) => d.id).sort()).toEqual([a, b].sort())
  })

  it('只能挂进“我的画框”，别的家具不行', async () => {
    await buyItem(childId, 'in-clock', NOW)
    await placeFromInventory(childId, 'in-clock', 1, 0)
    const clock = (await db.placed.toArray()).find((p) => p.catalogId === 'in-clock')!
    expect(await hangDrawing(clock.id, await addDrawing(childId, PIC, NOW))).toBe(false)
  })

  it('收起画框：画框回背包，画还在“我的画”里，不会变成背包里的怪东西', async () => {
    const frame = await hangFrame()
    const a = await addDrawing(childId, PIC, NOW)
    await hangDrawing(frame.id, a)
    await storeBack(frame.id)
    const bag = await db.inventory.where('childId').equals(childId).toArray()
    expect(bag.some((i) => i.catalogId === a)).toBe(false)
    expect(bag.find((i) => i.catalogId === 'in-my-art')?.count).toBe(1)
    expect(await db.drawings.get(a)).toBeTruthy()
  })

  it('画进备份，导回来还在；旧版本备份没有这张表也能导入', async () => {
    const frame = await hangFrame()
    await hangDrawing(frame.id, await addDrawing(childId, PIC, NOW))
    const file = await exportBackup(NOW)
    expect(file.tables.drawings).toHaveLength(1)
    await db.drawings.clear()
    await importBackup(parseBackup(JSON.stringify(file)))
    expect(await db.drawings.count()).toBe(1)
    const old = structuredClone(file) as unknown as { schemaVersion: number; tables: Record<string, unknown> }
    old.schemaVersion = 11
    delete old.tables.drawings
    expect(parseBackup(JSON.stringify(old)).tables.drawings).toEqual([])
  })
})
