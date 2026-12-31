import type { PaperItem } from '../../data/mathPapers'
import type { PaperAnswer } from '../../data/types'
import { addDays } from '../../engine/taskDay'
import { paperReports, type Mistake } from './paperReport'

export interface TalkItem extends Mistake { paperId: string; paperTitle: string; run: string; saidToday: boolean }

/** 错题最多留几天：讲不完的第二天接着讲，太久的不再翻出来 */
export const TALK_DAYS = 7

/** 值得讲的：有道理可讲的题。普通口算是一时算错、数图形是数漏，再做对就行，不用讲 */
export const worthTalk = (i: PaperItem) =>
  i.type === 'choice' || (!i.separate && (!!i.text || !i.template.endsWith('=#')))

const order = (i: PaperItem) => (i.type === 'fill' && i.text ? 0 : i.type === 'choice' && i.text ? 1 : 2)

/**
 * 今天要讲的错题：前几天做错的，还没讲清楚（今天刚讲清楚的也留着，打勾）。
 * 同一题做过几遍只讲一次。解决问题排前面，错得多的排前面。
 */
export function talkList(rows: PaperAnswer[], today: string): TalkItem[] {
  const seen = new Set<string>()
  const out: TalkItem[] = []
  for (const r of paperReports(rows))
    for (const m of r.mistakes) {
      const key = `${r.paper.id}|${m.item.id}`
      if (seen.has(key) || !worthTalk(m.item)) continue
      seen.add(key)
      if (m.date >= today || m.date < addDays(today, -TALK_DAYS)) continue
      const said = rows.filter((t) => t.talk && t.paperId === r.paper.id && t.itemId === m.item.id)
      if (said.some((t) => t.right && t.date < today)) continue
      out.push({ ...m, clear: said.some((t) => t.right), talks: said.length, saidToday: said.some((t) => t.date === today), paperId: r.paper.id, paperTitle: r.paper.title, run: r.run })
    }
  return out.sort((a, b) => order(a.item) - order(b.item) || b.wrongs.length - a.wrongs.length)
}
