import { MATH_DRILL_TASK_ID, MATH_TASK_ID } from './tasks'

/**
 * 老师发的数学卷子，做成一题一屏、分关做。题目照着纸上抄，图重新画（见 features/math/PaperArt.tsx）。
 * 和“当天作业”不一样：一份卷子可以分几天做，所以按 from–to 显示几天。
 */
export type SolidKind = 'ball' | 'cylinder' | 'cube' | 'cuboid'
export const SOLID_NAMES: Record<SolidKind, string> = { cuboid: '长方体', cube: '正方体', cylinder: '圆柱', ball: '球' }

/** 题目里的图；seq 是一排立体图形，最后一个空着 */
export type PaperPic =
  | { kind: 'chicks'; colored: number[] }
  | { kind: 'signs' }
  | { kind: 'circles' }
  | { kind: 'seesaw' }
  | { kind: 'blocks'; which: 1 | 2 | 3 }
  | { kind: 'seq'; solids: SolidKind[] }
  | { kind: 'solid'; solid: SolidKind }
  | { kind: 'books' }
  | { kind: 'bus' }
  | { kind: 'solids' }

interface Base {
  id: string
  /** 题目；{cube} 这样的写法会画成小图。口算没有题目，只有算式。和考试一样自己读，不给朗读（Ryan 2026-12-30） */
  text?: string
  pic?: PaperPic
  /** 错两次以后，和答案一起给的讲解 */
  why?: string
}
/** 点一个选项 */
export interface ChoiceItem extends Base {
  type: 'choice'
  options: { label?: string; pic?: PaperPic }[]
  answer: number
  /** 比大小：算式里的 ○ 换成选的符号 */
  formula?: string
}
/** 填空：template 里 # 填数字，@ 填 + 或 −。accept 是每个空填什么，几种填法都对就写几组 */
export interface FillItem extends Base {
  type: 'fill'
  template: string
  accept: string[][]
  /** 几个空互不相干（数图形）：只清掉错的那几个 */
  separate?: boolean
}
export type PaperItem = ChoiceItem | FillItem
export interface PaperStage { name: string; items: PaperItem[] }
/** taskId：做完交哪个任务。main：当天的主要作业，任务页最上面单独一栏；别的（口算）另放一栏，不混在一起 */
export interface MathPaper { id: string; taskId: string; main?: boolean; title: string; icon: string; from: string; to: string; stages: PaperStage[] }

/** 从左往右算（只有加减） */
export function evaluate(expr: string): number {
  const parts = expr.replaceAll('−', '-').match(/\d+|[+-]/g) ?? []
  let total = Number(parts[0])
  for (let i = 1; i < parts.length; i += 2) total += (parts[i] === '+' ? 1 : -1) * Number(parts[i + 1])
  return total
}
export const isTrue = (equation: string) => {
  const [l, r] = equation.split('=')
  return evaluate(l) === evaluate(r)
}
/** 一个空的算式：0–10 里能让等式成立的数 */
export const solve = (template: string) =>
  Array.from({ length: 11 }, (_, n) => String(n)).filter((n) => isTrue(template.replace('#', n)))

const sum = (id: string, template: string): FillItem => ({ id, type: 'fill', template, accept: solve(template).map((n) => [n]) })
const sums = (prefix: string, list: string) => list.trim().split(/\s+/).map((t, i) => sum(`${prefix}${i + 1}`, (t.includes('=') ? t : `${t}=#`).replaceAll('-', '−')))

/** 一年级上册口算闯关（二）：50 题，纸上两行一关 */
const ORAL = sums('q', `
  2+6 9-7 3+2 3+4 5+4   3+5 7+1 9-3 8-3 5-4
  8-2 0+8 3+1 6+1 7+3   10-2 7-2 6-4 9-2 10-9
  5+5 5+2 9-4 8+1 6-1   4+6 2+7 9-5 3+3 4-2
  10-4 1+2 5-3 0+8 10-7   4+#=10 #+5=5 #-2=5 10-#=2 #-6=4
  3-#=2 10-#=4 #-1=8 10+#=10 #+7=8   0-#=0 10-#=3 #+2=7 0+#=5 #-2=7
`)

const SIGNS = ['>', '<', '=']
const compare = (id: string, formula: string): ChoiceItem => {
  const [l, r] = formula.split('○').map(evaluate)
  return {
    id, type: 'choice', formula: formula.replaceAll('-', '−'), options: SIGNS.map((label) => ({ label })),
    answer: l > r ? 0 : l < r ? 1 : 2, why: `先算出两边：左边是 ${l}，右边是 ${r}，再比一比。`,
  }
}

/** 第五题第 3 小题的图：三行，每行 7 个，顺序和纸上一样 */
export const SOLID_ROWS: SolidKind[][] = [
  ['ball', 'cuboid', 'cuboid', 'cube', 'ball', 'cuboid', 'ball'],
  ['cuboid', 'cylinder', 'cuboid', 'cube', 'cuboid', 'ball', 'cuboid'],
  ['ball', 'ball', 'cube', 'cube', 'cylinder', 'cylinder', 'cuboid'],
]
export const countSolids = (k: SolidKind) => SOLID_ROWS.flat().filter((s) => s === k).length
const RECAP = (['cuboid', 'cube', 'cylinder', 'ball'] as const).map((k) => `${SOLID_NAMES[k]} ${countSolids(k)} 个`).join('，')

export const MATH_PAPERS: MathPaper[] = [
  {
    id: 'oral-2',
    taskId: MATH_DRILL_TASK_ID,
    title: '口算闯关（二）',
    icon: '🧮',
    from: '2026-12-30',
    to: '2027-01-03',
    stages: ['一', '二', '三', '四', '五'].map((n, i) => ({ name: `第${n}关`, items: ORAL.slice(i * 10, i * 10 + 10) })),
  },
  {
    id: 'final-2',
    taskId: MATH_TASK_ID,
    main: true,
    title: '期末综合练习（2）',
    icon: '📝',
    from: '2026-12-30',
    to: '2027-01-03',
    stages: [
      {
        name: '选择',
        items: [
          { id: 'a1', type: 'choice', text: '把右边的 2 只小鸡涂上颜色，正确的是（ ）。', options: [[4, 5], [4], [0, 1]].map((colored) => ({ pic: { kind: 'chicks', colored } })), answer: 0, why: '“右边的 2 只”是靠右手边的两只，两只都要涂。' },
          { id: 'a2', type: 'choice', text: '小动物报数，每次减 3，小猫应报（ ）。', pic: { kind: 'signs' }, options: [{ label: '0' }, { label: '1' }, { label: '2' }], answer: 0, why: '9 − 3 = 6，6 − 3 = 3，再减 3：3 − 3 = 0。' },
          { id: 'a3', type: 'choice', text: '（ ）才能让两人的 ○ 一样多。', pic: { kind: 'circles' }, options: [{ label: '👦 去掉 2 个' }, { label: '👧 再画 2 个' }, { label: '👦 给 👧 2 个' }], answer: 2, why: '男孩有 6 个，女孩有 2 个。男孩给女孩 2 个：6 − 2 = 4，2 + 2 = 4，两个人都是 4 个。' },
          { id: 'a4', type: 'choice', text: '小兔和小狗玩数学跷跷板，小兔的算式可能是（ ）。', pic: { kind: 'seesaw' }, options: [{ label: '4 + 3' }, { label: '3 + 5' }, { label: '8 + 1' }], answer: 0, why: '小狗那边是 6 + 2 = 8，沉下去了；小兔翘起来，得数要比 8 小。4 + 3 = 7，比 8 小。' },
          { id: 'a5', type: 'choice', text: '先摆一个{cube}，再在{cube}的左边摆一个{cylinder}，最后在{cylinder}的上面摆一个{cuboid}。下面摆法正确的是（ ）。', options: ([1, 2, 3] as const).map((which) => ({ pic: { kind: 'blocks', which } })), answer: 2, why: '圆柱在正方体的左边，长方体在圆柱的上面。第 2 个的圆柱跑到右边去了。' },
        ],
      },
      { name: '直接写得数', items: sums('b', '2+3 8-5 1+9 2+4+2 5+5 9-0 10-4 10-5+2 7+3 0+6 9-9 0+8-7') },
      { name: '比大小', items: ['4+3○8', '10○3+7', '9○4+5', '8-2○5', '10-6○5', '7○9-3'].map((f, i) => compare(`c${i + 1}`, f)) },
      {
        name: '接着摆什么',
        items: [
          { id: 'd1', type: 'choice', text: '接着摆什么？点一点。', pic: { kind: 'seq', solids: ['ball', 'cylinder', 'ball', 'cylinder', 'ball'] }, options: [{ pic: { kind: 'solid', solid: 'ball' } }, { pic: { kind: 'solid', solid: 'cylinder' } }], answer: 1, why: '一个球、一个圆柱，这样重复。球的后面是圆柱。' },
          { id: 'd2', type: 'choice', text: '接着摆什么？点一点。', pic: { kind: 'seq', solids: ['cube', 'ball', 'cylinder', 'cube', 'ball', 'cylinder'] }, options: [{ pic: { kind: 'solid', solid: 'cube' } }, { pic: { kind: 'solid', solid: 'ball' } }, { pic: { kind: 'solid', solid: 'cylinder' } }], answer: 0, why: '正方体、球、圆柱，三个一组重复。圆柱的后面又从正方体开始。' },
        ],
      },
      {
        name: '解决问题',
        items: [
          { id: 'e1', type: 'fill', text: '文文借给同学几本故事书？', pic: { kind: 'books' }, template: '#@#=#', accept: [['10', '−', '4', '6']], why: '一共 10 本，去掉还剩的 4 本，就是借出去的。' },
          { id: 'e2', type: 'fill', text: '车上现在有多少人？', pic: { kind: 'bus' }, template: '#@#@#=#', accept: [['7', '+', '2', '−', '3', '6'], ['7', '−', '3', '+', '2', '6']], why: '原来 7 人，前门上来 2 人，后门下去 3 人。' },
          { id: 'e3', type: 'fill', text: '数一数，填一填。数过的可以点一下，打个勾。', pic: { kind: 'solids' }, template: '长方体 # 个　正方体 # 个　圆柱 # 个　球 # 个', accept: [(['cuboid', 'cube', 'cylinder', 'ball'] as const).map((k) => String(countSolids(k)))], separate: true, why: '一种一种地数，数一个点一个，就不会漏掉。' },
          { id: 'e4', type: 'fill', text: `${RECAP}。正方体和球一共有几个？`, template: '#@#=#', accept: [['4', '+', '6', '10'], ['6', '+', '4', '10']], why: '“一共”就是把两种合起来，用加法。' },
          { id: 'e5', type: 'fill', text: `${RECAP}。再增加（ ）个圆柱，圆柱的个数就和长方体的个数一样多。`, template: '再增加 # 个\n#@#=#', accept: [['5', '8', '−', '3', '5']], why: '长方体比圆柱多几个，就再增加几个圆柱。' },
        ],
      },
    ],
  },
]

export const papersFor = (today: string) => MATH_PAPERS.filter((p) => p.from <= today && today <= p.to)

/** template 拆成文字和空；slot 是第几个空 */
export type Token = { text: string } | { slot: number; kind: 'n' | 'o' }
export function tokens(template: string): Token[] {
  let slot = 0
  return template.split(/([#@])/).filter(Boolean).map((t) => (t === '#' ? { slot: slot++, kind: 'n' } : t === '@' ? { slot: slot++, kind: 'o' } : { text: t }))
}
export const fillIn = (template: string, values: string[]) => {
  let i = 0
  return template.replace(/[#@]/g, () => values[i++] ?? '')
}
/** 列的算式本身算得对，只是没把要求的数放在等号后面（比如 4 + 6 = 10） */
export function trueButTurned(item: FillItem, values: string[]): boolean {
  if (!item.template.endsWith('#@#=#') || values.some((v) => !v)) return false
  return isTrue(fillIn('#@#=#', values.slice(-4)))
}
