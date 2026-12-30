import { describe, expect, it } from 'vitest'
import { countSolids, evaluate, fillIn, isTrue, MATH_PAPERS, papersFor, tokens, trueButTurned, type ChoiceItem, type FillItem } from './mathPapers'
import { allItems, answer, nextTurn, paperDone, stageDone, type PaperDone } from '../features/math/paperRules'

const [oral, final] = MATH_PAPERS
const item = (id: string) => allItems(final).find((i) => i.id === id)!

describe('老师的数学卷子', () => {
  it('口算 50 题分 5 关，每个空只有一个数能填', () => {
    expect(oral.stages.map((s) => s.items.length)).toEqual([10, 10, 10, 10, 10])
    for (const i of allItems(oral) as FillItem[]) {
      expect(i.accept, i.template).toHaveLength(1)
      expect(isTrue(fillIn(i.template, i.accept[0])), i.template).toBe(true)
    }
    expect((allItems(oral) as FillItem[]).slice(35).map((i) => i.accept[0][0])).toEqual(['6', '0', '7', '8', '10', '1', '6', '9', '0', '1', '0', '7', '5', '5', '9'])
  })
  it('综合练习：五大题，题号不重复，空的个数和答案对得上', () => {
    expect(final.stages.map((s) => s.items.length)).toEqual([5, 12, 6, 2, 5])
    expect(new Set(allItems(final).map((i) => i.id)).size).toBe(30)
    for (const i of allItems(final)) if (i.type === 'fill') for (const a of i.accept) {
      expect(a).toHaveLength(tokens(i.template).filter((t) => 'slot' in t).length)
      if (i.template.endsWith('=#')) expect(isTrue(fillIn(i.template, a).split('\n').at(-1)!)).toBe(true)
    }
    expect((final.stages[1].items as FillItem[]).map((i) => i.accept[0][0])).toEqual(['5', '3', '10', '8', '10', '9', '6', '7', '10', '6', '0', '1'])
    expect((final.stages[2].items as ChoiceItem[]).map((i) => i.options[i.answer].label)).toEqual(['<', '=', '=', '>', '<', '>'])
    expect(evaluate('10−5+2')).toBe(7)
  })
  it('数图形和纸上一样：长方体 8、正方体 4、圆柱 3、球 6，后两小题接得上', () => {
    expect((['cuboid', 'cube', 'cylinder', 'ball'] as const).map(countSolids)).toEqual([8, 4, 3, 6])
    expect((item('e4') as FillItem).accept[0]).toEqual(['4', '+', '6', '10'])
    expect((item('e5') as FillItem).accept[0]).toEqual(['5', '8', '−', '3', '5'])
  })
  it('算式对、只是等号后面不是问的数：单独提醒', () => {
    expect(trueButTurned(item('e1') as FillItem, ['4', '+', '6', '10'])).toBe(true)
    expect(trueButTurned(item('e1') as FillItem, ['10', '−', '4', '5'])).toBe(false)
  })
  it('综合练习和口算分开：一个突出放最上面算“数学”，一个另一栏算“每日口算题册”', () => {
    expect(MATH_PAPERS.map((p) => [p.id, !!p.main, p.taskId])).toEqual([['oral-2', false, 'math-drill'], ['final-2', true, 'math']])
  })
  it('只在这几天显示', () => {
    expect(papersFor('2026-12-29')).toEqual([])
    expect(papersFor('2027-01-03')).toHaveLength(2)
    expect(papersFor('2027-01-04')).toEqual([])
  })
})

describe('做错了怎么办', () => {
  it('错两次给答案往下走，最后再练一遍；再错也不会卡住', () => {
    const stage = { name: 't', items: oral.stages[0].items.slice(0, 2) }
    const [a, b] = stage.items
    let done: PaperDone = {}
    const put = (right: boolean) => { const t = nextTurn(stage, done)!; done = { ...done, [t.item.id]: answer(done[t.item.id], t.again, right) } }
    put(false)
    expect(nextTurn(stage, done)).toEqual({ item: a, again: false })
    put(false)
    expect(nextTurn(stage, done)).toEqual({ item: b, again: false })
    put(true)
    expect(nextTurn(stage, done)).toEqual({ item: a, again: true })
    put(false)
    put(false)
    expect(done[a.id].again).toBe('told')
    expect(stageDone(stage, done)).toBe(true)
    expect(paperDone(oral, done)).toBe(false)
  })
})
