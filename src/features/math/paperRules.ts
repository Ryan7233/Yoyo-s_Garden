import type { MathPaper, PaperItem, PaperStage } from '../../data/mathPapers'

/**
 * 卷子的规则：错一次可以马上再想；错两次给答案和讲解，不卡在一道题上。
 * 第一次没做对的，这一关最后再做一遍；再做还是错两次，就记给爸爸妈妈讲。不扣分。
 */
export const TRIES = 2
export interface ItemDone { wrong: number; done?: boolean; againWrong?: number; again?: 'ok' | 'told' }
export type PaperDone = Record<string, ItemDone>
export interface Turn { item: PaperItem; again: boolean }

export function nextTurn(stage: PaperStage, done: PaperDone): Turn | undefined {
  const first = stage.items.find((i) => !done[i.id]?.done)
  if (first) return { item: first, again: false }
  const redo = stage.items.find((i) => done[i.id].wrong > 0 && !done[i.id].again)
  return redo && { item: redo, again: true }
}
export function answer(d: ItemDone | undefined, again: boolean, right: boolean): ItemDone {
  const cur = d ?? { wrong: 0 }
  if (again) {
    if (right) return { ...cur, again: 'ok' }
    const againWrong = (cur.againWrong ?? 0) + 1
    return { ...cur, againWrong, ...(againWrong >= TRIES && { again: 'told' as const }) }
  }
  if (right) return { ...cur, done: true }
  const wrong = cur.wrong + 1
  return { ...cur, wrong, ...(wrong >= TRIES && { done: true }) }
}
export const stageDone = (s: PaperStage, done: PaperDone) => !nextTurn(s, done)
export const paperDone = (p: MathPaper, done: PaperDone) => p.stages.every((s) => stageDone(s, done))
export const answered = (items: PaperItem[], done: PaperDone) => items.filter((i) => done[i.id]?.done).length
export const firstTry = (items: PaperItem[], done: PaperDone) => items.filter((i) => done[i.id]?.done && !done[i.id].wrong).length
export const allItems = (p: MathPaper) => p.stages.flatMap((s) => s.items)
export const progressKey = (p: MathPaper) => `paper:${p.id}`
