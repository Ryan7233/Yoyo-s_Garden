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
}
export interface RunReport { paper: MathPaper; run: string; from: string; to: string; answered: number; total: number; firstTry: number; mistakes: Mistake[] }

/** 按“哪张卷子、第几遍”汇总，最近做的在前。answers 按时间先后 */
export function paperReports(answers: PaperAnswer[]): RunReport[] {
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
        const wrongs = mine.filter((a) => !a.right).map((a) => a.values)
        return wrongs.length ? [{ item, stage: s.name, wrongs, fixed: mine.at(-1)!.right }] : []
      }))
      const items = allItems(paper)
      return [{
        paper, run: list[0].run, from: list[0].date, to: list.at(-1)!.date, total: items.length, mistakes,
        answered: items.filter((i) => of(i).length).length, firstTry: items.filter((i) => of(i)[0]?.right).length,
      }]
    })
}
