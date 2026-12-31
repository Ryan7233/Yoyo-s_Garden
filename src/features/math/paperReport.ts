import { MATH_PAPERS, type MathPaper, type PaperItem } from '../../data/mathPapers'
import type { PaperAnswer } from '../../data/types'
import { allItems } from './paperRules'

export interface Mistake {
  item: PaperItem
  stage: string
  /** 每次填错的，按先后 */
  wrongs: string[][]
  /** 最后一次做对了没有 */
  fixed: boolean
  /** 哪天做错的（最近一次） */
  date: string
  /** 讲过几次，讲清楚了没有 */
  talks: number
  clear: boolean
}
export interface RunReport { paper: MathPaper; run: string; from: string; to: string; answered: number; total: number; firstTry: number; mistakes: Mistake[] }

/** 按“哪张卷子、第几遍”汇总，最近做的在前。answers 按时间先后 */
export function paperReports(rows: PaperAnswer[]): RunReport[] {
  const answers = rows.filter((r) => !r.talk)
  const talks = rows.filter((r) => r.talk)
  const runs = new Map<string, PaperAnswer[]>()
  for (const a of answers) runs.set(`${a.paperId}|${a.run}`, [...(runs.get(`${a.paperId}|${a.run}`) ?? []), a])
  return [...runs.values()]
    .sort((a, b) => b.at(-1)!.at.localeCompare(a.at(-1)!.at))
    .flatMap((list) => {
      const paper = MATH_PAPERS.find((p) => p.id === list[0].paperId)
      if (!paper) return []
      const of = (i: PaperItem) => list.filter((a) => a.itemId === i.id)
      const mistakes = paper.stages.flatMap((s) => s.items.flatMap((item) => {
        const mine = of(item)
        const wrong = mine.filter((a) => !a.right)
        const told = talks.filter((t) => t.paperId === paper.id && t.run === list[0].run && t.itemId === item.id)
        return wrong.length
          ? [{ item, stage: s.name, wrongs: wrong.map((a) => a.values), fixed: mine.at(-1)!.right, date: wrong.at(-1)!.date, talks: told.length, clear: told.some((t) => t.right) }]
          : []
      }))
      const items = allItems(paper)
      return [{
        paper, run: list[0].run, from: list[0].date, to: list.at(-1)!.date, total: items.length, mistakes,
        answered: items.filter((i) => of(i).length).length, firstTry: items.filter((i) => of(i)[0]?.right).length,
      }]
    })
}
