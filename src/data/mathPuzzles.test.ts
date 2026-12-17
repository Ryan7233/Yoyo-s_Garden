import { describe, expect, it } from 'vitest'
import { addDays } from '../engine/taskDay'
import { PUZZLE_START, THEMES, puzzlesFor, themeFor, type Puzzle } from './mathPuzzles'

// 一整年：三轮多
const DAYS = Array.from({ length: 365 }, (_, i) => addDays(PUZZLE_START, i))
const MAIN = DAYS.flatMap(puzzlesFor)
/** 主题题、复习的另一个选择、第二关，全都算出过的题 */
const ALL: Puzzle[] = MAIN.flatMap((p) => [p, ...(p.alt ? [p.alt] : []), ...(p.twist ? [{ ...p, ...p.twist, id: `${p.id}·第二关`, picture: undefined }] : [])])
const nums = (p: Puzzle) => (p.text.match(/\d+/g) ?? []).map(Number)

/** 比一比：“甲比乙高”串起来，谁没在“比”后面出现过就是最高（最快、最重）的 */
function chainAnswer(p: Puzzle) {
  const facts = [...p.text.matchAll(/(小.)(?:跑得)?比(小.)/g)].map((m) => [m[1], m[2]])
  const top = p.options!.find((x) => !facts.some((f) => f[1] === x))!
  const bottom = p.options!.find((x) => !facts.some((f) => f[0] === x))!
  return /最(高|重|快)/.test(p.text) ? top : bottom
}
/** 照这样排下去：从显示的 7 个里找出几个一组，再数到第 n 个 */
function cycleAnswer(p: Puzzle) {
  const shown = [...p.text.split('\n')[1].replace('……', '')]
  const period = [2, 3].find((k) => shown.every((c, i) => i + k >= shown.length || shown[i + k] === c))!
  return shown[(nums(p)[0] - 1) % period]
}

/** 只看题目里的数字，自己再算一遍答案（不用出题时的算法） */
function solve(p: Puzzle): string {
  const n = nums(p)
  const ans: Record<string, () => number | string> = {
    'queue-front-back': () => n[0] + n[1] + 1,
    'queue-rank': () => n[0] + n[1] - 1,
    'queue-behind': () => n[0] - n[1],
    'queue-ahead-behind': () => n[0] - n[1] - 1,
    'queue-between': () => n[1] - n[0] - 1,
    'queue-two-ends': () => n[0] - n[1] - n[2],
    'queue-mixed': () => n[0] + n[1],
    'time-add': () => n[0] + n[1],
    'time-half': () => n[0] + 1,
    'time-half-before': () => n[0],
    'time-whole-half': () => `${n[0]} 时半`,
    'time-span': () => n[1] - n[0],
    'time-half-add': () => `${n[0] + 1} 时半`,
    'time-before': () => n[0] - n[1],
    'pattern-up': () => n[3] + (n[3] - n[2]),
    'pattern-step': () => n[3] + (n[3] - n[2]),
    'pattern-grow': () => n[4] + (n[4] - n[3]) + 1,
    'pattern-zigzag': () => n[4] + (n[1] - n[0]),
    'pattern-cycle': () => cycleAnswer(p),
    'cmp-diff': () => n[0] - n[1],
    'cmp-more': () => n[0] + n[1],
    'cmp-less': () => n[0] - n[1],
    'even-up': () => (n[0] - n[1]) / 2,
    'even-up-total': () => n[0] / 2 + n[1],
    'gap-trees': () => n[0] - 1,
    'gap-rope': () => n[0] + 1,
    'gap-saw': () => n[0] - 1,
    'gap-saw-count': () => n[0] + 1,
    'gap-stairs': () => n[0] - 1,
    'gap-stairs-ab': () => n[1] - n[0],
    'gap-flags': () => n[1] * (n[0] - 1),
    'gap-circle': () => n[0],
    'gap-two-sides': () => 2 * (n[0] - 1),
    'gap-bell': () => n[1] * (n[0] - 1),
    'cmp-chain': () => n[0] + n[1],
    'pattern-pairs': () => n[4] + 1,
    'time-half-span': () => n[1] - n[0],
    'logic-sum-diff': () => (n[0] + n[1]) / 2,
    'age-sum-diff': () => (n[0] - n[1]) / 2,
    'order-routes-3': () => n[0] * n[1] * n[2],
    'order-split-3': () => {
      let k = 0
      for (let a = 1; a <= n[0]; a++) for (let b = a; b <= n[0]; b++) if (n[0] - a - b >= b) k++
      return k
    },
    'group-rows': () => n[0] * n[1],
    'queue-three': () => n[0] + n[1] + n[2] + 2,
    'queue-back-rank': () => n[0] - n[1] - n[2] + 1,
    'time-wrap': () => n[0] + n[1] - 12,
    'time-wrap-back': () => n[0] - n[1] + 12,
    'time-wrap-half': () => `${n[0] + n[1] - 12} 时半`,
    'pattern-double-gap': () => n[3] + 2 * (n[3] - n[2]),
    'pattern-fib': () => n[3] + n[4],
    'pattern-shrink': () => n[4] - (n[3] - n[4] + 1),
    'cmp-give-equal': () => 2 * n[0],
    'cmp-three-sum': () => n[0] / 3 + n[1],
    'gap-rate-stairs': () => (n[2] / (n[1] - 1)) * (n[4] - 1),
    'gap-rate-trees': () => (n[2] / (n[1] - 1)) * (n[4] - 1),
    'gap-rate-saw': () => (n[1] / (n[0] - 1)) * (n[2] - 1),
    'logic-overlap': () => n[1] + n[2] - n[0],
    'logic-overlap-total': () => n[0] + n[1] - n[2],
    'story-half': () => 2 * (n[0] + n[1]),
    'story-pages-next': () => n[2] - n[1],
    'group-rows-left': () => n[0] * n[1] + n[2],
    'group-boats': () => Math.ceil(n[0] / n[1]),
    'order-digits': () => {
      const count = n[n.length - 1 - (p.text.includes('0 不能') ? 1 : 0)]
      const cards = n.slice(0, count)
      return cards.flatMap((a) => cards.filter((b) => b !== a && a !== 0)).length
    },
    'order-ranked': () => n[0] * (n[0] - 1),
    'age-diff-future': () => (n[2] - 2 * n[1] - n[0]) / 2,
    'age-when-sum': () => (n[2] - n[0] - n[1]) / 2,
    'group-share-left': () => n[0] - n[1] * n[2],
    'group-exchange-back': () => n[0] * n[2],
    'order-pick-two': () => (n[0] * (n[0] - 1)) / 2,
    'gap-saw-time': () => n[0] * (n[1] - 1),
    'logic-rank3': () => chainAnswer(p),
    'logic-rank4': () => chainAnswer(p),
    'logic-same': () => n[0] / 2,
    'logic-add': () => n[1] - n[0],
    'logic-symbols': () => n[1] - n[0] / 2,
    'story-bus': () => n[0] - n[1] + n[2],
    'story-more-sum': () => 2 * n[0] + n[1],
    'story-less-sum': () => 2 * n[0] - n[1],
    'story-back': () => n[2] - n[1] + n[0],
    'story-pages': () => n[1] - n[0] + 1,
    'story-left': () => n[0] - n[1] - n[2],
    'group-share': () => n[0] / n[1],
    'group-legs': () => 2 * n[0] + 4 * n[1],
    'group-exchange': () => n[1] * n[3],
    // 问的是四条腿的（小兔、小狗、小猫）还是两条腿的
    'group-chicken-rabbit': () => (/(小兔|小狗|小猫)有几只/.test(p.text) ? (n[1] - 2 * n[0]) / 2 : n[0] - (n[1] - 2 * n[0]) / 2),
    'order-outfits': () => n[0] * n[1],
    'order-handshake': () => (n[0] * (n[0] - 1)) / 2,
    'order-cards': () => n[0] * (n[0] - 1),
    'order-games': () => (n[0] * (n[0] - 1)) / 2,
    'order-routes': () => n[0] * n[1],
    'order-split': () => Math.floor(n[0] / 2),
    'age-gap': () => n[0] - n[1],
    'age-future': () => n[0] + n[1] + n[2],
    'age-when': () => n[1] - n[0],
    'age-sum': () => n[0] + 2 * n[1],
    'age-sum-back': () => n[0] - 2 * n[1],
  }
  if (!ans[p.form]) throw new Error(`没有核对方法：${p.form}`)
  return String(ans[p.form]())
}

describe('每日数学思维题', () => {
  const required = (d: string) => puzzlesFor(d).filter((p) => p.role !== 'challenge')
  it('上学日 2 道、周末 3 道；开始之前没有；12/16 起每天再加一道可选的挑战题', () => {
    expect(puzzlesFor('2026-12-14')).toEqual([])
    expect(puzzlesFor('2026-12-15')).toHaveLength(2) // 周二，她做过的那天，没有挑战题
    expect(required('2026-12-16')).toHaveLength(2)
    expect(required('2026-12-19')).toHaveLength(3) // 周六
    expect(required('2026-12-20')).toHaveLength(3) // 周日
    for (const d of DAYS.slice(1)) {
      const c = puzzlesFor(d).filter((p) => p.role === 'challenge')
      expect(c, d).toHaveLength(1)
      // ★★★★ 用完了会退到 ★★★（一年里极少）
      expect(c[0].level, d).toBeGreaterThanOrEqual(3)
    }
  })

  it('挑战题和本周主题的难题：头两个月几乎都是 ★★★★★，一年里也大多是', () => {
    const c = MAIN.filter((p) => p.role === 'challenge' && p.id >= '2026-12-17')
    const early = c.filter((p) => p.id < '2027-02-15')
    expect(early.filter((p) => p.level === 5).length / early.length).toBeGreaterThan(0.85)
    expect(c.filter((p) => p.level >= 4).length / c.length).toBeGreaterThan(0.9)
  })

  it('12/16 她做过的题也不变（12/17 起才换成更难的）', () => {
    expect(puzzlesFor('2026-12-16').map((p) => [p.theme, p.level, p.text])).toEqual([
      ['queue', 3, '一队有 7 个小朋友。从前往后数，笑笑是第 3 个。笑笑后面有几人？'],
      ['gap', 2, '一根木头锯了 10 次，锯成了几段？'],
      ['story', 4, '一本书有 19 页。笑笑第一天看了 4 页，第二天看了 2 页。还剩几页没看？'],
    ])
  })

  it('12/17 起：本周主题周四起 ★★★★★，挑战题 ★★★★★，复习 ★★★★ 以上', () => {
    expect(puzzlesFor('2026-12-17')[0]).toMatchObject({ theme: 'queue', level: 5 })
    for (const d of DAYS.slice(2, 60)) {
      for (const p of puzzlesFor(d)) {
        if (p.role === 'review' || p.role === 'warmup') expect(p.level, `${d} ${p.text}`).toBeGreaterThanOrEqual(4)
      }
    }
  })

  it('热身、复习、挑战题：同一种问法三天内尽量不重复（本周主题一周都是一类，不算）', () => {
    const seenOn = new Map<string, string>()
    let repeats = 0,
      total = 0
    for (const d of DAYS.slice(2, 62))
      for (const p of puzzlesFor(d)) {
        if (p.role === 'focus') continue
        total++
        const last = seenOn.get(p.form)
        if (last && addDays(last, 3) > d) repeats++
        seenOn.set(p.form, d)
      }
    expect(repeats / total).toBeLessThan(0.1)
  })

  it('12/15 她做过的两道不变', () => {
    expect(puzzlesFor('2026-12-15').map((p) => [p.theme, p.level, p.text])).toEqual([
      ['queue', 2, '小朋友排队上车。从前往后数，笑笑是第 4 个；从后往前数，笑笑是第 9 个。这一队一共有几人？'],
      ['compare', 1, '笑笑有 16 朵花，淘气有 12 朵花。笑笑比淘气多几朵？'],
    ])
  })

  it('按题目里的数字重算一遍，答案都对（一整年）', () => {
    for (const p of ALL) expect(p.answer, `${p.id} ${p.text}`).toBe(solve(p))
  })

  it('一年里做过的题不再出：同样的说法和数字只出一次（排队前后几人，两个数换过来也算同一道）', () => {
    const mirror = ['queue-front-back', 'queue-rank']
    const sig = (p: Puzzle) => `${p.form}:${p.text.replace(/\d+/g, '#').replace(/笑笑|淘气|你/g, '某')}:${(mirror.includes(p.form) ? nums(p).sort((a, b) => a - b) : nums(p)).join(',')}`
    const seen = new Map<string, string>()
    for (const p of ALL) {
      expect(seen.get(sig(p)), `${p.id} 和 ${seen.get(sig(p))} 重了：${p.text}`).toBeUndefined()
      seen.set(sig(p), p.id)
    }
  })

  it('她以前做过的“前面 7 人、后面 6 人”不会再出', () => {
    const same = ALL.filter((p) => p.form === 'queue-front-back' && nums(p).sort((a, b) => a - b).join() === '6,7')
    expect(same).toEqual([])
  })

  it('同一天里，同一个主题只出一次', () => {
    for (const d of DAYS) {
      const themes = puzzlesFor(d).flatMap((p) => [p.theme, ...(p.alt ? [p.alt.theme] : [])])
      expect(new Set(themes).size, d).toBe(themes.length)
    }
  })

  it('一周一个主题，难度一天天往上：周一 ★ → 周六 ★★★★，周日当小老师', () => {
    expect(themeFor('2026-12-15').name).toBe('排队')
    expect(themeFor('2026-12-21').name).toBe('钟表与时间') // 第二周接学校这周的认钟表
    const week = (mon: string) => Array.from({ length: 7 }, (_, i) => puzzlesFor(addDays(mon, i))[0])
    const w2 = week('2026-12-21')
    expect(w2.map((p) => p.theme)).toEqual(Array(7).fill('time'))
    expect(w2.map((p) => p.level)).toEqual([4, 5, 5, 5, 5, 5, 5])
    expect(w2.map((p) => !!p.teach)).toEqual([false, false, false, false, false, false, true])
    // 她说简单，12/16 起提一档：周三就是 ★★★
    expect(puzzlesFor('2026-12-16')[0]).toMatchObject({ theme: 'queue', level: 3, role: 'focus' })
    // 一轮 10 周学完，第二轮起步 ★★★★
    const r2 = addDays('2026-12-14', 7 * THEMES.length)
    expect(puzzlesFor(r2)[0]).toMatchObject({ theme: 'queue', level: 4 })
  })

  it('复习：学过的主题里挑最久没练的；第一周是热身题', () => {
    expect(puzzlesFor('2026-12-15')[1].role).toBe('warmup')
    // 热身也提了一档：12/16 起没有 ★ 的热身题
    for (const d of DAYS.slice(1, 7)) for (const p of puzzlesFor(d)) if (p.role === 'warmup') expect(p.level, d).toBeGreaterThanOrEqual(2)
    // 第 4 周（比多少）的复习只能是前 3 周学过的（周末复习不够时用热身题）
    for (let i = 0; i < 7; i++)
      for (const p of puzzlesFor(addDays('2027-01-04', i)).slice(1)) if (p.role === 'review') expect(['queue', 'time', 'pattern'], p.id).toContain(p.theme)
    // 第 7、8 周里，前 5 个主题都至少复习到一次
    const reviewed = new Set(DAYS.slice(41, 55).flatMap(puzzlesFor).filter((p) => p.role === 'review').map((p) => p.theme))
    for (const t of THEMES.slice(0, 5)) expect(reviewed, t.id).toContain(t.id)
  })

  it('每个主题四个难度都出过；数字都在 20 以内，答案是正整数或在选项里', () => {
    // ★ 只在 12/15 那天用过（她说简单，之后起步 ★★）
    for (const t of THEMES) for (const l of [4, 5]) expect(ALL.some((p) => p.theme === t.id && p.level === l), `${t.id} ★${l}`).toBe(true)
    for (const p of ALL) {
      for (const x of nums(p)) expect(x, p.text).toBeLessThanOrEqual(20)
      if (p.options) expect(p.options, p.text).toContain(p.answer)
      else {
        expect(Number.isInteger(Number(p.answer)), p.text).toBe(true)
        expect(Number(p.answer), p.text).toBeGreaterThanOrEqual(1)
        expect(Number(p.answer), p.text).toBeLessThanOrEqual(20)
      }
    }
  })

  it('第二关：本周主题题大多有；和原题是同一种题，只改了一个数，答案也变了', () => {
    const focus = MAIN.filter((p) => p.role === 'focus')
    expect(focus.filter((p) => p.twist).length / focus.length).toBeGreaterThan(0.7)
    for (const p of focus) {
      if (!p.twist) continue
      expect(p.twist.form).toBe(p.form)
      expect(p.twist.answer, p.twist.text).not.toBe(p.answer)
      const a = nums(p), b = (p.twist.text.match(/\d+/g) ?? []).map(Number)
      expect(b.length).toBe(a.length)
      expect(b.filter((x, i) => x !== a[i]).length, `${p.text} → ${p.twist.text}`).toBe(1)
    }
  })

  it('复习题有两个主题让她挑；提示分两级：先给方向，再给做法', () => {
    const reviews = MAIN.filter((p) => p.role === 'review')
    expect(reviews.filter((p) => p.alt).length / reviews.length).toBeGreaterThan(0.8)
    for (const p of reviews) if (p.alt) expect(p.alt.theme).not.toBe(p.theme)
    for (const p of ALL) {
      expect(p.idea.length, p.id).toBeGreaterThan(4)
      expect(p.hint.length, p.id).toBeGreaterThan(4)
      expect(p.idea).not.toBe(p.hint)
    }
  })

  it('提示和讲解里的人名都在题目里（不会张冠李戴）', () => {
    const NAMES = ['笑笑', '淘气', '哥哥', '姐姐', '妹妹', '弟弟', '大熊', '小熊', '小兔', '小猫', '小狗', '小丽', '爸爸', '妈妈']
    for (const p of ALL) for (const name of NAMES) {
      if ((p.hint + p.explain).includes(name) && !p.text.includes(name)) expect(`${p.form}：${p.hint} ${p.explain}`, p.text).not.toContain(name)
    }
  })

  it('讲解里的减法不会写成 a − b + b + b（少了括号就算错了）', () => {
    for (const p of ALL) expect(p.explain, p.text).not.toMatch(/− \d+ \+ \d+ \+/)
  })

  it('年龄差的线段图：小的 ■ 个数就是答案', () => {
    for (const p of ALL.filter((x) => x.form === 'age-sum-diff' || x.form === 'age-diff-future')) {
      if (!p.picture) continue
      expect([...p.picture.split('\n')[0]].filter((c) => c === '■').length, p.text).toBe(Number(p.answer))
    }
  })

  it('画出来的小图和答案对得上', () => {
    for (const p of ALL) {
      if (!p.picture) continue
      const pic = [...p.picture]
      const dots = pic.filter((c) => c === '○' || c === '●').length
      if (['queue-front-back', 'queue-rank', 'queue-mixed'].includes(p.form)) expect(dots, p.text).toBe(Number(p.answer))
      if (['queue-between', 'queue-behind', 'queue-ahead-behind', 'queue-two-ends'].includes(p.form)) expect(p.picture!.split('●')[1].length, p.text).toBe(Number(p.answer))
      if (p.form === 'gap-trees') expect(pic.filter((c) => c === '🌸' || c === '🪑').length).toBe(Number(p.answer))
      if (p.form === 'group-share') expect(p.picture!.split(' ').length).toBe(Number(p.answer))
      if (p.form === 'group-chicken-rabbit') expect(pic.filter((c) => c === '🐰' || c === '🐶' || c === '🐱').length).toBe((nums(p)[1] - 2 * nums(p)[0]) / 2)
    }
  })
})
