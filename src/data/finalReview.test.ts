import { describe, expect, it } from 'vitest'
import { FINAL_WRITE_WORDS } from './finalReview'

describe('期末复习：看拼音写词语 1–8 单元', () => {
  const all = FINAL_WRITE_WORDS.flatMap((u) => u.lessons.flatMap((l) => l.words))
  it('五张练习纸、25 个小标题、100 个词，按纸上的顺序', () => {
    expect(FINAL_WRITE_WORDS.map((u) => u.unit)).toEqual(['1–4 单元', '5 单元', '6 单元', '7 单元', '8 单元'])
    expect(FINAL_WRITE_WORDS.flatMap((u) => u.lessons).length).toBe(25)
    expect(all.length).toBe(100)
    expect(all[0]).toEqual({ word: '一天', pinyin: 'yī tiān' })
    expect(all.at(-1)).toEqual({ word: '白天', pinyin: 'bái tiān' })
  })
  it('每个词都是两个字、两个音节，拼音里没有特殊的 ɡ', () => {
    for (const x of all) {
      expect([...x.word], x.word).toHaveLength(2)
      expect(x.pinyin.split(' '), x.word).toHaveLength(2)
      expect(x.pinyin, x.word).not.toContain('ɡ')
    }
  })
})
