import type { Puzzle } from '../../data/mathPuzzles'

/**
 * 每道题做到哪了：答错几次、用了几级提示、做对没有、是不是家长讲的；
 * 复习题挑了哪一个；第二关（换一个数）、第三关（考考爸爸）做了没有。
 * more：家长解锁过几次“再试一次”（每次多给一次机会）
 */
export type Done = { tries: number; hints: number; ok: boolean; parent: boolean; pick?: 'main' | 'alt'; twistTries: number; twistOk: boolean; posed: boolean; more?: number }
export const fresh: Done = { tries: 0, hints: 0, ok: false, parent: false, twistTries: 0, twistOk: false, posed: false }

/**
 * 不让她靠一个一个试数蒙对：
 * - 答错后数字键停 5 秒，先再读一遍题；
 * - 填数字的题错 2 次自动给第一级提示，错 3 次请爸爸妈妈来（选项题只有两三个，错 1 次给提示、错 2 次请家长）；
 * - 试了好几次才对（像是蒙的），本周主题的第二关（只改一个数）就要做对才算完。
 */
export const WAIT_SECONDS = 5
export const triesAllowed = (p: { options?: string[] }, d: Pick<Done, 'more'>) => (p.options ? 2 : 3) + (d.more ?? 0)
export const hintAfter = (p: { options?: string[] }) => (p.options ? 1 : 2)
/** 做对之前错了几次算“像是蒙的” */
export const guessy = (p: { options?: string[] }, d: Done) => d.tries >= (p.options ? 1 : 2)
export const needsTwist = (p: Puzzle, d: Done) => !!p.twist && d.ok && !d.parent && guessy(p, d) && !d.twistOk
export const finished = (p: Puzzle, d?: Done) => {
  if (!d) return false
  if (d.parent) return true
  const q = d.pick === 'alt' && p.alt ? p.alt : p
  return d.ok && !needsTwist(q, d)
}

