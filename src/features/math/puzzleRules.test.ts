import { describe, expect, it } from 'vitest'
import { puzzlesFor } from '../../data/mathPuzzles'
import { finished, fresh, hintAfter, needsTwist, triesAllowed } from './puzzleRules'

const withTwist = puzzlesFor('2026-12-18').find((p) => p.twist && !p.options)!
const plain = { ...withTwist, twist: undefined }

describe('思维题不能靠一个一个试蒙对', () => {
  it('填数字的题 3 次、选项题 2 次，家长每解锁一次多 1 次', () => {
    expect(triesAllowed({}, {})).toBe(3)
    expect(triesAllowed({ options: ['a', 'b', 'c'] }, {})).toBe(2)
    expect(triesAllowed({}, { more: 2 })).toBe(5)
    expect(hintAfter({})).toBe(2)
    expect(hintAfter({ options: ['a'] })).toBe(1)
  })

  it('一次做对、错一次再对：做完；错两次以上才对：要过第二关', () => {
    expect(finished(withTwist, { ...fresh, ok: true })).toBe(true)
    expect(finished(withTwist, { ...fresh, ok: true, tries: 1 })).toBe(true)
    const guess = { ...fresh, ok: true, tries: 2 }
    expect(needsTwist(withTwist, guess)).toBe(true)
    expect(finished(withTwist, guess)).toBe(false)
    expect(finished(withTwist, { ...guess, twistOk: true })).toBe(true)
    // 家长讲过就算完；没有第二关的题照常算完
    expect(finished(withTwist, { ...guess, parent: true })).toBe(true)
    expect(finished(plain, guess)).toBe(true)
  })

  it('选项题错一次再对就算像蒙的', () => {
    const opt = { ...withTwist, options: ['8 时', '8 时半', '9 时'] }
    expect(needsTwist(opt, { ...fresh, ok: true, tries: 1 })).toBe(true)
  })
})
