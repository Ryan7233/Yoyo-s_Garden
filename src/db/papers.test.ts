import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { GardenDB, useDatabase } from './schema'
import { setupChild } from './actions'
import { exportBackup, importBackup, parseBackup } from './backup'
import { paperAnswersOf, savePaperAnswer } from './papers'
import { paperReports } from '../features/math/paperReport'
import { valuesText } from '../features/math/paperText'

const at = (m: number) => new Date(2026, 11, 30, 18, m)
let childId = ''
beforeEach(async () => {
  useDatabase(new GardenDB(`test-${Math.random()}`))
  childId = (await setupChild({ name: '小花', gardenName: '彩虹园', theme: 'sakura', houseColor: '#FF9EC0', mascotName: '苞苞', pin: '1234' }, at(0))).id
})
const put = (m: number, itemId: string, right: boolean, values: string[], run = 'r1', paperId = 'final-2') =>
  savePaperAnswer({ childId, paperId, itemId, run, date: '2026-12-30', right, values }, at(m))

describe('卷子答题记录', () => {
  it('做到一半也能汇总：填错的内容、后来有没有做对；重做一遍另算，旧的还在', async () => {
    await put(1, 'a2', false, ['1'])
    await put(2, 'a2', true, ['0'])
    await put(3, 'b1', true, ['5'])
    await put(4, 'e1', false, ['10', '+', '4', '6'])
    await put(5, 'e1', false, ['4', '+', '6', '10'])
    await put(6, 'a2', true, ['0'], 'r2')
    const [again, first] = paperReports(await paperAnswersOf(childId))
    expect(again).toMatchObject({ run: 'r2', answered: 1, firstTry: 1, mistakes: [] })
    expect(first).toMatchObject({ run: 'r1', answered: 3, total: 30, firstTry: 1 })
    expect(first.mistakes.map((m) => [m.item.id, m.fixed, m.wrongs.map((w) => valuesText(m.item, w).replaceAll(' ', ''))])).toEqual([
      ['a2', true, ['②1']],
      ['e1', false, ['10+4=6', '4+6=10']],
    ])
  })
  it('进备份、能导回来；旧备份没有这张表也能导入', async () => {
    await put(1, 'a2', false, ['1'])
    const file = await exportBackup(at(9))
    await importBackup(parseBackup(JSON.stringify(file)))
    expect(await paperAnswersOf(childId)).toHaveLength(1)
    const old = structuredClone(file) as unknown as { schemaVersion: number; tables: Record<string, unknown> }
    old.schemaVersion = 12
    delete old.tables.paperAnswers
    expect(parseBackup(JSON.stringify(old)).tables.paperAnswers).toEqual([])
  })
})
