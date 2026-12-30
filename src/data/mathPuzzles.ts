import { addDays, weekdayOf } from '../engine/taskDay'

/**
 * 每日数学思维题：上学日 2 道，周末 3 道，挂在“数学”任务上。
 *
 * 教学节奏（一周一个主题，10 个主题一轮）：
 * - 本周主题：周一入门（★）→ 周二、三加一步（★★）→ 周四、五换个问法（★★★）→ 周六挑战（★★★★）
 *   → 周日“当小老师”：做一道再把怎么想的讲给爸爸妈妈听。
 * - 每天再加复习：从前几周学过的主题里，挑最久没练的那个（间隔复习），难度 ★★–★★★★。
 *   第一周还没有学过的主题，复习位放简单的“热身”应用题。
 * - 一轮学完，第二轮起步就是 ★★，周五周六都是 ★★★★。
 * - 做过的题不会再出：同一种题、同样的数字（换个顺序也算）只出一次；她以前做过的“前面 7 人、后面 6 人”也不出。
 *
 * 三关：第一关自己做；本周主题做对了，第二关“换一个数”（同一道题只改一个数，看她会不会用同样的办法）；
 * 周日第三关“考考爸爸”：照着出一道题。复习题让她从两个主题里挑一个。
 * 提示按需要给：默认只有题目；点“给我一点提示”先给思考方向，再点给具体做法；答案和讲法在家长密码后面。
 * 她自己读题（读不懂再点听），用数字键答。
 * 数字都在 20 以内；答案由程序算出来，测试里再按题目文字重算一遍。
 * 人物：12/21 起换成她认识的小伙伴（KID_NAMES，只用小名），之前的题保持数学书里的淘气和笑笑；也可能是“你”。
 * 小伙伴是男是女不知道，题目里不用“他”“她”指一个人。
 */
export interface Puzzle {
  id: string
  /** 主题（THEMES 里的 id）和难度 1–4 */
  theme: string
  themeName: string
  level: number
  /** 本周主题 / 复习 / 热身 */
  role: 'focus' | 'review' | 'warmup' | 'challenge'
  /** 周日：做完要讲给爸爸妈妈听 */
  teach?: boolean
  /** 哪一种题（测试按它重算答案） */
  form: string
  text: string
  /** 数字题存成字符串，和选项题一样比较 */
  answer: string
  unit?: string
  /** 有选项时点选项，没有时用数字键 */
  options?: string[]
  /** 第一级提示：往哪个方向想（按主题） */
  idea: string
  /** 第二级提示：具体怎么做（画一画、摆一摆） */
  hint: string
  /** “看看怎么想”里的小图 */
  picture?: string
  /** 题目下面就把小图画出来（刚开始学的题：先看着图数） */
  show?: boolean
  /** 认钟表的题：画一个钟面（'7:00'、'8:30'） */
  clock?: string
  /** “看看怎么想”：一步一步 */
  explain: string
  /** 第二关：同一道题只改一个数（本周主题题才有） */
  twist?: Twist
  /** 复习题的另一个选择：两个主题让她挑一个 */
  alt?: Puzzle
}

/** 第二关：同一种题，只改了一个数 */
export interface Twist {
  form: string
  text: string
  answer: string
  unit?: string
  options?: string[]
  clock?: string
  explain: string
}

/** 第一周的周一（主题按周换）；从 12/15 开始出题 */
const WEEK0 = '2026-12-14'
export const PUZZLE_START = '2026-12-15'

type Body = Omit<Puzzle, 'id' | 'theme' | 'themeName' | 'level' | 'role' | 'teach' | 'idea' | 'twist' | 'alt'>
type Rng = { int: (lo: number, hi: number) => number; pick: <T>(xs: readonly T[]) => T; shuffle: <T>(xs: readonly T[]) => T[] }
type Make = (r: Rng) => Body

/** 每次抽的数记下来：第二关照着原题重放一遍，只换其中一个数 */
type Draw = { lo: number; hi: number; v: number; free: boolean }
type Replay = { draws: Draw[]; at: number; value: number }

function rngOf(seed: string, replay?: Replay): Rng & { draws: Draw[] } {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  let a = h >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const draws: Draw[] = []
  // free：题目里的数（int 抽的）；pick / shuffle 是选说法、排顺序，第二关不改
  const raw = (lo: number, hi: number, free: boolean) => {
    const i = draws.length
    const v = replay && i < replay.draws.length
      ? i === replay.at ? replay.value : Math.min(hi, Math.max(lo, replay.draws[i].v))
      : lo + Math.floor(next() * (hi - lo + 1))
    draws.push({ lo, hi, v, free })
    return v
  }
  const int = (lo: number, hi: number) => raw(lo, hi, true)
  const pick = <T,>(xs: readonly T[]) => xs[raw(0, xs.length - 1, false)]
  const shuffle = <T,>(xs: readonly T[]) => {
    const out = [...xs]
    for (let i = out.length - 1; i > 0; i--) {
      const j = raw(0, i, false)
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }
  return { int, pick, shuffle, draws }
}

const KIDS = ['笑笑', '淘气'] as const

/** 12/21 起题目里的人换成她认识的小伙伴（只用小名）。模板还写淘气、笑笑、小丽，出完题再按这张表换 */
export const KID_NAMES = ['蘑菇', '球球', '枝枝', 'Kiwi'] as const
export const KID_NAMES_FROM = '2026-12-21'
const TEMPLATE_KIDS = /淘气|笑笑|小丽/g
function renameKids<T>(x: T, names: readonly string[]): T {
  const to: Record<string, string> = { 淘气: names[0], 笑笑: names[1], 小丽: names[2] }
  const walk = (v: unknown): unknown =>
    typeof v === 'string' ? v.replace(TEMPLATE_KIDS, (m) => to[m]).replace(/([\u4e00-\u9fa5])(?=[A-Za-z])|([A-Za-z])(?=[\u4e00-\u9fa5])/g, '$1$2 ')
      : Array.isArray(v) ? v.map(walk)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, walk(w)]))
      : v
  return walk(x) as T
}
const times = (n: number, k: number) => Array(n).fill(k).join(' + ')
const row = (c: string, n: number) => c.repeat(n)
/** 年龄差的线段图：小的 ■×y；大的也是 ■×y，再多 □×d */
const twoBars = (young: string, old: string, y: number, d: number) => `${young} ${row('■', y)}\n${old} ${row('■', y)}${row('□', d)}`
/** 一个难度里有几种问法时，随机挑一种 */
const oneOf = (...makes: Make[]): Make => (r) => r.pick(makes)(r)

// ---------- 排队 ----------
const queue: Make[] = [
  (r) => {
    const who = r.pick(['你', ...KIDS]),
      self = who === '你' ? '你自己' : who
    const a = r.int(2, 9),
      b = r.int(2, 9)
    return {
      form: 'queue-front-back',
      text: `小朋友排队做操。${who}前面有 ${a} 人，后面有 ${b} 人。这一队一共有几人？`,
      answer: String(a + b + 1),
      unit: '人',
      hint: `画一画：用 ○ 画别人，用 ● 画${who}。别忘了${self}！`,
      picture: `${row('○', a)}●${row('○', b)}`,
      explain: `你画的圈可以分成三堆：前面 ${a} 个、${self} 1 个、后面 ${b} 个。不画也能算：${a} + 1 + ${b} = ${a + b + 1}（人）`,
    }
  },
  (r) => {
    const who = r.pick(KIDS),
      a = r.int(2, 9),
      b = r.int(2, 9)
    return {
      form: 'queue-rank',
      text: `小朋友排队上车。从前往后数，${who}是第 ${a} 个；从后往前数，${who}是第 ${b} 个。这一队一共有几人？`,
      answer: String(a + b - 1),
      unit: '人',
      hint: `画一画：从前往后画到第 ${a} 个涂黑，那是${who}；${who}从后往前数是第 ${b} 个，后面该画几个？`,
      picture: `${row('○', a - 1)}●${row('○', b - 1)}`,
      explain: `你画的圈可以分成三堆：${who}前面 ${a - 1} 个、${who} 1 个、后面 ${b - 1} 个。不画也能算：${a - 1} + 1 + ${b - 1} = ${a + b - 1}（人）。${who}从两头各数了一次，只能算一次。`,
    }
  },
  oneOf(
    (r) => {
      const who = r.pick(KIDS),
        n = r.int(7, 15),
        k = r.int(2, n - 2)
      return {
        form: 'queue-behind',
        text: `一队有 ${n} 个小朋友。从前往后数，${who}是第 ${k} 个。${who}后面有几人？`,
        answer: String(n - k),
        unit: '人',
        hint: `画 ${n} 个 ○，从前往后数到第 ${k} 个涂黑，再数它后面的。`,
        picture: `${row('○', k - 1)}●${row('○', n - k)}`,
        explain: `数到${who}一共 ${k} 人（${who}也算），剩下的都在后面：${n} − ${k} = ${n - k}（人）`,
      }
    },
    (r) => {
      const who = r.pick(['你', ...KIDS]),
        n = r.int(7, 15),
        a = r.int(2, n - 3)
      return {
        form: 'queue-ahead-behind',
        text: `一队有 ${n} 个小朋友，${who}前面有 ${a} 人。${who}后面有几人？`,
        answer: String(n - a - 1),
        unit: '人',
        hint: `画 ${n} 个 ○：先画前面 ${a} 个，再画${who === '你' ? '你' : who}，剩下的就在后面。`,
        picture: `${row('○', a)}●${row('○', n - a - 1)}`,
        explain: `一共 ${n} 人，去掉前面 ${a} 人，再去掉${who === '你' ? '你自己' : who} 1 人：${n} − ${a} − 1 = ${n - a - 1}（人）`,
      }
    },
    (r) => {
      const a = r.int(2, 5),
        b = r.int(a + 3, Math.min(a + 9, 15))
      return {
        form: 'queue-between',
        text: `小朋友排成一队。从前往后数，淘气是第 ${a} 个，笑笑是第 ${b} 个。他们两人中间有几人？`,
        answer: String(b - a - 1),
        unit: '人',
        hint: `画一画：画到第 ${b} 个，把第 ${a} 个和第 ${b} 个涂黑，数中间的 ○。`,
        picture: `${row('○', a - 1)}●${row('○', b - a - 1)}●`,
        explain: `${b} − ${a} = ${b - a}，这里面算上了笑笑，要减掉：${b - a} − 1 = ${b - a - 1}（人）`,
      }
    },
  ),
  oneOf(
    (r) => {
      const n = r.int(9, 15),
        a = r.int(2, 5),
        b = r.int(2, Math.min(5, n - a - 1))
      return {
        form: 'queue-two-ends',
        text: `一队有 ${n} 个小朋友。从前往后数，笑笑是第 ${a} 个；从后往前数，淘气是第 ${b} 个。笑笑和淘气中间有几人？`,
        answer: String(n - a - b),
        unit: '人',
        hint: `画 ${n} 个 ○：从前面数到第 ${a} 个涂黑，再从后面数到第 ${b} 个涂黑，数中间的。`,
        picture: `${row('○', a - 1)}●${row('○', n - a - b)}●${row('○', b - 1)}`,
        explain: `从前面数到笑笑用了 ${a} 人，从后面数到淘气用了 ${b} 人，剩下的就在中间：${n} − ${a} − ${b} = ${n - a - b}（人）`,
      }
    },
    (r) => {
      const who = r.pick(['你', ...KIDS]),
        a = r.int(2, 9),
        b = r.int(2, 9)
      return {
        form: 'queue-mixed',
        text: `小朋友排队。${who}前面有 ${a} 人；从后往前数，${who}是第 ${b} 个。这一队一共有几人？`,
        answer: String(a + b),
        unit: '人',
        hint: `小心：一个是“前面有几人”，一个是“是第几个”。画一画再数。`,
        picture: `${row('○', a)}●${row('○', b - 1)}`,
        explain: `从后往前数到${who === '你' ? '你' : who}是 ${b} 人（${who === '你' ? '你' : who}也算在里面），再加前面 ${a} 人：${a} + ${b} = ${a + b}（人）`,
      }
    },
  ),
]

// ---------- 钟表与时间 ----------
const time: Make[] = [
  (r) => {
    const a = r.int(1, 11),
      b = r.int(1, Math.min(3, 12 - a))
    const text = r.pick([
      `现在是 ${a} 时。再过 ${b} 小时是几时？`,
      `笑笑 ${a} 时开始搭积木，搭了 ${b} 小时。几时搭完？`,
      `淘气 ${a} 时出发去奶奶家，路上走了 ${b} 小时。几时到？`,
    ])
    return {
      form: 'time-add',
      text,
      answer: String(a + b),
      unit: '时',
      clock: `${a}:00`,
      hint: '看钟面：过 1 小时，时针往前走一个数。用手指拨一拨。',
      explain: `时针每过 1 小时走一个数：从 ${a} 往后数 ${b} 个，是 ${a + b} 时。`,
    }
  },
  oneOf(
    (r) => {
      const a = r.int(1, 11)
      return {
        form: 'time-half',
        text: r.pick([`现在是 ${a} 时半。再过半小时是几时？`, `笑笑 ${a} 时半起床，过了半小时出门。几时出门？`]),
        answer: String(a + 1),
        unit: '时',
        clock: `${a}:30`,
        hint: '看钟面：再过半小时，长长的分针走到哪里？',
        explain: `${a} 时半，时针在 ${a} 和 ${a + 1} 中间。再过半小时，分针走到 12，时针走到 ${a + 1}：是 ${a + 1} 时。`,
      }
    },
    (r) => {
      const a = r.int(1, 11)
      return {
        form: 'time-half-before',
        text: `现在是 ${a} 时半。半小时以前是几时？`,
        answer: String(a),
        unit: '时',
        clock: `${a}:30`,
        hint: '往回拨半小时：分针从 6 倒回到哪里？',
        explain: `分针从 6 倒着走半圈回到 12，时针回到 ${a}：是 ${a} 时。`,
      }
    },
    (r) => {
      const a = r.int(1, 11)
      return {
        form: 'time-whole-half',
        text: `现在是 ${a} 时。再过半小时是几时？`,
        answer: `${a} 时半`,
        options: [`${a} 时半`, `${a + 1} 时`, `${a + 1} 时半`],
        clock: `${a}:00`,
        hint: '半小时，分针只走半圈，从 12 走到 6。时针走到哪儿了？',
        explain: `分针从 12 走到 6 是半小时，时针走到 ${a} 和 ${a + 1} 中间：是 ${a} 时半。`,
      }
    },
  ),
  (r) => {
    const a = r.int(1, 10),
      b = r.int(a + 1, Math.min(a + 4, 12))
    const text = r.pick([
      `动画片 ${a} 时开始，${b} 时结束。一共演了几小时？`,
      `淘气 ${a} 时到公园玩，${b} 时回家。玩了几小时？`,
      `笑笑 ${a} 时开始画画，画到 ${b} 时。画了几小时？`,
    ])
    return {
      form: 'time-span',
      text,
      answer: String(b - a),
      unit: '小时',
      clock: `${a}:00`,
      hint: `从 ${a} 时数到 ${b} 时，时针走了几个数？`,
      explain: `时针从 ${a} 走到 ${b}，走了 ${b} − ${a} = ${b - a} 个数，就是 ${b - a} 小时。`,
    }
  },
  oneOf(
    (r) => {
      const a = r.int(1, 9)
      const [who, what] = r.pick([['笑笑', '写作业'], ['淘气', '看书'], ['笑笑', '练琴']] as const)
      return {
        form: 'time-half-add',
        text: `${who} ${a} 时半开始${what}，${what.slice(-1) === '书' ? '看' : what.slice(0, 1)}了 1 小时。几时结束？`,
        answer: `${a + 1} 时半`,
        options: [`${a + 1} 时`, `${a + 1} 时半`, `${a + 2} 时`],
        clock: `${a}:30`,
        hint: '过 1 小时，分针转一整圈回到原来的地方，时针走一个数。',
        explain: `${a} 时半过 1 小时，分针还指着 6，时针从 ${a} 和 ${a + 1} 中间走到 ${a + 1} 和 ${a + 2} 中间：是 ${a + 1} 时半。`,
      }
    },
    (r) => {
      const a = r.int(4, 12),
        b = r.int(1, 3)
      return {
        form: 'time-before',
        text: r.pick([`现在是 ${a} 时。${b} 小时以前是几时？`, `淘气 ${a} 时到家，路上走了 ${b} 小时。淘气几时出发的？`]),
        answer: String(a - b),
        unit: '时',
        clock: `${a}:00`,
        hint: '以前就是往回拨：时针倒着走。',
        explain: `时针往回走 ${b} 个数：${a} − ${b} = ${a - b}，是 ${a - b} 时。`,
      }
    },
  ),
]

// ---------- 找规律 ----------
const CYCLE_SETS = [['🍎', '🍌', '🍇'], ['🐱', '🐶', '🐰'], ['🔴', '🔵', '🟡'], ['🌸', '🍀', '🌻']]
const CYCLE_UNITS = [[0, 1, 1], [0, 0, 1], [0, 1, 2], [0, 1]]
const seqPuzzle = (form: string, seq: number[], next: number, how: string): Body => ({
  form,
  text: `找规律，括号里填几？\n${seq.join('，')}，（ ）`,
  answer: String(next),
  hint: '看一看：后一个比前一个多几？还是少几？在两个数中间写一写。',
  explain: how,
})
const pattern: Make[] = [
  (r) => {
    const d = r.pick([1, 2]),
      s = r.int(1, 20 - 4 * d)
    const seq = [0, 1, 2, 3].map((i) => s + i * d)
    return seqPuzzle('pattern-up', seq, s + 4 * d, `每次多 ${d}：${seq[3]} + ${d} = ${s + 4 * d}`)
  },
  (r) => {
    // ★ 是每次多 1、多 2；这里多 2、3、4，或者往下少
    const d = r.pick([1, 2, 3, 4]),
      down = d === 1 ? true : r.pick([false, true])
    const s = down ? r.int(4 * d + 1, 20) : r.int(1, 20 - 4 * d)
    const seq = [0, 1, 2, 3].map((i) => s + (down ? -1 : 1) * i * d)
    const next = s + (down ? -1 : 1) * 4 * d
    return seqPuzzle('pattern-step', seq, next, `每次${down ? '少' : '多'} ${d}：${seq[3]} ${down ? '−' : '+'} ${d} = ${next}`)
  },
  (r) => {
    const set = r.pick(CYCLE_SETS),
      unit = r.pick(CYCLE_UNITS).map((i) => set[i])
    const n = r.int(8, 15)
    const shown = Array.from({ length: 7 }, (_, i) => unit[i % unit.length]).join('')
    const ans = unit[(n - 1) % unit.length]
    return {
      form: 'pattern-cycle',
      text: `照这样排下去：\n${shown}……\n第 ${n} 个是什么？`,
      answer: ans,
      options: [...new Set(unit)],
      hint: `先圈出重复的一组（几个一组？），再接着画，一个一个数到第 ${n} 个。`,
      picture: Array.from({ length: n }, (_, i) => unit[i % unit.length]).join(''),
      explain: `${unit.length} 个一组：${unit.join('')}。一组一组往下排，第 ${n} 个是 ${ans}。`,
    }
  },
  oneOf(
    (r) => {
      const s = r.int(1, 5)
      const seq = [0, 1, 3, 6, 10].map((x) => s + x)
      return seqPuzzle('pattern-grow', seq, s + 15, `多的越来越多：多 1、多 2、多 3、多 4，下一个多 5：${seq[4]} + 5 = ${s + 15}`)
    },
    (r) => {
      // dn 是负数时是“先多 u、再多 −dn”（多 1、多 2 交替）
      const [u, dn] = r.pick([[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [4, 3], [1, -2], [2, -1], [1, -3]] as const)
      const s = r.int(1, 20 - (3 * u - 2 * dn))
      const seq = [0, u, u - dn, 2 * u - dn, 2 * u - 2 * dn].map((x) => s + x)
      const next = s + 3 * u - 2 * dn
      return seqPuzzle('pattern-zigzag', seq, next, `先多 ${u}、再${dn > 0 ? `少 ${dn}` : `多 ${-dn}`}，一直这样：${seq[4]} + ${u} = ${next}`)
    },
  ),
]

// ---------- 比多少 ----------
const TREATS = [['颗', '糖', '🍬'], ['块', '饼干', '🍪'], ['个', '草莓', '🍓']] as const
const compareQty: Make[] = [
  (r) => {
    const a = r.int(8, 18),
      b = r.int(3, a - 2)
    const less = r.pick([false, true])
    return {
      form: 'cmp-diff',
      text: less ? `笑笑有 ${a} 朵花，淘气有 ${b} 朵花。淘气比笑笑少几朵？` : `笑笑有 ${a} 朵花，淘气有 ${b} 朵花。笑笑比淘气多几朵？`,
      answer: String(a - b),
      unit: '朵',
      hint: '一个对一个排两行，多出来的（少掉的）就是答案。',
      picture: `笑笑 ${row('🌼', a)}\n淘气 ${row('🌼', b)}`,
      explain: `一个对一个比，${a} − ${b} = ${a - b}（朵）`,
    }
  },
  oneOf(
    (r) => {
      const b = r.int(3, 12),
        d = r.int(2, Math.min(8, 20 - b))
      return {
        form: 'cmp-more',
        text: `笑笑有 ${b} 个气球，淘气比笑笑多 ${d} 个。淘气有几个气球？`,
        answer: String(b + d),
        unit: '个',
        hint: '“淘气比笑笑多”：淘气有笑笑那么多，还要再多一些。',
        picture: `笑笑 ${row('🎈', b)}\n淘气 ${row('🎈', b)}${row('🎈', d)}`,
        explain: `淘气有和笑笑一样多的 ${b} 个，再多 ${d} 个：${b} + ${d} = ${b + d}（个）`,
      }
    },
    (r) => {
      const a = r.int(8, 18),
        d = r.int(2, a - 3)
      return {
        form: 'cmp-less',
        text: `笑笑有 ${a} 个气球，淘气比笑笑少 ${d} 个。淘气有几个气球？`,
        answer: String(a - d),
        unit: '个',
        hint: '“淘气比笑笑少”：淘气没有笑笑那么多，要去掉一些。',
        picture: `笑笑 ${row('🎈', a)}\n淘气 ${row('🎈', a - d)}`,
        explain: `从笑笑的 ${a} 个里去掉 ${d} 个，就是淘气的：${a} − ${d} = ${a - d}（个）`,
      }
    },
  ),
  (r) => {
    const d = 2 * r.int(1, 5),
      b = r.int(2, 20 - d),
      a = b + d
    const [u, thing, e] = r.pick(TREATS)
    return {
      form: 'even-up',
      text: `淘气有 ${a} ${u}${thing}，笑笑有 ${b} ${u}${thing}。淘气给笑笑几${u}，两人的${thing}就一样多？`,
      answer: String(d / 2),
      unit: u,
      hint: `用小东西摆一摆：淘气先给 1 ${u}，比一比；再给 1 ${u}，再比一比。`,
      picture: `淘气 ${row(e, a)}\n笑笑 ${row(e, b)}`,
      explain: `淘气比笑笑多 ${d} ${u}。多出来的分成两半，一半给笑笑：${d} 的一半是 ${d / 2}。给完两人都是 ${b + d / 2} ${u}。`,
    }
  },
  (r) => {
    const n = 2 * r.int(5, 10),
      k = r.int(1, n / 2 - 2)
    const [u, thing, e] = r.pick(TREATS)
    return {
      form: 'even-up-total',
      text: `淘气和笑笑一共有 ${n} ${u}${thing}。淘气给了笑笑 ${k} ${u}以后，两人一样多。原来淘气有几${u}？`,
      answer: String(n / 2 + k),
      unit: u,
      hint: '倒着想：最后两人一样多，每人几个？淘气给出去之前呢？',
      picture: `最后：淘气 ${row(e, n / 2)}  笑笑 ${row(e, n / 2)}`,
      explain: `最后一样多，每人是 ${n} 的一半：${n / 2} ${u}。淘气给出去 ${k} ${u}才剩 ${n / 2} ${u}，原来有 ${n / 2} + ${k} = ${n / 2 + k}（${u}）`,
    }
  },
]

// ---------- 间隔 ----------
const gap: Make[] = [
  (r) => {
    const n = r.int(4, 12)
    const [thing, measure, mid, u, e1, e2] = r.pick([
      ['棵树', '棵', '一盆花', '盆', '🌳', '🌸'],
      ['盏路灯', '盏', '一把长椅', '把', '💡', '🪑'],
    ] as const)
    return {
      form: 'gap-trees',
      text: `路边有一排${thing.slice(1)}，一共 ${n} ${thing.slice(0, 1)}。每两${measure}中间放${mid}。一共要放几${u}？`,
      answer: String(n - 1),
      unit: u,
      hint: `画 ${n} 个，在每两个中间画一个，数一数中间的。`,
      picture: Array(n).fill(e1).join(e2),
      explain: `${n} ${measure}排成一排，中间的空比它们少 1 个：${n} − 1 = ${n - 1}（${u}）`,
    }
  },
  oneOf(
    (r) => {
      const n = r.int(2, 12)
      const thing = r.pick(['一根绳子', '一张长纸条'])
      return {
        form: 'gap-rope',
        text: `${thing}，剪 ${n} 刀，能剪成几段？`,
        answer: String(n + 1),
        unit: '段',
        hint: `画一条长线，在上面画 ${n} 刀，数一数有几段。`,
        picture: Array(n + 1).fill('━━').join('✂️'),
        explain: `剪 1 刀是 2 段，每多剪 1 刀就多 1 段：${n} + 1 = ${n + 1}（段）`,
      }
    },
    (r) => {
      const m = r.int(3, 12)
      return {
        form: 'gap-saw',
        text: `把一根木头锯成 ${m} 段，要锯几次？`,
        answer: String(m - 1),
        unit: '次',
        hint: `画一根木头，分成 ${m} 段，数一数中间有几个刀口。`,
        picture: Array(m).fill('🪵').join('🪚'),
        explain: `${m} 段中间有 ${m - 1} 个刀口，锯 1 次是一个刀口：${m} − 1 = ${m - 1}（次）`,
      }
    },
    (r) => {
      const n = r.int(2, 11)
      return {
        form: 'gap-saw-count',
        text: `一根木头锯了 ${n} 次，锯成了几段？`,
        answer: String(n + 1),
        unit: '段',
        hint: `画一根木头，画 ${n} 个刀口，数一数有几段。`,
        picture: Array(n + 1).fill('🪵').join('🪚'),
        explain: `锯 1 次是 2 段，每多锯 1 次多 1 段：${n} + 1 = ${n + 1}（段）`,
      }
    },
  ),
  oneOf(
    (r) => {
      const who = r.pick(KIDS),
        n = r.int(3, 12)
      return {
        form: 'gap-stairs',
        text: `${who}家住在 ${n} 楼。${who}从 1 楼走上去，要走几层楼梯？`,
        answer: String(n - 1),
        unit: '层',
        hint: '从 1 楼走到 2 楼是 1 层。画一画，一层一层往上数。',
        picture: Array.from({ length: n }, (_, i) => `${i + 1}楼`).join(' ⬆ '),
        explain: `1 楼不用走。1 楼到 2 楼是 1 层……到 ${n} 楼一共 ${n} − 1 = ${n - 1}（层）`,
      }
    },
    (r) => {
      const who = r.pick(KIDS),
        a = r.int(2, 5),
        b = r.int(a + 2, 12)
      return {
        form: 'gap-stairs-ab',
        text: `${who}从 ${a} 楼走到 ${b} 楼，要走几层楼梯？`,
        answer: String(b - a),
        unit: '层',
        hint: `从 ${a} 楼开始，一层一层往上数到 ${b} 楼。`,
        picture: Array.from({ length: b - a + 1 }, (_, i) => `${a + i}楼`).join(' ⬆ '),
        explain: `${a} 楼不用走，${a} 楼到 ${a + 1} 楼是 1 层……${b} − ${a} = ${b - a}（层）`,
      }
    },
    (r) => {
      const k = r.int(1, 3),
        n = r.int(3, Math.min(20, Math.floor(20 / k) + 1))
      return {
        form: 'gap-flags',
        text: `操场边插了一排旗，一共 ${n} 面。每两面旗中间站 ${k} 个小朋友。一共站了几个小朋友？`,
        answer: String(k * (n - 1)),
        unit: '个',
        hint: '先数有几个“中间”，再想每个中间站几个。',
        picture: Array(n).fill('🚩').join(row('🧒', k)),
        explain: `${n} 面旗中间有 ${n - 1} 个空，每个空 ${k} 人：${times(n - 1, k)} = ${k * (n - 1)}（个）`,
      }
    },
  ),
  oneOf(
    (r) => {
      const n = r.int(5, 20)
      const text = r.pick([
        `圆形花坛一圈种了 ${n} 棵树，每两棵树中间放一盆花。一共放几盆花？`,
        `小朋友手拉手围成一个圆圈，一共 ${n} 人。每两人中间放一个皮球。一共放几个皮球？`,
        `圆桌一圈放了 ${n} 把椅子，每两把椅子中间放一个杯子。一共放几个杯子？`,
      ])
      return {
        form: 'gap-circle',
        text,
        answer: String(n),
        unit: text.includes('花坛') ? '盆' : '个',
        hint: '小心：围成一圈时，最后一个和第一个也挨着！画一个圈试试。',
        explain: `排成一排时，中间的比两边的少 1；围成一圈，最后一个和第一个中间也有一个空，所以一样多：${n}。`,
      }
    },
    (r) => {
      const t = r.int(2, 3),
        m = r.int(3, Math.floor(20 / t) + 1)
      return {
        form: 'gap-saw-time',
        text: `锯断一次要 ${t} 分钟。把一根木头锯成 ${m} 段，一共要几分钟？`,
        answer: String(t * (m - 1)),
        unit: '分钟',
        hint: `先想：锯成 ${m} 段要锯几次？再算时间。`,
        picture: Array(m).fill('🪵').join('🪚'),
        explain: `锯成 ${m} 段要锯 ${m - 1} 次，每次 ${t} 分钟：${times(m - 1, t)} = ${t * (m - 1)}（分钟）`,
      }
    },
  ),
]

// ---------- 推理 ----------
const ANIMALS = ['小兔', '小猫', '小狗', '小鸭'] as const
const RELATIONS = [
  ['高', '矮', (p: string, q: string) => `${p}比${q}高`],
  ['重', '轻', (p: string, q: string) => `${p}比${q}重`],
  ['快', '慢', (p: string, q: string) => `${p}跑得比${q}快`],
] as const
const rank = (count: 3 | 4, form: string): Make => (r) => {
  const names = r.shuffle(ANIMALS.slice(0, count))
  const [big, small, say] = r.pick(RELATIONS)
  const facts = r.shuffle(names.slice(1).map((n, i) => say(names[i], n)))
  const most = r.pick([true, false])
  const ans = most ? names[0] : names[count - 1]
  return {
    form,
    text: `${facts.join('，')}。谁最${most ? big : small}？`,
    answer: ans,
    options: [...ANIMALS.slice(0, count)],
    hint: `排一排：把它们从最${big}排到最${small}，一句一句往里放。`,
    explain: `从最${big}排到最${small}：${names.join('、')}。最${most ? big : small}的是${ans}。`,
  }
}
const logic: Make[] = [
  rank(3, 'logic-rank3'),
  oneOf(
    (r) => {
      const n = r.int(2, 9)
      return {
        form: 'logic-same',
        text: `□ + □ = ${2 * n}，两个□里是同一个数。□是几？`,
        answer: String(n),
        hint: '从小的数开始试：1 + 1 = 2，2 + 2 = 4……',
        explain: `同一个数加两次等于 ${2 * n}：${n} + ${n} = ${2 * n}，所以□是 ${n}。`,
      }
    },
    (r) => {
      const a = r.int(3, 9),
        s = r.int(a + 2, 20)
      return {
        form: 'logic-add',
        text: `一个数加上 ${a} 等于 ${s}。这个数是几？`,
        answer: String(s - a),
        hint: `想一想：几加 ${a} 得 ${s}？可以用减法。`,
        explain: `${s} − ${a} = ${s - a}。验一验：${s - a} + ${a} = ${s}，对了。`,
      }
    },
  ),
  rank(4, 'logic-rank4'),
  (r) => {
    const t = r.int(2, 8),
      c = r.int(1, Math.min(9, 20 - t))
    return {
      form: 'logic-symbols',
      text: `△ + △ = ${2 * t}，△ + ○ = ${t + c}。○ 是几？`,
      answer: String(c),
      hint: '先从第一句算出 △ 是几，再放进第二句。',
      explain: `△ + △ = ${2 * t}，所以 △ = ${t}；${t} + ○ = ${t + c}，所以 ○ = ${t + c} − ${t} = ${c}。`,
    }
  },
]

// ---------- 两步应用题 ----------
const THINGS = [['本', '书', '📕'], ['个', '苹果', '🍎'], ['个', '气球', '🎈']] as const
const story: Make[] = [
  (r) => {
    const a = r.int(6, 15),
      b = r.int(2, a - 2),
      c = r.int(1, 6)
    return {
      form: 'story-bus',
      text: `公交车上有 ${a} 人。到站后下去 ${b} 人，又上来 ${c} 人。现在车上有几人？`,
      answer: String(a - b + c),
      unit: '人',
      hint: '下去是变多还是变少？上来呢？一步一步算。',
      explain: `下去 ${b} 人：${a} − ${b} = ${a - b}；又上来 ${c} 人：${a - b} + ${c} = ${a - b + c}（人）`,
    }
  },
  oneOf(
    (r) => {
      const a = r.int(3, 9),
        b = r.int(1, Math.min(5, 20 - 2 * a))
      const [u, thing, e] = r.pick(THINGS)
      return {
        form: 'story-more-sum',
        text: `淘气有 ${a} ${u}${thing}，笑笑比淘气多 ${b} ${u}。两人一共有几${u}${thing}？`,
        answer: String(2 * a + b),
        unit: u,
        hint: '先算笑笑有几个，再算两人一共有几个。',
        picture: `淘气 ${row(e, a)}\n笑笑 ${row(e, a + b)}`,
        explain: `先算笑笑：${a} + ${b} = ${a + b}（${u}）；再算一共：${a} + ${a + b} = ${2 * a + b}（${u}）`,
      }
    },
    (r) => {
      const a = r.int(4, 10),
        b = r.int(1, a - 2)
      const [u, thing, e] = r.pick(THINGS)
      return {
        form: 'story-less-sum',
        text: `淘气有 ${a} ${u}${thing}，笑笑比淘气少 ${b} ${u}。两人一共有几${u}${thing}？`,
        answer: String(2 * a - b),
        unit: u,
        hint: '先算笑笑有几个（比淘气少，要减），再算两人一共。',
        picture: `淘气 ${row(e, a)}\n笑笑 ${row(e, a - b)}`,
        explain: `先算笑笑：${a} − ${b} = ${a - b}（${u}）；再算一共：${a} + ${a - b} = ${2 * a - b}（${u}）`,
      }
    },
  ),
  (r) => {
    const x = r.int(5, 15),
      a = r.int(1, x - 1),
      b = r.int(1, Math.min(6, 20 - x + a))
    const c = x - a + b
    return {
      form: 'story-back',
      text: `笑笑有一些糖，吃了 ${a} 颗，妈妈又给了 ${b} 颗，现在有 ${c} 颗。笑笑原来有几颗？`,
      answer: String(x),
      unit: '颗',
      hint: '倒着想：先把妈妈给的拿回去，再把吃掉的放回来。',
      explain: `倒着算：${c} − ${b} = ${c - b}（妈妈给之前），${c - b} + ${a} = ${x}（吃之前）。原来有 ${x} 颗。`,
    }
  },
  oneOf(
    (r) => {
      const a = r.int(2, 6),
        b = r.int(a + 3, a + 10)
      return {
        form: 'story-pages',
        text: `笑笑看一本书，从第 ${a} 页看到第 ${b} 页。一共看了几页？`,
        answer: String(b - a + 1),
        unit: '页',
        hint: `一页一页数：第 ${a} 页、第 ${a + 1} 页……第 ${a} 页和第 ${b} 页都要算。`,
        picture: Array.from({ length: b - a + 1 }, (_, i) => a + i).join(' '),
        explain: `${b} − ${a} = ${b - a}，这样少算了第 ${a} 页，再加 1：${b - a} + 1 = ${b - a + 1}（页）`,
      }
    },
    (r) => {
      const n = r.int(12, 20),
        a = r.int(2, 7),
        b = r.int(2, Math.min(7, n - a - 1))
      return {
        form: 'story-left',
        text: `一本书有 ${n} 页。笑笑第一天看了 ${a} 页，第二天看了 ${b} 页。还剩几页没看？`,
        answer: String(n - a - b),
        unit: '页',
        hint: '先算两天一共看了几页，或者一天一天减。',
        explain: `${n} − ${a} = ${n - a}，${n - a} − ${b} = ${n - a - b}（页）。也可以先算 ${a} + ${b} = ${a + b}，${n} − ${a + b} = ${n - a - b}。`,
      }
    },
  ),
]

// ---------- 分组与换算 ----------
const LEGS = [['小鸡', '小兔', '🐔', '🐰'], ['小鸭', '小狗', '🦆', '🐶'], ['小鸟', '小猫', '🐦', '🐱']] as const
const group: Make[] = [
  (r) => {
    const k = r.pick([2, 3, 4, 5]),
      m = r.int(2, Math.min(5, Math.floor(20 / k))),
      n = k * m
    const [text, u, e] = r.pick([
      [`有 ${n} 个桃子，每只小猴分 ${k} 个。可以分给几只小猴？`, '只', '🍑'],
      [`有 ${n} 块饼干，每个小朋友分 ${k} 块。可以分给几个小朋友？`, '个', '🍪'],
      [`有 ${n} 朵花，每个花瓶插 ${k} 朵。可以插满几个花瓶？`, '个', '🌷'],
    ] as const)
    return {
      form: 'group-share',
      text,
      answer: String(m),
      unit: u,
      hint: `画 ${n} 个，${k} 个圈一圈，数一数有几个圈。`,
      picture: Array(m).fill(`(${row(e, k)})`).join(' '),
      explain: `${k} 个一份：${times(m, k)} = ${n}，一共 ${m} 份。`,
    }
  },
  (r) => {
    const c = r.int(1, 4),
      b = r.int(1, 3)
    const [two, four, e2, e4] = r.pick(LEGS)
    return {
      form: 'group-legs',
      text: `院子里有 ${c} 只${two}和 ${b} 只${four}。它们一共有几条腿？`,
      answer: String(2 * c + 4 * b),
      unit: '条',
      hint: `${two}有几条腿？${four}有几条腿？画一画，一条一条数。`,
      picture: `${row(e2, c)} ${row(e4, b)}`,
      explain: `${two} 2 条腿：${times(c, 2)} = ${2 * c}；${four} 4 条腿：${times(b, 4)} = ${4 * b}；一共 ${2 * c} + ${4 * b} = ${2 * c + 4 * b}（条）`,
    }
  },
  (r) => {
    const a = r.int(2, 5),
      b = r.int(2, Math.min(5, Math.floor(20 / a)))
    const trade = r.pick([true, false])
    return {
      form: 'group-exchange',
      text: trade
        ? `1 个苹果🍎 能换 ${a} 根香蕉🍌，1 根香蕉🍌 能换 ${b} 颗樱桃🍒。1 个苹果🍎 能换几颗樱桃🍒？`
        : `1 个西瓜🍉 和 ${a} 个苹果🍎 一样重，1 个苹果🍎 和 ${b} 个草莓🍓 一样重。1 个西瓜🍉 和几个草莓🍓 一样重？`,
      answer: String(a * b),
      unit: trade ? '颗' : '个',
      hint: trade ? '先把苹果换成香蕉，再把每根香蕉换成樱桃，画一画。' : '先把西瓜换成苹果，再把每个苹果换成草莓，画一画。',
      picture: trade ? `🍎 = ${row('🍌', a)}\n= ${Array(a).fill(row('🍒', b)).join(' ')}` : `🍉 = ${row('🍎', a)}\n= ${Array(a).fill(row('🍓', b)).join(' ')}`,
      explain: `1 个换成 ${a} 个，每个再换成 ${b} 个：${times(a, b)} = ${a * b}（${trade ? '颗' : '个'}）`,
    }
  },
  (r) => {
    const n = r.int(2, 6),
      b = r.int(1, Math.min(n - 1, (20 - 2 * n) / 2)),
      m = 2 * n + 2 * b
    const [two, four, e2, e4] = r.pick(LEGS)
    const askFour = r.pick([true, false])
    return {
      form: 'group-chicken-rabbit',
      text: `笼子里有${two}和${four}，一共 ${n} 只，一共有 ${m} 条腿。${askFour ? four : two}有几只？`,
      answer: String(askFour ? b : n - b),
      unit: '只',
      hint: `先把它们都画成${two}（2 条腿），再看还多出几条腿，每 2 条给一只变成${four}。`,
      picture: `${row(e2, n - b)}${row(e4, b)}`,
      explain: `如果都是${two}：${times(n, 2)} = ${2 * n} 条腿，还多 ${m} − ${2 * n} = ${m - 2 * n} 条。${four}比${two}多 2 条腿，${m - 2 * n} 条是 ${b} 个 2，所以${four}有 ${b} 只${askFour ? '' : `，${two}有 ${n} − ${b} = ${n - b} 只`}。`,
    }
  },
]

// ---------- 有序思考 ----------
const order: Make[] = [
  (r) => {
    const a = r.int(2, 4),
      b = r.int(2, 4)
    const [x, y, way, ex, ey] = r.pick([
      ['件上衣', '条裙子', '穿法', '👚', '👗'],
      ['顶帽子', '条围巾', '戴法', '👒', '🧣'],
      ['种面包', '种饮料', '早餐吃法', '🍞', '🥛'],
    ] as const)
    return {
      form: 'order-outfits',
      text: `笑笑有 ${a} ${x}、${b} ${y}。${x.slice(1)}和${y.slice(1)}各选一样配在一起，一共有几种${way}？`,
      answer: String(a * b),
      unit: '种',
      hint: `先拿第 1 ${x.slice(0, 1)}${x.slice(1)}，配一配有几种；再拿第 2 ${x.slice(0, 1)}……`,
      picture: `${row(ex, a)}  ${row(ey, b)}`,
      explain: `每${x.slice(0, 1)}${x.slice(1)}都能配 ${b} ${y}：${times(a, b)} = ${a * b}（种）`,
    }
  },
  oneOf(
    (r) => {
      const n = r.pick([3, 4, 5, 6])
      const pets = ['🐰', '🐱', '🐶', '🐥', '🐼', '🐸'].slice(0, n)
      const pairs = pets.flatMap((p, i) => pets.slice(i + 1).map((q) => p + q))
      const [act, ask, u] = r.pick([['握一次手', '握了几次手', '次'], ['拍一张合影', '拍了几张合影', '张']] as const)
      return {
        form: 'order-handshake',
        text: `${n} 个好朋友见面了，每两个人都${act}。一共${ask}？`,
        answer: String(pairs.length),
        unit: u,
        hint: '画几个小人，两个两个连一条线，不重复，数一数线。',
        picture: pairs.join('  '),
        explain: `第 1 个和后面的每个人一次，第 2 个再和后面的每个人一次……：${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${pairs.length}（${u}）`,
      }
    },
    (r) => {
      const n = r.int(3, 6)
      const games = (n * (n - 1)) / 2
      return {
        form: 'order-games',
        text: `${n} 个小队比赛跳绳，每两队都要比一场。一共要比几场？`,
        answer: String(games),
        unit: '场',
        hint: '给小队编号，1 号和每个队比，2 号再和后面的比……不重复。',
        explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${games}（场）`,
      }
    },
    (r) => {
      const n = r.pick([3, 4, 5])
      const [text, u] = r.pick([
        [`${n} 个好朋友，每个人都给另外每个人送一张贺卡。一共送了几张贺卡？`, '张'],
        [`${n} 个好朋友，每个人都给另外每个人打一个电话。一共打了几个电话？`, '个'],
      ] as const)
      return {
        form: 'order-cards',
        text,
        answer: String(n * (n - 1)),
        unit: u,
        hint: `每个人要送给几个人？有 ${n} 个人在送。`,
        explain: `每人给另外 ${n - 1} 个人，${n} 个人都要：${times(n, n - 1)} = ${n * (n - 1)}（${u}）。和握手不一样：你给我、我给你算两${u}。`,
      }
    },
  ),
  (r) => {
    const a = r.int(2, 5),
      b = r.int(2, Math.min(5, Math.floor(20 / a)))
    const [from, mid, to] = r.pick([
      ['家', '公园', '学校'],
      ['家', '超市', '奶奶家'],
      ['学校', '图书馆', '游泳馆'],
      ['小兔家', '小河', '森林'],
      ['动物园门口', '熊猫馆', '猴山'],
    ] as const)
    return {
      form: 'order-routes',
      text: `从${from}到${mid}有 ${a} 条路，从${mid}到${to}有 ${b} 条路。从${from}经过${mid}到${to}，一共有几种走法？`,
      answer: String(a * b),
      unit: '种',
      hint: `先走第 1 条路到${mid}，再到${to}有几种？换第 2 条路呢？`,
      explain: `每条到${mid}的路，后面都有 ${b} 种走法：${times(a, b)} = ${a * b}（种）`,
    }
  },
  (r) => {
    const n = r.int(5, 20)
    const ways = Array.from({ length: Math.floor(n / 2) }, (_, i) => `${i + 1} 和 ${n - i - 1}`)
    const thing = r.pick(['个苹果', '颗小球', '块糖'])
    return {
      form: 'order-split',
      text: `把 ${n} ${thing}分成两堆，每堆至少 1 ${thing.slice(0, 1)}（两堆换个位置算同一种）。一共有几种分法？`,
      answer: String(ways.length),
      unit: '种',
      hint: '按顺序来：第一堆放 1 个，第二堆几个？第一堆放 2 个呢？放到两堆差不多一样时就停。',
      explain: `按顺序列出来：${ways.join('、')}，一共 ${ways.length} 种。再往下就和前面重复了。`,
    }
  },
]

// ---------- 年龄 ----------
const age: Make[] = [
  (r) => {
    const a = r.int(7, 12),
      b = r.int(2, a - 2),
      n = r.int(2, 5)
    return {
      form: 'age-gap',
      text: `淘气今年 ${a} 岁，弟弟今年 ${b} 岁。${n} 年以后，淘气比弟弟大几岁？`,
      answer: String(a - b),
      unit: '岁',
      hint: '想一想：过 1 年，淘气长几岁？弟弟长几岁？',
      explain: `每过 1 年，两个人都长 1 岁，差的岁数一直不变：${a} − ${b} = ${a - b}（岁）。${n} 年以后还是大 ${a - b} 岁。`,
    }
  },
  (r) => {
    const b = r.int(5, 9),
      d = r.int(1, 3),
      n = r.int(2, 5)
    return {
      form: 'age-future',
      text: `笑笑今年 ${b} 岁，淘气比笑笑大 ${d} 岁。${n} 年以后，淘气几岁？`,
      answer: String(b + d + n),
      unit: '岁',
      hint: '先算淘气今年几岁，再往后加。',
      explain: `淘气今年 ${b} + ${d} = ${b + d}（岁），${n} 年以后 ${b + d} + ${n} = ${b + d + n}（岁）`,
    }
  },
  (r) => {
    const d = r.int(2, 5),
      t = r.int(d + 3, 15)
    const [old, young] = r.pick([['哥哥', '淘气'], ['姐姐', '笑笑'], ['大熊', '小熊']] as const)
    return {
      form: 'age-when',
      text: `${old}比${young}大 ${d} 岁。${old} ${t} 岁的时候，${young}几岁？`,
      answer: String(t - d),
      unit: '岁',
      hint: '两个人差几岁，什么时候都一样。',
      explain: `${young}总是比${old}小 ${d} 岁：${t} − ${d} = ${t - d}（岁）`,
    }
  },
  oneOf(
    (r) => {
      const s = r.int(8, 16),
        n = r.int(1, Math.min(3, Math.floor((20 - s) / 2)))
      return {
        form: 'age-sum',
        text: `${r.pick(['淘气和笑笑', '姐姐和妹妹', '小兔和小熊'])}今年一共 ${s} 岁。${n} 年以后，两人一共几岁？`,
        answer: String(s + 2 * n),
        unit: '岁',
        hint: '过 1 年，两个人各长 1 岁，一共长几岁？',
        explain: `每过 1 年两人一共长 2 岁，${n} 年长 ${times(n, 2)} = ${2 * n} 岁：${s} + ${2 * n} = ${s + 2 * n}（岁）`,
      }
    },
    (r) => {
      const s = r.int(10, 20),
        n = r.int(1, 3)
      return {
        form: 'age-sum-back',
        text: `${r.pick(['淘气和笑笑', '姐姐和妹妹', '小兔和小熊'])}今年一共 ${s} 岁。${n} 年以前，两人一共几岁？`,
        answer: String(s - 2 * n),
        unit: '岁',
        hint: '往回想：1 年以前，两个人各小 1 岁，一共小几岁？',
        explain: `每往回 1 年两人一共小 2 岁，${n} 年小 ${times(n, 2)} = ${2 * n} 岁：${s} − ${2 * n} = ${s - 2 * n}（岁）`,
      }
    },
  ),
]

// ---------- 12/16 加的更难的题（她说太简单）：放在 ★★★ / ★★★★，和原来的问法轮着出 ----------
const twoSides: Make = (r) => {
  const n = r.int(3, 11)
  return {
    form: 'gap-two-sides',
    text: r.pick([
      `小路两边各种了一排树，每边 ${n} 棵。每两棵树中间放一盆花。一共放几盆花？`,
      `大街两边各有一排路灯，每边 ${n} 盏。每两盏路灯中间放一盆花。一共放几盆花？`,
    ]),
    answer: String(2 * (n - 1)),
    unit: '盆',
    hint: `先算一边：${n} 棵树中间有几个空？再想两边。`,
    explain: `一边 ${n} 棵树，中间放 ${n} − 1 = ${n - 1} 盆；两边：${n - 1} + ${n - 1} = ${2 * (n - 1)}（盆）`,
  }
}
const bell: Make = (r) => {
  const k = r.int(1, 3),
    n = r.int(3, Math.min(20, Math.floor(20 / k) + 1))
  return {
    form: 'gap-bell',
    text: r.pick([
      `大钟敲 ${n} 下，每两下中间隔 ${k} 秒。从敲第一下到敲完最后一下，一共几秒？`,
      `笑笑拍手 ${n} 下，每两下中间隔 ${k} 秒。从拍第一下到拍完最后一下，一共几秒？`,
    ]),
    answer: String(k * (n - 1)),
    unit: '秒',
    hint: '敲 2 下，中间隔几次？敲 3 下呢？画一画。',
    explain: `${n} 下中间有 ${n - 1} 个间隔，每个 ${k} 秒：${times(n - 1, k)} = ${k * (n - 1)}（秒）`,
  }
}
const cmpChain: Make = (r) => {
  const a = r.int(1, 9),
    b = r.int(1, Math.min(9, 20 - a))
  const [u, thing] = r.pick(TREATS)
  return {
    form: 'cmp-chain',
    text: `淘气比笑笑多 ${a} ${u}${thing}，笑笑比小丽多 ${b} ${u}。淘气比小丽多几${u}？`,
    answer: String(a + b),
    unit: u,
    hint: '画三行：小丽画几个都行，笑笑比小丽多几个，淘气再比笑笑多几个。',
    explain: `从小丽到笑笑多 ${b} ${u}，从笑笑到淘气又多 ${a} ${u}：${b} + ${a} = ${a + b}（${u}）`,
  }
}
const pairsSeq: Make = (r) => {
  const a = r.int(1, 6),
    b = r.int(12, 20)
  const seq = [a, b, a + 1, b - 1, a + 2, b - 2]
  return seqPuzzle('pattern-pairs', seq, a + 3, `单数位置（第 1、3、5 个）每次多 1：${a}、${a + 1}、${a + 2}，下一个是 ${a + 3}；双数位置每次少 1。`)
}
const halfSpan: Make = (r) => {
  const a = r.int(1, 9),
    k = r.int(1, Math.min(3, 11 - a))
  return {
    form: 'time-half-span',
    text: r.pick([`电影 ${a} 时半开始，${a + k} 时半结束。演了几小时？`, `笑笑 ${a} 时半出门，${a + k} 时半回到家。出去了几小时？`]),
    answer: String(k),
    unit: '小时',
    clock: `${a}:30`,
    hint: '分针转一整圈是 1 小时。从开始到结束，分针转了几圈？',
    explain: `从 ${a} 时半到 ${a + k} 时半，时针走了 ${k} 个数，分针转了 ${k} 圈：${a + k} − ${a} = ${k}（小时）`,
  }
}
const sumDiff: Make = (r) => {
  const big = r.int(3, 12),
    small = r.int(1, Math.min(big - 1, 20 - big))
  return {
    form: 'logic-sum-diff',
    text: `△ + ○ = ${big + small}，△ − ○ = ${big - small}。△ 是几？`,
    answer: String(big),
    hint: '△ 比 ○ 多几？两个加起来是几？从小的数试一试。',
    explain: `△ 比 ○ 多 ${big - small}。先去掉多的：${big + small} − ${big - small} = ${2 * small}，是两个 ○，所以 ○ = ${small}；△ = ${small} + ${big - small} = ${big}。`,
  }
}
const ageSumDiff: Make = (r) => {
  const d = r.int(1, 5),
    t = r.int(3, Math.floor((20 - d) / 2))
  const [young, old] = r.pick([['淘气', '哥哥'], ['笑笑', '姐姐'], ['小熊', '大熊']] as const)
  return {
    form: 'age-sum-diff',
    text: `${young}和${old}今年一共 ${2 * t + d} 岁，${old}比${young}大 ${d} 岁。${young}今年几岁？`,
    answer: String(t),
    unit: '岁',
    hint: `如果${old}和${young}一样大，两人一共几岁？`,
    picture: twoBars(young, old, t, d),
    explain: `${old}的岁数 = ${young}的岁数，再多 ${d} 岁（看图：多出来的是 □）。所以两人一共 = ${young} + ${young} + ${d}。拿掉多出来的 ${d}：${2 * t + d} − ${d} = ${2 * t}，剩下的就是两个${young}的岁数。两个一样的数加起来是 ${2 * t}：${t} + ${t} = ${2 * t}，${young}今年 ${t} 岁。验算：${old} ${t + d} 岁，${t} + ${t + d} = ${2 * t + d} ✓`,
  }
}
const ROAD = [['家', '小河', '大树', '学校'], ['小兔家', '草地', '山洞', '森林'], ['门口', '花园', '池塘', '亭子'], ['山脚', '半山腰', '小庙', '山顶'], ['码头', '小岛', '灯塔', '海边']] as const
const routes3: Make = (r) => {
  const a = r.int(2, 3),
    b = r.int(2, 3),
    c = r.int(2, Math.min(5, Math.floor(20 / (a * b))))
  const [p, q, w, z] = r.pick(ROAD)
  return {
    form: 'order-routes-3',
    text: `从${p}到${q}有 ${a} 条路，从${q}到${w}有 ${b} 条路，从${w}到${z}有 ${c} 条路。从${p}经过${q}、${w}到${z}，一共有几种走法？`,
    answer: String(a * b * c),
    unit: '种',
    hint: `先算从${p}到${w}有几种走法，每一种后面再接 ${c} 条路。`,
    explain: `到${w}：${times(a, b)} = ${a * b}（种）；每种再接 ${c} 条路：${times(a * b, c)} = ${a * b * c}（种）`,
  }
}
const split3: Make = (r) => {
  const n = r.int(6, 12)
  const ways: string[] = []
  for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) if (n - a - b >= b) ways.push(`${a}、${b}、${n - a - b}`)
  const thing = r.pick(['个苹果', '颗小球', '块糖'])
  return {
    form: 'order-split-3',
    text: `把 ${n} ${thing}分成三堆，每堆至少 1 ${thing.slice(0, 1)}（只看每堆有几个，不管哪堆在前）。一共有几种分法？`,
    answer: String(ways.length),
    unit: '种',
    hint: '按顺序：最少的一堆先放 1 个，剩下的分两堆有几种？最少的一堆放 2 个呢？',
    explain: `从小到大一个一个列：${ways.join('；')}。一共 ${ways.length} 种。`,
  }
}
const rows: Make = (r) => {
  const a = r.int(2, 5),
    b = r.int(2, Math.min(5, Math.floor(20 / a)))
  const [what, u, e] = r.pick([['椅子', '把', '🪑'], ['花盆', '盆', '🌷'], ['苹果', '个', '🍎'], ['小汽车', '辆', '🚗'], ['小朋友', '个', '🧒']] as const)
  return {
    form: 'group-rows',
    text: `摆了 ${a} 排${what}，每排 ${b} ${u}。一共有几${u}？`,
    answer: String(a * b),
    unit: u,
    hint: '一排一排地数，或者一排一排地加。',
    picture: Array(a).fill(row(e, b)).join('\n'),
    explain: `${a} 排，每排 ${b} ${u}：${times(a, b)} = ${a * b}（${u}）`,
  }
}
const shareLeft: Make = (r) => {
  const k = r.int(2, 4),
    m = r.int(2, 4),
    left = r.int(1, Math.min(k + 2, 20 - k * m))
  const n = k * m + left
  const [thing, u, who, e] = r.pick([['饼干', '块', '个小朋友', '🍪'], ['桃子', '个', '只小猴', '🍑'], ['铅笔', '支', '个同学', '🖍']] as const)
  return {
    form: 'group-share-left',
    text: `有 ${n} ${u}${thing}，每${who}分 ${k} ${u}，分给 ${m} ${who}以后，还剩几${u}？`,
    answer: String(left),
    unit: u,
    hint: `先算 ${m} ${who}一共分走几${u}，再算还剩几${u}。`,
    picture: `${Array(m).fill(`(${row(e, k)})`).join(' ')} ${row(e, left)}`,
    explain: `分走：${times(m, k)} = ${k * m}（${u}）；还剩：${n} − ${k * m} = ${left}（${u}）`,
  }
}
const exchangeBack: Make = (r) => {
  const a = r.int(2, 5),
    b = r.int(2, Math.min(5, Math.floor(20 / a)))
  return {
    form: 'group-exchange-back',
    text: `${a} 颗樱桃🍒 能换 1 根香蕉🍌，${b} 根香蕉🍌 能换 1 个苹果🍎。换 1 个苹果🍎，要几颗樱桃🍒？`,
    answer: String(a * b),
    unit: '颗',
    hint: '倒着想：1 个苹果要几根香蕉？每根香蕉又要几颗樱桃？',
    picture: `🍎 = ${row('🍌', b)}\n= ${Array(b).fill(row('🍒', a)).join(' ')}`,
    explain: `1 个苹果要 ${b} 根香蕉，每根香蕉要 ${a} 颗樱桃：${times(b, a)} = ${a * b}（颗）`,
  }
}
const pickTwo: Make = (r) => {
  const n = r.int(3, 6)
  const [what, u, verb] = r.pick([['水果', '种', '挑'], ['颜色', '种', '选'], ['小动物', '只', '带']] as const)
  const ways = (n * (n - 1)) / 2
  return {
    form: 'order-pick-two',
    text: `有 ${n} ${u}${what}，${verb} 2 ${u}（不分先后）。一共有几种${verb}法？`,
    answer: String(ways),
    unit: '种',
    hint: '给它们编上号，1 号和后面每一个配一次，2 号再和后面的配……',
    explain: `${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ')} = ${ways}（种），和握手是一样的想法。`,
  }
}
gap[3] = oneOf(gap[3], twoSides, bell)
group[3] = oneOf(group[3], shareLeft, exchangeBack)
compareQty[3] = oneOf(compareQty[3], cmpChain)
pattern[3] = oneOf(pattern[3], pairsSeq)
time[3] = oneOf(time[3], halfSpan)
logic[3] = oneOf(logic[3], sumDiff)
age[3] = oneOf(age[3], ageSumDiff)
order[3] = oneOf(order[3], routes3, split3, pickTwo)
group[2] = oneOf(group[2], rows)

// ---------- ★★★★★（12/17 加的，她说 ★★★★ 也简单）：一年级奥数里常见的“陷阱题” ----------
// 每道都有一个容易掉进去的坑：锯 3 段只锯 2 次、钟面过了 12 又从 1 开始、给 3 颗才一样多说明原来多 6 颗……
const queue5 = oneOf(
  (r) => {
    const a = r.int(2, 6),
      b = r.int(1, 5),
      c = r.int(2, 6)
    return {
      form: 'queue-three',
      text: `小朋友排队。笑笑前面有 ${a} 人；淘气站在笑笑后面，他们俩中间有 ${b} 人；淘气后面还有 ${c} 人。这一队一共有几人？`,
      answer: String(a + b + c + 2),
      unit: '人',
      hint: '画一画：前面的人、笑笑、中间的人、淘气、后面的人，一段一段画出来。',
      picture: `${row('○', a)}●${row('○', b)}●${row('○', c)}`,
      explain: `${a} + 1（笑笑）+ ${b} + 1（淘气）+ ${c} = ${a + b + c + 2}（人）。笑笑和淘气自己别忘了算！`,
    }
  },
  (r) => {
    const n = r.int(10, 18),
      a = r.int(2, 6),
      k = r.int(2, Math.min(6, n - a))
    return {
      form: 'queue-back-rank',
      text: `一队有 ${n} 个小朋友。从前往后数，笑笑是第 ${a} 个；从笑笑往后数，第 ${k} 个人是淘气。从后往前数，淘气是第几个？`,
      answer: String(n - a - k + 1),
      hint: `先算淘气从前往后数是第几个，再从后面倒着数。画 ${n} 个圈试试。`,
      picture: `${row('○', a - 1)}●${row('○', k - 1)}●${row('○', n - a - k)}`,
      explain: `从前往后数，淘气是第 ${a} + ${k} = ${a + k} 个。淘气后面还有 ${n} − ${a + k} = ${n - a - k} 人，所以从后往前数是第 ${n - a - k} + 1 = ${n - a - k + 1} 个。`,
    }
  },
)
// 走过 12 的题写明上午、下午：不然“9 时半再过 4 小时”答 1 时半、13 时半都对。选项里也不放 13 时半这种 24 时的说法
const time5 = oneOf(
  (r) => {
    const a = r.int(9, 11),
      b = r.int(13 - a, 4)
    const ans = a + b - 12
    return {
      form: 'time-wrap-half',
      text: `现在是上午 ${a} 时半。再过 ${b} 小时，是下午几时？`,
      answer: `${ans} 时半`,
      options: [`${ans} 时`, `${ans} 时半`, `${ans + 1} 时`, `${ans + 1} 时半`],
      clock: `${a}:30`,
      hint: '分针转一圈回到 6，时针走一个数。走过 12 以后，又从 1 开始。',
      explain: `过 ${b} 小时，分针还指着 6；时针从 ${a} 和 ${a + 1} 中间往前走 ${b} 个数，过了 12 就是下午，又从 1 开始：是下午 ${ans} 时半。`,
    }
  },
  (r) => {
    const a = r.int(8, 11),
      b = r.int(13 - a, Math.min(6, 16 - a))
    return {
      form: 'time-wrap',
      text: `现在是上午 ${a} 时。再过 ${b} 小时，是下午几时？`,
      answer: String(a + b - 12),
      unit: '时',
      clock: `${a}:00`,
      hint: '用手指拨时针，一个数一个数往前走。走过 12 以后，又从 1 开始。',
      explain: `从 ${a} 往前数 ${b} 个：走到 12 用了 ${12 - a} 个，过了 12 就是下午，再走 ${a + b - 12} 个到 ${a + b - 12}：是下午 ${a + b - 12} 时。`,
    }
  },
  (r) => {
    const a = r.int(1, 3),
      b = r.int(a + 1, a + 4)
    return {
      form: 'time-wrap-back',
      text: `现在是下午 ${a} 时。${b} 小时以前，是上午几时？`,
      answer: String(a - b + 12),
      unit: '时',
      clock: `${a}:00`,
      hint: '往回拨时针，倒着一个数一个数走。走过 12 以后是 11、10……',
      explain: `从 ${a} 倒着数 ${b} 个：倒回 12 用了 ${a} 个，再往前就是上午，倒 ${b - a} 个到 ${12 - (b - a)}：是上午 ${a - b + 12} 时。`,
    }
  },
)
const pattern5 = oneOf(
  (r) => {
    const [s, t] = r.pick([[1, 1], [1, 2], [1, 3], [2, 2], [2, 1], [3, 1], [3, 2], [4, 1], [5, 1]] as const)
    const seq = [s, t, s + t, s + 2 * t, 2 * s + 3 * t]
    return seqPuzzle('pattern-fib', seq, 3 * s + 5 * t, `每个数都是前面两个数加起来：${seq[3]} + ${seq[4]} = ${3 * s + 5 * t}`)
  },
  (r) => {
    const s = r.int(16, 20)
    const seq = [0, 1, 3, 6, 10].map((x) => s - x)
    return seqPuzzle('pattern-shrink', seq, s - 15, `少的越来越多：少 1、少 2、少 3、少 4，下一个少 5：${seq[4]} − 5 = ${s - 15}`)
  },
  (r) => {
    const s = r.int(1, 5)
    const seq = [0, 1, 3, 7].map((x) => s + x)
    return seqPuzzle('pattern-double-gap', seq, s + 15, `多的每次翻一倍：多 1、多 2、多 4，下一个多 8：${seq[3]} + 8 = ${s + 15}`)
  },
)
const compare5 = oneOf(
  (r) => {
    const k = r.int(2, 7)
    const [u, thing] = r.pick(TREATS)
    return {
      form: 'cmp-give-equal',
      text: `笑笑给了淘气 ${k} ${u}${thing}以后，两人的${thing}一样多。原来笑笑比淘气多几${u}？`,
      answer: String(2 * k),
      unit: u,
      hint: `小心！不是 ${k}。用小东西摆一摆：笑笑少了 ${k} ${u}，淘气又多了 ${k} ${u}。`,
      explain: `笑笑给出 ${k} ${u}，自己少 ${k}，淘气多 ${k}，这样才一样多。所以原来笑笑多 ${k} + ${k} = ${2 * k}（${u}）。`,
    }
  },
  (r) => {
    const m = r.int(2, 5),
      d = r.int(1, Math.min(3, Math.floor(20 / 3) - m))
    const [u, thing] = r.pick(TREATS)
    return {
      form: 'cmp-three-sum',
      text: `笑笑、淘气、小丽一共有 ${3 * (m + d)} ${u}${thing}。笑笑比淘气多 ${d} ${u}，淘气比小丽多 ${d} ${u}。笑笑有几${u}？`,
      answer: String(m + 2 * d),
      unit: u,
      hint: '淘气在中间：笑笑多出来的那些，正好补给小丽，三人就一样多了。',
      explain: `笑笑把多的 ${d} ${u}给小丽，三人都和淘气一样多：${3 * (m + d)} 平均分 3 份，每份 ${m + d}。淘气 ${m + d}，笑笑 ${m + d} + ${d} = ${m + 2 * d}（${u}）。`,
    }
  },
)
const rate = (form: string, text: (a: number, T: number, b: number) => string, unit: string, what: string): Make => (r) => {
  const t = r.int(2, 4),
    a = r.int(2, 4),
    b = r.int(a + 1, Math.floor(20 / t) + 1)
  const T = t * (a - 1)
  return {
    form,
    text: text(a, T, b),
    answer: String(t * (b - 1)),
    unit,
    hint: `小心！先想：到第 ${a} 个，中间有几段？每段要多久？`,
    explain: `到第 ${a} 个只有 ${a - 1} 段${what}，每段 ${T} ÷ ${a - 1}，也就是 ${t}${unit}（${times(a - 1, t)} = ${T}）。到第 ${b} 个有 ${b - 1} 段：${times(b - 1, t)} = ${t * (b - 1)}（${unit}）`,
  }
}
const gap5 = oneOf(
  rate('gap-rate-stairs', (a, T, b) => `笑笑从 1 楼走到 ${a} 楼要 ${T} 秒。照这样走，从 1 楼走到 ${b} 楼要几秒？`, '秒', '楼梯'),
  rate('gap-rate-trees', (a, T, b) => `路边有一排树。淘气从第 1 棵树跑到第 ${a} 棵树用了 ${T} 秒。照这样跑，从第 1 棵跑到第 ${b} 棵要几秒？`, '秒', '路'),
  (r) => {
    const t = r.int(1, 3),
      a = r.int(2, 4),
      b = r.int(a + 1, Math.min(20, Math.floor(20 / t) + 1))
    return {
      form: 'gap-rate-saw',
      text: `把一根木头锯成 ${a} 段要 ${t * (a - 1)} 分钟。照这样，锯成 ${b} 段要几分钟？`,
      answer: String(t * (b - 1)),
      unit: '分钟',
      hint: `小心！锯成 ${a} 段要锯几次？每次多久？`,
      explain: `锯成 ${a} 段只锯了 ${a - 1} 次，每次 ${t} 分钟。锯成 ${b} 段要锯 ${b - 1} 次：${times(b - 1, t)} = ${t * (b - 1)}（分钟）`,
    }
  },
)
const logic5 = oneOf(
  (r) => {
    // 两样都至少一半人喜欢，读起来像真的
    const n = r.int(6, 15),
      a = r.int(Math.ceil(n / 2), n - 1),
      b = r.int(Math.max(n - a + 1, Math.ceil(n / 2)), n - 1)
    const [x, y] = r.pick([['苹果', '香蕉'], ['跳绳', '踢毽子'], ['画画', '唱歌']] as const)
    return {
      form: 'logic-overlap',
      text: `${n} 个小朋友，每人至少喜欢一样。喜欢${x}的有 ${a} 人，喜欢${y}的有 ${b} 人。两样都喜欢的有几人？`,
      answer: String(a + b - n),
      unit: '人',
      hint: `把喜欢${x}的和喜欢${y}的加起来，比 ${n} 多了几个？多出来的人被数了两次。`,
      explain: `${a} + ${b} = ${a + b}，比 ${n} 人多了 ${a + b - n}，这 ${a + b - n} 人被数了两次，就是两样都喜欢的。`,
    }
  },
  (r) => {
    const k = r.int(1, 4),
      a = r.int(k + 1, 10),
      b = r.int(k + 1, Math.min(10, 20 - a + k))
    const [x, y] = r.pick([['苹果', '香蕉'], ['跳绳', '踢毽子'], ['画画', '唱歌']] as const)
    return {
      form: 'logic-overlap-total',
      text: `喜欢${x}的有 ${a} 人，喜欢${y}的有 ${b} 人，两样都喜欢的有 ${k} 人。每人至少喜欢一样，一共有几个小朋友？`,
      answer: String(a + b - k),
      unit: '人',
      hint: '画两个圈，中间重叠的部分是两样都喜欢的。别把他们数两次。',
      explain: `${a} + ${b} = ${a + b}，两样都喜欢的 ${k} 人数了两次，要减掉一次：${a + b} − ${k} = ${a + b - k}（人）`,
    }
  },
)
const story5 = oneOf(
  (r) => {
    const rest = r.int(1, 6),
      e = r.int(1, 10 - rest)
    return {
      form: 'story-half',
      text: `笑笑把自己的糖分了一半给淘气，自己又吃了 ${e} 颗，还剩 ${rest} 颗。笑笑原来有几颗？`,
      answer: String(2 * (rest + e)),
      unit: '颗',
      hint: '倒着想：先把吃掉的放回来，那是“一半”；另一半在淘气那儿。',
      explain: `倒着算：${rest} + ${e} = ${rest + e}（吃之前，是一半）；一半是 ${rest + e}，原来是 ${rest + e} + ${rest + e} = ${2 * (rest + e)}（颗）`,
    }
  },
  (r) => {
    const a = r.int(4, 10),
      b = r.int(a + 3, 20)
    return {
      form: 'story-pages-next',
      text: `笑笑看一本书，第一天从第 1 页看到第 ${a} 页，第二天接着往下看，看到第 ${b} 页。第二天看了几页？`,
      answer: String(b - a),
      unit: '页',
      hint: `第二天从第几页开始看？第 ${a} 页是第一天看过的。`,
      explain: `第二天从第 ${a + 1} 页看到第 ${b} 页：${b} − ${a} = ${b - a}（页）`,
    }
  },
)
const group5 = oneOf(
  (r) => {
    const k = r.int(2, 5),
      m = r.int(2, Math.min(4, Math.floor(19 / k))),
      left = r.int(1, Math.min(k - 1, 20 - k * m))
    return {
      form: 'group-rows-left',
      text: `小朋友站队，每排 ${k} 人，站了 ${m} 排，还多出 ${left} 人。一共有几个小朋友？`,
      answer: String(k * m + left),
      unit: '人',
      hint: '先算站满的几排一共几人，再加上多出来的。',
      picture: `${Array(m).fill(row('🧒', k)).join('\n')}\n${row('🧒', left)}`,
      explain: `${times(m, k)} = ${k * m}，再加多出来的 ${left}：${k * m} + ${left} = ${k * m + left}（人）`,
    }
  },
  (r) => {
    const k = r.int(3, 5),
      n = r.int(k + 1, 20)
    const boats = Math.ceil(n / k)
    if (n % k === 0) return group5Fallback(k, n)
    return {
      form: 'group-boats',
      text: `${n} 个小朋友去划船，每条船最多坐 ${k} 人。至少要几条船？`,
      answer: String(boats),
      unit: '条',
      hint: `${k} 人一条船，圈一圈。剩下的人能不能不坐船？`,
      picture: Array.from({ length: boats }, (_, i) => `(${row('🧒', Math.min(k, n - i * k))})`).join(' '),
      explain: `坐满 ${boats - 1} 条船是 ${(boats - 1) * k} 人，还剩 ${n - (boats - 1) * k} 人，他们也要坐一条：一共 ${boats} 条。`,
    }
  },
)
/** 正好坐满时也要一道题：换成“每条船坐满，要几条” */
function group5Fallback(k: number, n: number): Body {
  return {
    form: 'group-boats',
    text: `${n} 个小朋友去划船，每条船最多坐 ${k} 人。至少要几条船？`,
    answer: String(n / k),
    unit: '条',
    hint: `${k} 人一条船，圈一圈。`,
    picture: Array(n / k).fill(`(${row('🧒', k)})`).join(' '),
    explain: `${times(n / k, k)} = ${n}，正好坐满 ${n / k} 条。`,
  }
}
const order5 = oneOf(
  (r) => {
    const cards = r.pick([[1, 2, 3], [0, 1, 2], [1, 2, 3, 4], [0, 1, 2, 3], [0, 2, 5], [3, 5, 7], [1, 3, 5], [2, 4, 6], [0, 3, 6], [0, 4, 8], [2, 5, 7, 9], [0, 1, 5, 9]] as const)
    const made: number[] = []
    for (const a of cards) for (const b of cards) if (a !== b && a !== 0) made.push(a * 10 + b)
    const zero = cards.includes(0 as never)
    return {
      form: 'order-digits',
      text: `用 ${cards.join('、')} 这 ${cards.length} 张数字卡片，每次拿两张摆成一个两位数${zero ? '（0 不能放在最前面）' : ''}。能摆出几个不同的两位数？`,
      answer: String(made.length),
      unit: '个',
      hint: '先定十位：十位放第一张，个位有几种？十位换成第二张呢？按顺序写下来。',
      explain: `按十位一个一个列：${made.join('、')}，一共 ${made.length} 个。`,
    }
  },
  (r) => {
    const n = r.int(3, 5)
    const [who, job] = r.pick([['个小朋友', '选 2 个人当正、副班长'], ['只小动物', '选 2 只得第一名、第二名'], ['个同学', '选 2 个人当队长和副队长']] as const)
    return {
      form: 'order-ranked',
      text: `${n} ${who}里，${job}。一共有几种选法？`,
      answer: String(n * (n - 1)),
      unit: '种',
      hint: '先选第一个（正班长），有几种？每一种后面，第二个还能选几个？',
      explain: `第一个有 ${n} 种选法，每种后面第二个有 ${n - 1} 种：${times(n, n - 1)} = ${n * (n - 1)}（种）。和握手不一样：谁当正、谁当副不一样。`,
    }
  },
)
const age5 = oneOf(
  (r) => {
    const d = r.int(1, 4),
      n = r.int(1, 3),
      y = r.int(2, Math.floor((20 - d - 2 * n) / 2))
    const S = 2 * y + d + 2 * n
    const [old, young] = r.pick([['姐姐', '妹妹'], ['哥哥', '淘气'], ['大熊', '小熊']] as const)
    return {
      form: 'age-diff-future',
      text: `${old}比${young}大 ${d} 岁。再过 ${n} 年，两人一共 ${S} 岁。${young}今年几岁？`,
      answer: String(y),
      unit: '岁',
      hint: `先倒回今年：这 ${n} 年里${old}长了 ${n} 岁，${young}也长了 ${n} 岁。今年两人一共几岁？`,
      picture: twoBars(young, old, y, d),
      explain: `① 先倒回今年：${n} 年里两人各长 ${n} 岁，一共长了 ${n} + ${n} = ${2 * n} 岁，今年两人一共 ${S} − ${2 * n} = ${S - 2 * n} 岁。② ${old}的岁数 = ${young}的岁数，再多 ${d} 岁（看图：多出来的是 □）。拿掉多出来的 ${d}：${S - 2 * n} − ${d} = ${2 * y}，剩下的就是两个${young}的岁数。③ 两个一样的数加起来是 ${2 * y}：${y} + ${y} = ${2 * y}，${young}今年 ${y} 岁。验算：${old}今年 ${y + d} 岁，${n} 年后 ${y + n} + ${y + d + n} = ${S} ✓`,
    }
  },
  (r) => {
    const a = r.int(6, 10),
      b = r.int(2, a - 2),
      y = r.int(1, Math.floor((20 - a - b) / 2))
    return {
      form: 'age-when-sum',
      text: `哥哥今年 ${a} 岁，淘气今年 ${b} 岁。再过几年，两人一共 ${a + b + 2 * y} 岁？`,
      answer: String(y),
      unit: '年',
      hint: `两人今年一共几岁？每过 1 年一共多 2 岁，还差几岁？`,
      explain: `今年一共 ${a} + ${b} = ${a + b} 岁，还差 ${a + b + 2 * y} − ${a + b} = ${2 * y} 岁。每年多 2 岁，${times(y, 2)} = ${2 * y}，要过 ${y} 年。`,
    }
  },
)
queue.push(queue5)
time.push(time5)
pattern.push(pattern5)
compareQty.push(compare5)
gap.push(gap5)
logic.push(logic5)
story.push(story5)
group.push(group5)
order.push(order5)
age.push(age5)

/** 一周一个主题，按这个顺序（第二周接着学校这周的认钟表） */
export const THEMES = [
  { id: 'queue', name: '排队', idea: '先想清楚：队伍里有哪几部分人？题里说的那个人自己算不算？', goal: '一个人画一个圈，别忘了自己；两头都数到的人只算一次', levels: queue },
  { id: 'time', name: '钟表与时间', idea: '想一想：时针要往前走，还是往回走？走几个数？', goal: '时针 1 小时走一个数，半小时分针走半圈', levels: time },
  { id: 'pattern', name: '找规律', idea: '比一比挨着的两个：每次是怎么变的？', goal: '看后一个比前一个多几、少几，找到重复的一组', levels: pattern },
  { id: 'compare', name: '比多少', idea: '先找出谁多、谁少，多多少？', goal: '“比……多”是加，“比……少”是减；移多补少分一半', levels: compareQty },
  { id: 'gap', name: '间隔', idea: '想一想：要数的是东西本身，还是东西中间的空？', goal: '一排树中间的空比树少 1；剪绳子段数比刀数多 1；围成圈一样多', levels: gap },
  { id: 'logic', name: '推理', idea: '把知道的条件一句一句排出来，再试一试。', goal: '把条件一句一句排一排、试一试，最后验一验', levels: logic },
  { id: 'story', name: '两步应用题', idea: '一句一句读：先能算出什么？再算问题。', goal: '一句一句读，先算出中间的数，再算问题；倒着想', levels: story },
  { id: 'group', name: '分组与换算', idea: '几个一份？一份一份地想。', goal: '几个一份圈一圈；换东西一步一步换；假设都是小鸡', levels: group },
  { id: 'order', name: '有序思考', idea: '按顺序一个一个列出来，别漏也别重复。', goal: '按顺序一个一个列出来，不重复、不遗漏', levels: order },
  { id: 'age', name: '年龄', idea: '每过一年，每个人长几岁？', goal: '每过一年每个人都长一岁：差不变，和每年多 2', levels: age },
] as const

/**
 * 主题的顺序：一周一个。12/21 这周把“间隔”提前重新学——上周“锯成 4 段要 9 分钟，锯成 6 段要几分钟”她不会，
 * 还没懂“锯一次变两段”；钟表往后挪一周。（只改 12/21 以后，之前做过的题不变）
 */
const ORDER = ['queue', 'gap', 'time', 'pattern', 'compare', 'logic', 'story', 'group', 'order', 'age'] as const

const sawPic = (pieces: number) => Array(pieces).fill('🪵').join('🪚')
type Lesson = { level: number; make?: Make; show?: boolean }
/**
 * 重新学的一周：按天一步一步来，不随机。她排队题是一个个画人做出来的，画图对她管用，
 * 所以先看着图数（周一、周二题目里就有图），再自己画（周三），再加上时间（周四），
 * 换成爬楼梯（周五），倒过来想每次多久（周六），周日回到上周那种题，还要考考爸爸。
 */
const LESSONS: Record<string, { theme: string; goal: string; days: Lesson[] }> = {
  '2026-12-21': {
    theme: 'gap',
    goal: '锯一次，1 段变 2 段。不会就画一画、数一数',
    days: [
      {
        level: 1,
        show: true,
        make: (r) => {
          const n = r.int(2, 4)
          return {
            form: 'gap-saw-count',
            text: `一根木头锯了 ${n} 次。木头变成了几段？`,
            answer: String(n + 1),
            unit: '段',
            hint: '看下面的图：每个 🪚 是锯了一次。用手指点着数：🪵 有几段？🪚 有几个？哪个多？',
            picture: sawPic(n + 1),
            explain: `锯 1 次，1 根木头变成 2 段；再锯 1 次，又多出 1 段。锯了 ${n} 次就是 ${n} + 1 = ${n + 1}（段）。段数总比锯的次数多 1。`,
          }
        },
      },
      {
        level: 2,
        show: true,
        make: (r) => {
          const m = r.int(4, 6)
          return {
            form: 'gap-saw',
            text: `要把一根木头锯成 ${m} 段，要锯几次？`,
            answer: String(m - 1),
            unit: '次',
            hint: '只数 🪚：两段木头中间才要锯一次，最两头不用锯。',
            picture: sawPic(m),
            explain: `${m} 段木头中间有 ${m - 1} 个缝，每个缝锯 1 次：${m} − 1 = ${m - 1}（次）。锯的次数总比段数少 1。`,
          }
        },
      },
      // 周三：不给图了，自己画（剪绳子、锯木头、数段数，随便出一种）
      { level: 2 },
      {
        level: 3,
        make: (r) => {
          const t = r.int(2, 3),
            m = r.int(3, 5)
          return {
            form: 'gap-saw-time',
            text: `锯断一次要 ${t} 分钟。把一根木头锯成 ${m} 段，一共要几分钟？`,
            answer: String(t * (m - 1)),
            unit: '分钟',
            hint: `先画一根木头分成 ${m} 段，数一数锯了几次（🪚 几个）。每锯一次 ${t} 分钟。`,
            picture: sawPic(m),
            explain: `锯成 ${m} 段只要锯 ${m - 1} 次（不是 ${m} 次！），每次 ${t} 分钟：${times(m - 1, t)} = ${t * (m - 1)}（分钟）`,
          }
        },
      },
      {
        level: 4,
        make: (r) => {
          const who = r.pick(KIDS),
            t = r.int(2, 5),
            n = r.int(3, Math.min(6, Math.floor(20 / t) + 1))
          return {
            form: 'gap-stairs-time',
            text: `走一层楼梯要 ${t} 秒。${who}从 1 楼走到 ${n} 楼，一共要几秒？`,
            answer: String(t * (n - 1)),
            unit: '秒',
            hint: `和锯木头一样的道理：1 楼到 ${n} 楼要走几层？画一画楼梯数一数。`,
            picture: Array.from({ length: n }, (_, i) => `${i + 1}楼`).join(' ⬆ '),
            explain: `1 楼不用走，1 楼到 ${n} 楼只走 ${n - 1} 层（就像锯成 ${n} 段只锯 ${n - 1} 次），每层 ${t} 秒：${times(n - 1, t)} = ${t * (n - 1)}（秒）`,
          }
        },
      },
      {
        level: 4,
        make: (r) => {
          const c = r.int(2, 4),
            t = r.int(2, Math.min(5, Math.floor(20 / c)))
          return {
            form: 'gap-saw-each',
            text: `把一根木头锯成 ${c + 1} 段，一共用了 ${c * t} 分钟。锯一次要几分钟？`,
            answer: String(t),
            unit: '分钟',
            hint: `先画：锯成 ${c + 1} 段锯了几次？每次一样长，几个一样的数加起来是 ${c * t}？`,
            picture: sawPic(c + 1),
            explain: `锯成 ${c + 1} 段只锯了 ${c} 次（不是 ${c + 1} 次！）。${c} 次一样长，加起来是 ${c * t}：${times(c, t)} = ${c * t}，所以锯一次 ${t} 分钟。`,
          }
        },
      },
      {
        level: 5,
        make: (r) => {
          const t = r.int(2, 3),
            a = r.int(3, 4),
            b = r.int(a + 1, Math.min(7, Math.floor(20 / t) + 1))
          return {
            form: 'gap-rate-saw',
            text: `把一根木头锯成 ${a} 段要 ${t * (a - 1)} 分钟。照这样，锯成 ${b} 段要几分钟？`,
            answer: String(t * (b - 1)),
            unit: '分钟',
            hint: `分两步，这周都练过：① 锯成 ${a} 段锯了几次？算出锯一次几分钟（像周六）。② 锯成 ${b} 段要锯几次？（像周四）`,
            picture: sawPic(b),
            explain: `① 锯成 ${a} 段只锯了 ${a - 1} 次，${times(a - 1, t)} = ${t * (a - 1)}，所以锯一次 ${t} 分钟。② 锯成 ${b} 段要锯 ${b - 1} 次：${times(b - 1, t)} = ${t * (b - 1)}（分钟）`,
          }
        },
      },
    ],
  },
}
const weekStart = (day: string) => addDays(WEEK0, 7 * weekIndex(day))

/**
 * 12/17 起再提一档：★★★★ 她也很快做出来了。本周主题周一 ★★★★、周二起 ★★★★★（陷阱题），
 * 复习 ★★★★–★★★★★，挑战题、热身都是 ★★★★★。12/15、12/16 做过的题不变。
 */
const HARDEST_FROM = '2026-12-17'
const FOCUS_LEVEL_V3 = [
  [4, 5, 5, 5, 5, 5, 5],
  [4, 5, 5, 5, 5, 5, 5],
] as const
const WARMUP_V3 = [
  { theme: 'story', level: 5 },
  { theme: 'compare', level: 5 },
  { theme: 'gap', level: 5 },
] as const
/**
 * 12/16 起整体提一档：头两天她说太简单，想要难一点。
 * 12/15 那天按原来的出（她已经做过），之后按新的；每天再加一道可选的 🔥 挑战题（★★★★，哪个主题都可能）。
 */
const HARDER_FROM = '2026-12-16'
/** 一周里本周主题每天的难度：周一 ★★ → 周四起 ★★★★，周日当小老师；第二轮起步 ★★★ */
const FOCUS_LEVEL = [
  [2, 3, 3, 4, 4, 4, 4],
  [3, 3, 4, 4, 4, 4, 4],
] as const
const FOCUS_LEVEL_FIRST_DAY = [1, 2, 2, 3, 3, 4, 3]
/** 第一周还没学过别的主题：复习位放热身题（倒着想、比多比少、剪绳子） */
const WARMUP = [
  { theme: 'story', level: 3 },
  { theme: 'compare', level: 2 },
  { theme: 'gap', level: 2 },
] as const
const WARMUP_FIRST_DAY = [
  { theme: 'story', level: 1 },
  { theme: 'compare', level: 1 },
  { theme: 'gap', level: 1 },
] as const

/** 上学日 2 道，周末 3 道 */
export function puzzleCount(day: string): number {
  const w = weekdayOf(day)
  return w === 0 || w === 6 ? 3 : 2
}

const themeOf = (id: string) => THEMES.find((t) => t.id === id)!
const weekIndex = (day: string) => {
  let n = 0
  for (let d = WEEK0; addDays(d, 7) <= day; d = addDays(d, 7)) n++
  return n
}
/** 周一 = 0 … 周日 = 6 */
const dayInWeek = (day: string) => (weekdayOf(day) + 6) % 7

/** 排队的“前面几人后面几人”“从两头数第几”两个数换过来是同一道题 */
const MIRROR = ['queue-front-back', 'queue-rank']
/** 同一种题、同样的说法和数字算同一道（排队那两种不管数字顺序）；人名不算区别 */
function signature(theme: string, level: number, b: Body) {
  const all = (b.text.match(/\d+/g) ?? []).map(Number)
  const nums = (MIRROR.includes(b.form) ? all.sort((x, y) => x - y) : all).join(',')
  const skeleton = b.text.replace(/\d+/g, '#').replace(/笑笑|淘气|你/g, '某')
  return `${theme}:${level}:${b.form}:${skeleton}:${nums}`
}
/** 她以前做过的：前面 7 人、后面 6 人 */
const DONE_BEFORE = [{ form: 'queue-front-back', nums: '6,7' }]
const doneBefore = (b: Body) => {
  const nums = (b.text.match(/\d+/g) ?? []).map(Number).sort((x, y) => x - y).join(',')
  return DONE_BEFORE.some((d) => d.form === b.form && d.nums === nums)
}

// 从第一天按顺序往后出，出过的记下来（同一天打开几次都一样，往后也不会再出）
const plans = new Map<string, Puzzle[]>()
const seen = new Set<string>()
const lastReview = new Map<string, string>()
/** 每种问法最近一次出现在哪天：三天内不重复同一种问法 */
const lastForm = new Map<string, string>()
let planned = addDays(PUZZLE_START, -1)

type Made = { body: Body; level: number; maker: Make; draws: Draw[] }
/** 学习周的题难度是另定的：同样的题在别的难度出过也算出过，以后在别的难度也不再出 */
const ANY_LEVEL = [1, 2, 3, 4, 5]
const seenAnyLevel = (theme: string, b: Body) => ANY_LEVEL.some((l) => seen.has(signature(theme, l, b)))
const markAnyLevel = (theme: string, b: Body) => ANY_LEVEL.forEach((l) => seen.add(signature(theme, l, b)))
/** 学习周里指定好的那道题：不随机换问法，只躲开出过的数字 */
function makeLesson(day: string, slot: string, theme: string, level: number, maker: Make): Made {
  for (let k = 0; k < 40; k++) {
    const r = rngOf(`${day}:${slot}:lesson:${k}`)
    const body = maker(r)
    if (seenAnyLevel(theme, body) || doneBefore(body)) continue
    markAnyLevel(theme, body)
    lastForm.set(body.form, day)
    return { body, level, maker, draws: r.draws }
  }
  const r = rngOf(`${day}:${slot}:lesson`)
  return { body: maker(r), level, maker, draws: r.draws }
}
function make(day: string, slot: string, theme: string, level: number): Made {
  const levels = themeOf(theme).levels
  // 这个难度的题出完了，就换旁边的难度
  const tryLevels = [level, level + 1, level - 1, level + 2, level - 2, level + 3, level - 3].filter((l) => l >= 1 && l <= levels.length)
  for (const l of tryLevels)
    for (let k = 0; k < 40; k++) {
      const r = rngOf(`${day}:${slot}:${theme}:${l}:${k}`)
      const body = levels[l - 1](r)
      const sig = signature(theme, l, body)
      if (seen.has(sig) || doneBefore(body)) continue
      // 同一种问法三天内不再出（前 30 次先躲开，实在躲不开再说）
      const last = lastForm.get(body.form)
      if (k < 30 && last && addDays(last, 3) > day) continue
      seen.add(sig)
      lastForm.set(body.form, day)
      return { body, level: l, maker: levels[l - 1], draws: r.draws }
    }
  // 理论上到不了这里（测试里查过一年不重样）；真到了也给一道题，不让她没题做
  const r = rngOf(`${day}:${slot}:fallback`)
  return { body: levels[level - 1](r), level, maker: levels[level - 1], draws: r.draws }
}

const numsOf = (text: string) => (text.match(/\d+/g) ?? []).map(Number)
/** 第二关：把原题重放一遍，只换一个数；要答案变了、题里只有一个数不一样，也不能是出过的题 */
function twistOf(theme: string, m: Made, seed: string, anyLevel = false): Twist | undefined {
  const r = rngOf(seed)
  const base = numsOf(m.body.text)
  const spots = r.shuffle(m.draws.map((_, i) => i).filter((i) => m.draws[i].free && m.draws[i].hi > m.draws[i].lo))
  for (const at of spots) {
    const d = m.draws[at]
    const values = r.shuffle(Array.from({ length: d.hi - d.lo + 1 }, (_, k) => d.lo + k).filter((v) => v !== d.v))
    for (const value of values.slice(0, 5)) {
      const b = m.maker(rngOf(`${seed}:replay`, { draws: m.draws, at, value }))
      const changed = numsOf(b.text)
      if (b.form !== m.body.form || b.answer === m.body.answer || changed.length !== base.length) continue
      if (changed.filter((x, i) => x !== base[i]).length !== 1) continue
      const sig = signature(theme, m.level, b)
      if (seen.has(sig) || doneBefore(b) || (anyLevel && seenAnyLevel(theme, b))) continue
      if (anyLevel) markAnyLevel(theme, b)
      else seen.add(sig)
      return { form: b.form, text: b.text, answer: b.answer, unit: b.unit, options: b.options, clock: b.clock, explain: b.explain }
    }
  }
  return undefined
}

function planDay(day: string): Puzzle[] {
  const week = weekIndex(day),
    round = Math.min(1, Math.floor(week / THEMES.length))
  const focus = themeOf(ORDER[week % ORDER.length])
  const w = dayInWeek(day)
  const lesson = LESSONS[weekStart(day)]?.days[w]
  const out: Puzzle[] = []
  const build = (slot: string, theme: string, level: number, role: Puzzle['role'], teach?: boolean, maker?: Make, show?: boolean): Puzzle => {
    const t = themeOf(theme)
    const m = maker ? makeLesson(day, slot, theme, level, maker) : make(day, slot, theme, level)
    if (show) m.body.show = true
    const twist = role === 'focus' ? twistOf(theme, m, `${day}:${slot}:twist`, !!maker) : undefined
    const p: Puzzle = { id: `${day}#${slot}`, theme, themeName: t.name, level: m.level, role, idea: t.idea, ...(teach ? { teach } : {}), ...m.body, ...(twist ? { twist } : {}) }
    return day >= KID_NAMES_FROM ? renameKids(p, rngOf(`${day}:${slot}:kids`).shuffle(KID_NAMES)) : p
  }
  const add = (theme: string, level: number, role: Puzzle['role'], teach?: boolean) => out.push(build(String(out.length), theme, level, role, teach))
  const harder = day >= HARDER_FROM
  const hardest = day >= HARDEST_FROM
  if (lesson) out.push(build('0', focus.id, lesson.level, 'focus', w === 6, lesson.make, lesson.show))
  else add(focus.id, hardest ? FOCUS_LEVEL_V3[round][w] : harder ? FOCUS_LEVEL[round][w] : FOCUS_LEVEL_FIRST_DAY[w], 'focus', w === 6)
  // 复习：学过的主题里挑最久没练的；第一周用热身题
  const learned = round > 0 ? THEMES.filter((t) => t.id !== focus.id) : ORDER.slice(0, week).map(themeOf)
  const r = rngOf(`${day}:review`)
  for (let i = 1; i < puzzleCount(day); i++) {
    const used = new Set(out.flatMap((p) => [p.theme, ...(p.alt ? [p.alt.theme] : [])]))
    const pool = learned.filter((t) => !used.has(t.id))
    // 第一周没学过别的；第二周周末只学过一个、已经复习过了：放热身题，不让同一个主题一天出两遍
    if (!pool.length) {
      const warmups = hardest ? WARMUP_V3 : harder ? WARMUP : WARMUP_FIRST_DAY
      const at = Math.max(0, Math.round((Date.parse(day) - Date.parse(PUZZLE_START)) / 86400000)) + i
      // 热身题也不和今天已经出过的主题撞（比如本周主题就是间隔，热身就别再来间隔）
      const wu = [0, 1, 2].map((k) => warmups[(at + k) % warmups.length]).find((x) => !used.has(x.theme)) ?? warmups[at % warmups.length]
      add(wu.theme, wu.level, 'warmup')
      continue
    }
    // 最久没练的两个主题让她挑一个（只剩一个就不用挑）
    const [first, second] = [...pool].sort((a, b) => (lastReview.get(a.id) ?? '').localeCompare(lastReview.get(b.id) ?? ''))
    lastReview.set(first.id, day)
    const level = r.pick(hardest ? [4, 5, 5] : harder ? [3, 3, 4, 4] : [2, 3, 3, 4])
    const main = build(String(out.length), first.id, level, 'review')
    if (second) {
      lastReview.set(second.id, day)
      main.alt = build(`${out.length}b`, second.id, level, 'review')
    }
    out.push(main)
  }
  // 🔥 挑战题：做不做都行，哪个主题都可能（没学过的也算挑战），今天没出过的主题里挑
  if (harder) {
    const used = new Set(out.flatMap((p) => [p.theme, ...(p.alt ? [p.alt.theme] : [])]))
    const theme = rngOf(`${day}:challenge`).pick(THEMES.filter((t) => !used.has(t.id)))
    out.push(build(String(out.length), theme.id, hardest ? 5 : 4, 'challenge'))
  }
  return out
}

/** 这天的思维题（从 12/15 开始；之前没有） */
export function puzzlesFor(day: string): Puzzle[] {
  if (day < PUZZLE_START) return []
  while (planned < day) {
    planned = addDays(planned, 1)
    plans.set(planned, planDay(planned))
  }
  return plans.get(day) ?? []
}

/** 这周的主题（任务牌、答题卡上显示） */
export function themeFor(day: string) {
  const t = themeOf(ORDER[weekIndex(day) % ORDER.length])
  const lesson = LESSONS[weekStart(day)]
  return lesson ? { ...t, goal: lesson.goal } : t
}
