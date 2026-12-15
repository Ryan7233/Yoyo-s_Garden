import { describe, expect, it } from 'vitest'
import { MATH_HOMEWORK, mathHomeworkFor } from './mathHomework'

describe('数学作业', () => {
  it('只在那一天显示', () => {
    expect(mathHomeworkFor('2026-11-16')?.prompts.map((p) => p.kind)).toEqual(['连加', '连减', '加减混合'])
    expect(mathHomeworkFor('2026-11-17')?.title).toBe('让两个人一样多')
  })
  it('日期不重复，每类问题都有问法和算式', () => {
    expect(new Set(MATH_HOMEWORK.map((h) => h.date)).size).toBe(MATH_HOMEWORK.length)
    for (const h of MATH_HOMEWORK) for (const p of h.prompts) expect(p.ask && p.shape).toBeTruthy()
  })
})

describe('周六数学思维', () => {
  it('从 12/12 起每周六一道，都在周六；每道都有三步和家长答案', async () => {
    const { THINKING, mathHomeworkFor } = await import('./mathHomework')
    expect(THINKING.map((t) => t.date)).toEqual(['2026-12-12', '2026-12-19', '2026-12-26', '2027-01-02', '2027-01-09', '2027-01-16'])
    for (const t of THINKING) {
      expect(new Date(`${t.date}T12:00`).getDay(), t.date).toBe(6)
      expect(t.kind).toBe('thinking')
      expect(t.prompts.map((p) => p.kind)[0]).toBe('先猜一猜')
      expect(t.prompts.at(-1)?.kind).toBe('讲给爸爸妈妈听')
      expect(t.parent?.answer.length).toBeGreaterThan(0)
      expect(t.parent?.guide.length).toBeGreaterThanOrEqual(2)
    }
    expect(mathHomeworkFor('2026-12-12')?.title).toBe('凑十：一对都不漏')
    // 12/15 起周六并进每日思维题，旧卡不再挂在数学上
    expect(mathHomeworkFor('2026-12-19')).toBeUndefined()
    expect(mathHomeworkFor('2026-12-12')?.parent?.answer).toContain('5 对')
  })
  it('答案本身算得对', async () => {
    const { THINKING } = await import('./mathHomework')
    const a = (d: string) => THINKING.find((t) => t.date === d)!.parent!.answer
    expect(a('2026-12-19')).toMatch(/^后面两个是 🍌🍌；第 10 个是 🍎/)
    expect(['🍎', '🍌', '🍌'][(10 - 1) % 3]).toBe('🍎')
    expect(a('2027-01-02')).toMatch(/^5 个/)
    expect(9 - 2).toBe(5 + 2)
    expect(a('2027-01-09')).toMatch(/^给 2 颗/)
    expect(a('2027-01-16')).toMatch(/^8 个人：3 \+ 1 \+ 4 = 8/)
  })
})
