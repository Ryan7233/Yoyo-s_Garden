import { describe, expect, it } from 'vitest'
import { MATH_PAPERS } from '../../data/mathPapers'
import { TALK_GUIDE_KEYS } from '../../data/paperTalks'
import type { PaperAnswer } from '../../data/types'
import { paperReports } from './paperReport'
import { allItems } from './paperRules'
import { talkList } from './talkRules'

let n = 0
const row = (itemId: string, right: boolean, values: string[], date = '2026-12-30', extra: Partial<PaperAnswer> = {}): PaperAnswer => {
  n++
  return { id: `${n}`, childId: 'c', paperId: /^q/.test(itemId) ? 'oral-2' : 'final-2', itemId, run: 'r', date, at: `${date}T10:00:${String(n).padStart(2, '0')}`, right, values, ...extra }
}
const talk = (itemId: string, right: boolean, date: string) => row(itemId, right, [], date, { talk: true })
const ids = (rows: PaperAnswer[], today: string) => talkList(rows, today).map((t) => [t.item.id, t.clear])

describe('讲错题', () => {
  const rows = [
    row('a1', true, ['0']), row('a2', false, ['1']), row('b1', false, ['4']), row('e3', false, ['7', '4', '3', '6']),
    row('e1', false, ['10', '+', '4', '6']), row('e4', false, ['8', '+', '4', '10']), row('e4', false, ['8', '+', '6', '10']),
    row('q36', false, ['5']), row('q1', false, ['7']),
  ]
  it('第二天才出现；普通口算和数图形不用讲；解决问题、错得多的在前', () => {
    expect(ids(rows, '2026-12-30')).toEqual([])
    expect(ids(rows, '2026-12-31')).toEqual([['e4', false], ['e1', false], ['a2', false], ['q36', false]])
    expect(ids(rows, '2027-01-07')).toEqual([])
  })
  it('讲清楚的当天留着打勾，第二天不再出现；没讲清楚的接着讲', () => {
    const said = [...rows, talk('e4', false, '2026-12-31'), talk('e4', true, '2026-12-31'), talk('e1', false, '2026-12-31')]
    expect(ids(said, '2026-12-31')[0]).toEqual(['e4', true])
    expect(ids(said, '2027-01-01').map((x) => x[0])).toEqual(['e1', 'a2', 'q36'])
  })
  it('讲过的不算作答，家长页能看到讲了几次', () => {
    const r = paperReports([...rows, talk('e1', false, '2026-12-31')]).find((x) => x.paper.id === 'final-2')!
    expect(r.to).toBe('2026-12-30')
    expect(r.mistakes.find((m) => m.item.id === 'e1')).toMatchObject({ wrongs: [['10', '+', '4', '6']], talks: 1, clear: false })
  })
  it('写好的问法都对得上卷子里的题', () => {
    const keys = MATH_PAPERS.flatMap((p) => allItems(p).map((i) => `${p.id}/${i.id}`))
    for (const k of TALK_GUIDE_KEYS) expect(keys).toContain(k)
  })
})
