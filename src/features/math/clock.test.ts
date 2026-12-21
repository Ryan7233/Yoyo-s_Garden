import { describe, expect, it } from 'vitest'
import { clockAngles, clockHands, clockName, randomClock } from './clock'

describe('认钟表', () => {
  it('整时：分针指 12，时针指着几就是几时', () => {
    expect(clockName('7:00')).toBe('7 时')
    expect(clockHands('7:00')).toBe('分针指着 12，时针指着 7')
    expect(clockAngles('7:00')).toEqual({ hour: 210, minute: 0 })
    expect(clockAngles('12:00')).toEqual({ hour: 0, minute: 0 })
  })
  it('半时：分针指 6，时针走到两个数中间', () => {
    expect(clockName('8:30')).toBe('8 时半')
    expect(clockHands('8:30')).toBe('分针指着 6，时针在 8 和 9 中间')
    expect(clockAngles('8:30')).toEqual({ hour: 255, minute: 180 })
    expect(clockHands('12:30')).toBe('分针指着 6，时针在 12 和 1 中间')
    expect(clockAngles('12:30').hour).toBe(15)
  })
  it('分享我的一天：快到几时、几时刚过', () => {
    expect(clockName('6:55')).toBe('快到 7 时')
    expect(clockName('12:50')).toBe('快到 1 时')
    expect(clockName('9:05')).toBe('9 时刚过')
  })
  it('英语认时间的钟面：分针指到几分，时针也跟着往前走一点', () => {
    expect(clockAngles('10:10')).toEqual({ hour: 305, minute: 60 })
    expect(clockAngles('9:50')).toEqual({ hour: 295, minute: 300 }) // 差 10 分 10 点：时针快到 10 了
    expect(clockAngles('9:40').hour).toBe(290)
  })
  it('考考我只出整时和半时，不连着出同一个', () => {
    const seq = [0.5, 0.2, 0.5, 0.2, 0.9, 0.7]
    let i = 0
    const rand = () => seq[i++ % seq.length]
    const a = randomClock(undefined, rand)
    expect(a).toBe('7:00')
    expect(randomClock(a, rand)).toBe('11:30')
    for (let k = 0; k < 50; k++) expect(randomClock()).toMatch(/^([1-9]|1[0-2]):(00|30)$/)
  })
})
