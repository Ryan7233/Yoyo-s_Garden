import { describe, expect, it } from 'vitest'
import { recitesFor } from './reciteTexts'
import { pinyinCardFor } from './pinyinCards'
import { mathHomeworkFor } from './mathHomework'
import { datedTaskNoteFor, splitTitle } from './taskNotes'
import { homeworkTaskIds } from './homeworkDays'

describe('11/24 作业', () => {
  it('《江南》11/23 读熟，11/24 起背诵到下周一', () => {
    expect(recitesFor('2026-11-23').map((t) => [t.title, t.kind ?? 'recite'])).toEqual([['江南', 'read']])
    expect(recitesFor('2026-11-24').map((t) => [t.title, t.kind ?? 'recite'])).toEqual([['江南', 'recite']])
    expect(recitesFor('2026-11-30').map((t) => t.title)).toEqual(['江南', '雨点儿'])
    expect(recitesFor('2026-12-01').map((t) => t.title)).toEqual(['雨点儿'])
    expect(recitesFor('2027-01-01')).toHaveLength(0)
  })
  it('看图写拼音周二到周五每天一部分，正好 81 个词，下周一复默', () => {
    const n = ['2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'].map((d) => pinyinCardFor(d)?.answers?.length)
    expect(n).toEqual([9, 29, 26, 17])
    expect(pinyinCardFor('2026-11-23')?.answers).toHaveLength(72)
  })
  it('数学加法表三种看法；写字上是江南听写', () => {
    expect(mathHomeworkFor('2026-11-24')?.prompts.map((p) => p.kind)).toEqual(['横着看', '竖着看', '斜着看'])
    expect(datedTaskNoteFor('writing', '2026-11-24')?.title).toBe('《江南》听写')
  })
})

describe('11/27 作业', () => {
  it('《雨点儿》读三遍，带课后词语；《江南》还在背', () => {
    const t = recitesFor('2026-11-27')
    expect(t.map((x) => [x.title, x.kind ?? 'recite'])).toEqual([['江南', 'recite'], ['雨点儿', 'read']])
    const y = t[1]
    expect(y.goal).toBe(3)
    expect(y.paragraphs.flat().join('')).toContain('从云彩里落下来')
    expect(y.paragraphs.flat().join('')).toContain('开出了红的花，长出了绿的草')
    expect(y.words?.length).toBe(3)
  })
  it('数学口算卡、周日整理书包提醒校服', () => {
    expect(mathHomeworkFor('2026-11-27')?.title).toBe('口算练习')
    expect(datedTaskNoteFor('pack-bag', '2026-11-29')?.title).toContain('秋季校服')
  })
})

describe('11/30 作业', () => {
  it('写字上挂《雨点儿》《四季》听写，数学加减法表找规律', () => {
    expect(datedTaskNoteFor('writing', '2026-11-30')?.title).toContain('《四季》')
    expect(mathHomeworkFor('2026-11-30')?.prompts.map((p) => p.kind)).toEqual(['横着看', '竖着看', '斜着看', '比一比'])
  })
})

describe('12/1 作业', () => {
  it('看图写拼音第四单元两页一起复习（43 个），数学单元小结四张卡', () => {
    const c = pinyinCardFor('2026-12-01')
    expect(c?.answers).toHaveLength(43)
    expect(c?.title).toContain('明天默写')
    expect(mathHomeworkFor('2026-12-01')?.prompts.map((p) => p.kind)).toEqual(['我会算了', '我会想办法', '我会解决问题', '我会找规律'])
  })
})

describe('12/3 作业', () => {
  it('《对韵歌》读熟 + 背前两句，《拔萝卜》讲一讲；《雨点儿》不再挂', () => {
    const t = recitesFor('2026-12-03')
    expect(t.map((x) => [x.title, x.kind ?? 'recite'])).toEqual([['对韵歌（前两句）', 'recite'], ['对韵歌', 'read'], ['拔萝卜', 'tell']])
    expect(t[0].paragraphs.flat().join('')).toBe('云对雨，雪对风。花对树，鸟对虫。')
    expect(t[1].paragraphs.flat().join('')).toBe('云对雨，雪对风。花对树，鸟对虫。山清对水秀，柳绿对桃红。')
    expect(t[2].words?.[0].items).toEqual(['老公公', '老婆婆', '小姑娘', '小狗', '小猫', '小老鼠'])
    expect(recitesFor('2026-12-05').map((x) => x.title)).toEqual(['对韵歌'])
    expect(new Set(t.map((x) => x.title)).size).toBe(t.length)
  })
  it('数学 10 以内口算', () => {
    expect(mathHomeworkFor('2026-12-03')?.title).toBe('10 以内口算')
  })
})

describe('12/4 作业', () => {
  it('《对韵歌》背全文带课后字词；拼音二三四单元 81 个；数学一分钟挑战', () => {
    const t = recitesFor('2026-12-04')
    expect(t.map((x) => [x.title, x.kind ?? 'recite'])).toEqual([['对韵歌', 'recite']])
    expect(t[0].paragraphs).toHaveLength(3)
    expect(t[0].words?.[0].items).toHaveLength(7)
    expect(pinyinCardFor('2026-12-04')?.answers).toHaveLength(81)
    expect(mathHomeworkFor('2026-12-04')?.prompts.map((p) => p.kind)).toEqual(['算一组', '一分钟挑战', '错的再练'])
  })
})

describe('12/7 作业（请假补课）', () => {
  it('《对韵歌》还在背，《日月明》读三遍带“加一加”；写字上补生字、明天听写；数学凑十', () => {
    const t = recitesFor('2026-12-07')
    expect(t.map((x) => [x.title, x.kind ?? 'recite'])).toEqual([['对韵歌', 'recite'], ['日月明', 'read']])
    expect(t[1].paragraphs.flat().join('')).toBe('日月明，田力男。小大尖，小土尘。二人从，三人众。双木林，三木森。一人不成众，独木不成林。众人一条心，黄土变成金。')
    expect(t[1].words?.[0].items).toHaveLength(8)
    expect(datedTaskNoteFor('writing', '2026-12-07')?.title).toContain('明天听写')
    expect(datedTaskNoteFor('writing', '2026-12-07')?.steps.map((x) => x.text).join('')).toContain('力、男、土、木、心')
    expect(t[0].words?.at(-1)?.items.map((w) => w[0]).join('')).toBe('云雨虫山水')
    expect(t[1].words?.at(-1)?.items.map((w) => w[0]).join('')).toBe('力男土木心')
    expect(mathHomeworkFor('2026-12-07')?.prompts.map((p) => p.kind)).toEqual(['算一组', '凑十朋友', '错的再练'])
  })
})

describe('12/7 写字上两份作业', () => {
  it('听写准备和《阿佛》读后感合成一张卡，各带小标题', () => {
    const n = datedTaskNoteFor('writing', '2026-12-07')!
    expect(n.title).toContain('《阿佛》读后感')
    expect(n.title).toContain('明天听写')
    expect(n.steps.filter((s) => s.head).map((s) => s.head)).toEqual(['补写《日月明》生字，《对韵歌》《日月明》字词明天听写', '《阿佛》读后感'])
    expect(n.steps).toHaveLength(8)
    expect(n.steps.find((s) => s.copy)?.copy).toEqual({ title: '《阿佛》读后感', paragraphs: ['阿佛和别的小老鼠不一样，他采集的东西也不一样。最后，他把采集的东西都分享给了伙伴们。'] })
  })
})

describe('12/8 作业', () => {
  it('《升国旗》读三遍，《小书包》读一遍带文具词；《日月明》不再挂', () => {
    const t = recitesFor('2026-12-08')
    expect(t.map((x) => [x.title, x.kind ?? 'recite', x.goal])).toEqual([['升国旗', 'read', 3], ['小书包', 'read', 1]])
    expect(recitesFor('2026-12-09').map((x) => x.title)).toEqual(['非洲厅汇报（我的部分）', '小小的船'])
    expect(t[0].paragraphs.flat().join('')).toBe('五星红旗，我们的国旗。国歌声中，徐徐升起；迎风飘扬，多么美丽。向着国旗，我们立正；望着国旗，我们敬礼。')
    expect(t[1].paragraphs.flat().join('')).toBe('我的小书包，宝贝真不少。课本作业本，铅笔转笔刀。上课静悄悄，下课不乱跑。天天起得早，陪我去学校。')
  })
  it('写字：小书包听写；阅读：读阿佛带计时；书包：带书和学具，周四带胶棒；数学四种立体图形', () => {
    expect(datedTaskNoteFor('writing', '2026-12-08')?.title).toContain('小书包')
    expect(datedTaskNoteFor('chinese-reading', '2026-12-08')?.steps[0].timer).toBe(15)
    expect(datedTaskNoteFor('pack-bag', '2026-12-08')?.title).toContain('田鼠阿佛')
    expect(datedTaskNoteFor('pack-bag', '2026-12-10')?.title).toContain('胶棒')
    expect(mathHomeworkFor('2026-12-08')?.prompts.map((p) => p.kind)).toEqual(['长方体', '正方体', '圆柱', '球'])
  })
})

describe('12/9 作业', () => {
  it('《小小的船》读三遍；写字是升国旗听写（中五风立正）；阅读读通阿佛；书包带书；数学搭高搭稳', () => {
    const t = recitesFor('2026-12-09').filter((x) => x.kind === 'read')
    expect(t[0].goal).toBe(3)
    expect(t[0].paragraphs.flat().join('')).toBe('弯弯的月儿小小的船。小小的船儿两头尖。我在小小的船里坐，只看见闪闪的星星蓝蓝的天。')
    expect(datedTaskNoteFor('writing', '2026-12-09')?.steps[0].text).toContain('中、五、风、立、正')
    expect(datedTaskNoteFor('chinese-reading', '2026-12-09')?.steps[0].timer).toBe(15)
    expect(datedTaskNoteFor('pack-bag', '2026-12-09')?.title).toContain('田鼠阿佛')
    expect(mathHomeworkFor('2026-12-09')?.prompts.map((p) => p.kind)).toEqual(['搭得高', '谁放下面', '圆柱怎么放', '说一说'])
  })
})

describe('非洲厅汇报脱稿', () => {
  it('从 12/9 起每天背（遮住背），讲第 9–10 页；不写真名', () => {
    const r = recitesFor('2026-12-10').find((x) => x.title.startsWith('非洲厅'))!
    expect(r.kind ?? 'recite').toBe('recite')
    expect(r.paragraphs.flat().join('')).toContain('这就是大自然的智慧。')
    expect(r.paragraphs.at(-1)?.join('')).toBe('我们的探究到这里就结束了，谢谢大家！')
    // 公开仓库：自我介绍不写真名
    expect(r.paragraphs[0][0]).toBe('我是（我的名字）。')
  })
})

describe('12/10 作业', () => {
  it('园地六听写；口头口算；阅读读阿佛；书包：校服、书、胶棒；《小小的船》不再挂', () => {
    expect(recitesFor('2026-12-10').map((x) => x.title)).toEqual(['非洲厅汇报（我的部分）'])
    expect(datedTaskNoteFor('writing', '2026-12-10')?.title).toContain('语文园地六')
    expect(datedTaskNoteFor('chinese-reading', '2026-12-10')?.steps[0].timer).toBe(15)
    expect(datedTaskNoteFor('pack-bag', '2026-12-10')?.steps.map((s) => s.icon)).toEqual(['👕', '📖', '🧴', '🎒'])
    expect(mathHomeworkFor('2026-12-10')?.title).toBe('口头做口算')
  })
})

describe('12/11 作业', () => {
  it('同一天背两篇（非洲厅、升国旗）再读《小小的船》三遍；非洲厅周三家长会展示；口头口算', () => {
    const t = recitesFor('2026-12-11')
    expect(t.map((x) => [x.title, x.kind ?? 'recite'])).toEqual([['非洲厅汇报（我的部分）', 'recite'], ['升国旗', 'recite'], ['小小的船', 'read']])
    expect(t[0]).toMatchObject({ due: '2026-12-16', dueLabel: '周三家长会展示' })
    expect(t[1].paragraphs.flat().join('')).toContain('望着国旗，我们敬礼。')
    expect(recitesFor('2026-12-17').map((x) => x.title)).not.toContain('非洲厅汇报（我的部分）')
    expect(mathHomeworkFor('2026-12-11')?.prompts.map((p) => p.kind)).toEqual(['说一组', '得数一样', '错的再说'])
  })
})

describe('哪天有老师的作业', () => {
  it('12/10：数学、写字、课文、伊顿都有；周六思维题不算老师的', async () => {
    const { homeworkTaskIds } = await import('./homeworkDays')
    expect(homeworkTaskIds('2026-12-10')).toEqual(['math', 'writing', 'recite', 'eton-homework'])
    expect(homeworkTaskIds('2026-12-12')).not.toContain('math')
  })
})

describe('12/17 作业', () => {
  it('会背《两件宝》（明天查）+ 听写和也又才；数学自主复习数与代数', () => {
    const t = recitesFor('2026-12-17')
    expect(t.map((x) => [x.title, x.kind ?? 'recite', x.due])).toEqual([['两件宝', 'recite', '2026-12-18']])
    expect(t[0].paragraphs.flat().join('')).toContain('用脑不用手，啥也办不到。')
    expect(datedTaskNoteFor('writing', '2026-12-17')?.steps[0].text).toContain('和、也、又、才')
    expect(mathHomeworkFor('2026-12-17')?.title).toBe('自主复习 · 数与代数')
  })
})

describe('12/21 作业', () => {
  it('自读《乌鸦喝水》三遍（新版“一颗一颗”）带课后词语；数学分享我的一天，有快到几时和几时刚过', () => {
    const t = recitesFor('2026-12-21')
    expect(t.map((x) => [x.title, x.kind ?? 'recite', x.goal])).toEqual([['乌鸦喝水', 'read', 3]])
    expect(t[0].paragraphs).toHaveLength(3)
    expect(t[0].paragraphs.flat().join('')).toContain('一颗一颗地放进瓶子里')
    expect(t[0].words?.[0].items).toContain('渐渐')
    const m = mathHomeworkFor('2026-12-21')
    expect(m?.title).toBe('分享我的一天 · 用时间说一说')
    expect(m?.prompts.map((p) => p.clock)).toEqual(['7:00', '6:30', '6:55', '9:05', 'quiz'])
    expect(recitesFor('2026-12-22').map((x) => x.title)).not.toContain('乌鸦喝水')
  })
})

describe('12/24 作业', () => {
  it('拼读是汉语拼音表；数学口头练三个数的加减混合；读书和跳绳用每天都有的任务，不另加', async () => {
    expect(pinyinCardFor('2026-12-24')?.title).toBe('复习汉语拼音表')
    expect(mathHomeworkFor('2026-12-24')?.prompts.map((p) => p.kind)).toEqual(['先加后减', '先减后加', '编个小故事', '错的再说'])
    const { homeworkTaskIds } = await import('./homeworkDays')
    expect(homeworkTaskIds('2026-12-24')).toEqual(['math', 'pinyin-reading', 'eton-homework'])
  })
  it('每道题都是一加一减，每一步都在 0–10 之间', () => {
    const all = mathHomeworkFor('2026-12-24')!.prompts.flatMap((p) => [...p.shape.matchAll(/(\d+)\s([+−])\s(\d+)\s([+−])\s(\d+)/g)])
    expect(all).toHaveLength(9)
    const step = (a: number, op: string, b: number) => (op === '+' ? a + b : a - b)
    for (const [text, a, op1, b, op2, c] of all) {
      expect(op1, text).not.toBe(op2)
      const first = step(+a, op1, +b)
      for (const x of [first, step(first, op2, +c)]) {
        expect(x, text).toBeGreaterThanOrEqual(0)
        expect(x, text).toBeLessThanOrEqual(10)
      }
    }
  })
})

describe('12/26 作业（周末两天）', () => {
  it('写字：周日只写拼音，二、三、四单元正好 81 个，不写汉字；下周一不显示', () => {
    const steps = datedTaskNoteFor('writing', '2026-12-27')!.steps
    const lists = steps.filter((s) => s.words)
    expect(lists.every((s) => s.hide === 'pinyin')).toBe(true)
    expect(lists.flatMap((s) => s.words!.map((w) => w.word))).toEqual(pinyinCardFor('2026-12-04')!.answers!.map((a) => a.word))
    expect(datedTaskNoteFor('writing', '2026-12-28')?.title).not.toContain('写拼音')
  })
  it('一格的 key 是汉字：同一步里没有重复的词，步骤里写的个数对', () => {
    for (const d of ['2026-12-26', '2026-12-27']) for (const s of datedTaskNoteFor('writing', d)!.steps) if (s.words) {
      expect(new Set(s.words.map((w) => w.word)).size, s.text).toBe(s.words.length)
      expect(s.text).toContain(`${s.words.length} 个`)
    }
  })
  it('数学：周六算式和解决问题，周日图形和钟表；读书和跳绳不另加', () => {
    expect(mathHomeworkFor('2026-12-26')?.prompts.map((p) => p.kind)).toEqual(['看一看错题', '方框里填几', '比一比', '解决问题'])
    expect(mathHomeworkFor('2026-12-27')?.prompts.map((p) => p.kind)).toEqual(['认图形', '考考我', '我来当老师'])
    for (const d of ['2026-12-26', '2026-12-27']) expect(homeworkTaskIds(d)).toEqual(['math', 'writing', 'eton-homework'])
  })
})

describe('12/28 作业', () => {
  it('写字：7、8 单元看拼音写词语（盖汉字），14 + 18 个，和练习纸一致', () => {
    const lists = datedTaskNoteFor('writing', '2026-12-28')!.steps.filter((s) => s.words)
    expect(lists.map((s) => s.words!.length)).toEqual([14, 18])
    for (const s of lists) {
      expect(s.hide).toBeUndefined()
      expect(s.text).toContain(`${s.words!.length} 个`)
      expect(new Set(s.words!.map((w) => w.word)).size).toBe(s.words!.length)
    }
    expect(lists[0].words![0].word).toBe('日月')
    expect(lists[1].words!.at(-1)!.word).toBe('白天')
  })
  it('数学：讲错题、说思路；读书和跳绳用每天都有的任务，不另加', () => {
    expect(mathHomeworkFor('2026-12-28')?.prompts.map((p) => p.kind)).toEqual(['找一找', '错在哪儿', '讲思路', '再试一道'])
    expect(homeworkTaskIds('2026-12-28').filter((id) => id !== 'eton-homework')).toEqual(['math', 'writing'])
  })
})

describe('12/29 补 7、8 单元看拼音写词语', () => {
  it('词和 12/28 的一样，算老师的作业；只显示一天', () => {
    const words = (id: string, d: string) => datedTaskNoteFor(id, d)?.steps.flatMap((s) => s.words ?? [])
    expect(words('writing', '2026-12-29')).toHaveLength(32)
    expect(words('writing', '2026-12-29')).toEqual(words('writing', '2026-12-28'))
    expect(homeworkTaskIds('2026-12-29')).toContain('writing')
    expect(datedTaskNoteFor('writing', '2026-12-30')).toBeUndefined()
  })
  it('任务牌的大字是作业本身，范围写小字；几份合在一起的不拆', () => {
    expect(splitTitle(datedTaskNoteFor('writing', '2026-12-29')!.title)).toEqual({ main: '7、8 单元看拼音写词语', range: '补昨天的' })
    expect(splitTitle('《江南》听写')).toEqual({ main: '《江南》听写' })
    expect(splitTitle('写拼音 · 第二单元；《江南》听写')).toEqual({ main: '写拼音 · 第二单元；《江南》听写' })
  })
})

describe('12/29 作业', () => {
  it('5、6 单元看拼音写词语单独一张牌（每日拼读），不和补的 7、8 单元合在一起', () => {
    const note = datedTaskNoteFor('pinyin-reading', '2026-12-29')!
    expect(pinyinCardFor('2026-12-29')).toBeUndefined()
    expect(splitTitle(note.title)).toEqual({ main: '5、6 单元看拼音写词语', range: '今天的作业' })
    const lists = note.steps.filter((s) => s.words)
    expect(lists.map((s) => s.words!.length)).toEqual([22, 24])
    for (const s of lists) {
      expect(s.hide).toBeUndefined()
      expect(s.text).toContain(`${s.words!.length} 个`)
      expect(new Set(s.words!.map((w) => w.word)).size).toBe(s.words!.length)
    }
    expect(lists[0].words![0].word).toBe('好了')
    expect(lists[1].words!.at(-1)!.word).toBe('卫生')
    expect(datedTaskNoteFor('pinyin-reading', '2026-12-30')).toBeUndefined()
  })
  it('数学自主复习只显示一天；都算老师的作业', () => {
    expect(mathHomeworkFor('2026-12-29')?.prompts.map((p) => p.kind)).toEqual(['看一看错题', '连着算', '三个数，四道算式', '解决问题'])
    expect(mathHomeworkFor('2026-12-30')).toBeUndefined()
    expect(homeworkTaskIds('2026-12-29')).toEqual(['math', 'writing', 'pinyin-reading', 'eton-homework'])
  })
})
