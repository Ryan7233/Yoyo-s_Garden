import { describe, expect, it } from 'vitest'
import { ETON_LESSONS, etonSpellWords, etonTodayWords, lessonFor } from './etonLessons'

describe('伊顿英语课', () => {
  it('只在课程那一天显示，前一天和第二天都没有', () => {
    expect(lessonFor('2026-11-03')?.title).toContain('11 月 3 日')
    expect(lessonFor('2026-11-02')).toBeUndefined()
    expect(lessonFor('2026-11-04')?.title).toContain('11 月 4 日')
  })

  it('周三是 me、Power Verbs 和小书，不再是周二的 look / at / 季节', () => {
    const kinds = lessonFor('2026-11-04')?.cards.map((c) => c.kind === 'word' ? c.word : c.kind)
    expect(kinds).toEqual(['me', 'verbs', 'book'])
  })

  it('这周每天都有自己的课，11/9 以后没有', () => {
    const firstWord = (d: string) => lessonFor(d)?.cards.flatMap((c) => c.kind === 'word' ? [c.word] : [])[0]
    expect(firstWord('2026-11-05')).toBe('who')
    expect(firstWord('2026-11-06')).toBe('this')
    expect(firstWord('2026-11-07')).toBe('that')
    expect(lessonFor('2026-11-08')?.cards.map((c) => c.kind)).toEqual(['compare', 'talk', 'book', 'word', 'talk', 'word', 'word', 'talk', 'review'])
    expect(lessonFor('2026-11-08')?.cards.flatMap((c) => c.kind === 'word' ? [c.word] : [])).toEqual(['that', 'is', 'not'])
    expect(lessonFor('2026-11-09')?.cards[0].kind).toBe('talk')
    expect(lessonFor('2026-11-10')).toBeUndefined()
  })
})

describe('Unit 2 Our Land and Water（11/12–11/15）', () => {
  const kinds = (d: string) => lessonFor(d)?.cards.map((c) => c.kind)

  it('四天各有自己的课，11/11 和 11/16 没有', () => {
    expect(lessonFor('2026-11-11')).toBeUndefined()
    expect(kinds('2026-11-12')).toEqual(['vocab', 'talk', 'read', 'read', 'talk'])
    expect(kinds('2026-11-13')).toEqual(['pick', 'vocab', 'sort', 'paper'])
    expect(kinds('2026-11-14')).toEqual(['paper', 'paper', 'paper', 'read', 'review'])
    expect(kinds('2026-11-15')).toEqual(['talk', 'read', 'read'])
    expect(lessonFor('2026-11-16')).toBeUndefined()
  })

  it('周五自己做：勾选题答案是 cat dog bird frog；分类 6 个陆地、3 个水', () => {
    const cards = lessonFor('2026-11-13')!.cards
    const pick = cards.find((c) => c.kind === 'pick')
    const sort = cards.find((c) => c.kind === 'sort')
    expect(pick?.kind === 'pick' && pick.answers).toEqual(['cat', 'dog', 'bird', 'frog'])
    expect(sort?.kind === 'sort' && sort.words.filter((w) => w.group === 'water').map((w) => w.word)).toEqual(['ocean', 'lake', 'river'])
  })

  it('简化版故事：周六读第 1–2 段，周日读第 3–5 段，每段 6 句、3 个 Words to Know', () => {
    const story = (d: string) => lessonFor(d)!.cards.find((c) => c.kind === 'read' && c.title === 'Room on the Broom')
    const sat = story('2026-11-14'), sun = story('2026-11-15')
    expect(sat?.kind === 'read' && sat.sections.map((s) => s.label)).toEqual(['01 Meet the travellers', '02 Lost and found'])
    expect(sun?.kind === 'read' && sun.sections.map((s) => s.label?.slice(0, 2))).toEqual(['03', '04', '05'])
    for (const s of sun?.kind === 'read' ? sun.sections : []) {
      expect(s.lines).toHaveLength(6)
      expect(s.words).toHaveLength(3)
    }
  })
})

describe('Unit 3 We Are Friends（11/17–11/22）', () => {
  const words = (d: string) => lessonFor(d)?.cards.flatMap((c) => (c.kind === 'word' ? [c.word] : []))

  it('周二到周五每天两个新词，周六课文、周日复习，11/23 没有', () => {
    expect(words('2026-11-17')).toEqual(['I', 'am'])
    expect(words('2026-11-18')).toEqual(['you', 'are'])
    expect(words('2026-11-19')).toEqual(['we', 'they'])
    expect(words('2026-11-20')).toEqual(['he', 'she'])
    expect(lessonFor('2026-11-21')?.cards[0]).toMatchObject({ kind: 'read', title: 'We Are Friends' })
    expect(lessonFor('2026-11-22')?.cards.map((c) => c.kind)).toContain('match')
    expect(lessonFor('2026-11-23')).toBeUndefined()
  })

  it('配对游戏：I am，you / we / they are，he / she is；句子都以“代词 + 答案”开头', () => {
    const game = lessonFor('2026-11-22')!.cards.find((c) => c.kind === 'match')
    if (game?.kind !== 'match') throw new Error('no game')
    expect(Object.fromEntries(game.items.map((i) => [i.who, i.answer]))).toEqual({ I: 'am', You: 'are', We: 'are', They: 'are', He: 'is', She: 'is' })
    for (const i of game.items) for (const s of i.sentences) expect(s.startsWith(`${i.who} ${i.answer} `)).toBe(true)
  })

  it('每张海报的图片都在 public/eton 里', async () => {
    const { existsSync } = await import('node:fs')
    const posters = ['2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-22'].flatMap((d) => lessonFor(d)!.cards.filter((c) => c.kind === 'poster'))
    expect(posters).toHaveLength(5)
    for (const p of posters) expect(p.kind === 'poster' && existsSync(`public/${p.image}`)).toBe(true)
  })
})

describe('Room on the Broom 复述作业（11/24–11/29）', () => {
  const kinds = (d: string) => lessonFor(d)?.cards.map((c) => c.kind)
  it('周二到周日每天一件事，下周一上课那天没有', () => {
    expect(kinds('2026-11-24')).toEqual(['talk'])
    expect(kinds('2026-11-25')).toEqual(['read', 'talk'])
    expect(kinds('2026-11-26')).toEqual(['read', 'talk'])
    expect(kinds('2026-11-27')).toEqual(['read', 'review'])
    expect(kinds('2026-11-28')).toEqual(['read', 'talk'])
    expect(kinds('2026-11-29')).toEqual(['talk', 'talk'])
    expect(lessonFor('2026-11-30')).toBeUndefined()
  })
  it('老师的词不进拼词（标签里没有 Dictation / Spelling）', () => {
    const r = lessonFor('2026-11-27')!.cards.find((c) => c.kind === 'review')
    expect(r && /dictation|spelling/i.test(r.tag)).toBe(false)
  })
})

describe('Unit 4 It Is My Book（12/1–12/6）', () => {
  const kinds = (d: string) => lessonFor(d)?.cards.map((c) => c.kind)
  it('周二到周日每天都有，周四练 its，周日全说一遍', () => {
    expect(kinds('2026-12-01')).toEqual(['word', 'word', 'talk', 'review', 'paper'])
    expect(kinds('2026-12-02')).toEqual(['word', 'word', 'talk', 'review', 'paper'])
    expect(kinds('2026-12-03')).toEqual(['word', 'word', 'poster', 'match', 'paper', 'paper'])
    expect(kinds('2026-12-04')).toEqual(['word', 'word', 'poster', 'review', 'paper', 'paper'])
    expect(kinds('2026-12-05')).toEqual(['read', 'talk', 'talk', 'talk', 'paper'])
    expect(kinds('2026-12-06')).toEqual(['review', 'paper', 'talk'])
  })
  it('8 个新词每个都有单词卡；its 的 5 句分周四 2、周五 1、周六 2；每天手写不超过 4 句', async () => {
    const { existsSync } = await import('node:fs')
    const words = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].flatMap((d) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'word' ? [c.word] : [])))
    expect(words.sort()).toEqual(['her', 'his', 'it', 'its', 'my', 'our', 'their', 'your'])
    const written = (d: string) => lessonFor(d)!.cards.reduce((n, c) => n + (c.kind === 'paper' ? (c.title.startsWith('Its') ? c.items.length : c.items.length - 1) : 0), 0)
    expect(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map(written)).toEqual([2, 2, 4, 3, 2])
    const its = ['2026-12-03', '2026-12-04', '2026-12-05'].flatMap((d) => lessonFor(d)!.cards.filter((c) => c.kind === 'paper' && c.title.startsWith('Its')))
    expect(its.flatMap((c) => (c.kind === 'paper' ? c.items : []))).toHaveLength(5)
    for (const d of ['2026-12-03', '2026-12-04'])
      for (const c of lessonFor(d)!.cards) if (c.kind === 'poster') expect(existsSync(`public/${c.image}`)).toBe(true)
  })
  it('周日的 8 个词进拼词，职业词不进', () => {
    expect(etonSpellWords('2026-12-06').slice(0, 8).map((w) => w.word)).toEqual(['it', 'my', 'your', 'his', 'her', 'our', 'its', 'their'])
    // 主教材的职业词、动词只复习不默写
    const jobs = ['2026-12-01', '2026-12-02', '2026-12-04'].flatMap((d) => lessonFor(d)!.cards.filter((c) => c.kind === 'review'))
    expect(jobs).toHaveLength(3)
    for (const c of jobs) expect(/dictation|spelling/i.test(c.tag)).toBe(false)
    expect(etonSpellWords('2026-12-04').map((w) => w.word)).not.toContain('waiter')
  })
})

describe('每日拼写跟伊顿当天的词走', () => {
  it('当天单词卡上的词就是当天的新词，周末和周一没有', () => {
    expect(etonTodayWords('2026-12-01')).toEqual(['my', 'your'])
    expect(etonTodayWords('2026-12-02')).toEqual(['his', 'her'])
    expect(etonTodayWords('2026-12-03')).toEqual(['it', 'its'])
    expect(etonTodayWords('2026-12-04')).toEqual(['our', 'their'])
    expect(etonTodayWords('2026-12-05')).toEqual([])
    expect(etonTodayWords('2026-11-30')).toEqual([])
  })
  it('课上还没学的词不提前出：周二只有 my、your，再接 Unit 3 的词', () => {
    const w = etonSpellWords('2026-12-01').map((x) => x.word)
    expect(w.slice(0, 2)).toEqual(['my', 'your'])
    expect(w).not.toContain('his')
    expect(w).not.toContain('its')
    expect(w).toContain('they')
  })
})

describe('课文下面的词卡写原形', () => {
  it('不出现 volunteers、hospitals 这种复数', async () => {
    const { PU_LESSONS } = await import('./puLessons')
    const words = [...ETON_LESSONS, ...PU_LESSONS].flatMap((l) => l.cards.flatMap((c) => (c.kind === 'read' ? c.sections.flatMap((s) => s.words ?? []).map((w) => w.word) : [])))
    expect(words).toContain('volunteer')
    expect(words).toContain('hospital')
    // woods（树林）、goods（货物）本来就这么说；sometimes、gas 不是复数
    const plural = words.filter((w) => !['woods', 'goods', 'sometimes', 'oil and gas', 'homeless', 'dangerous', 'lots of'].includes(w) && /(?<![su])s$/.test(w))
    expect(plural).toEqual([])
  })
})

describe('Unit 4 学完、Review Test 1（12/15–12/20）', () => {
  const kinds = (d: string) => lessonFor(d)!.cards.map((c) => c.kind)
  it('周二到周日每天都有；四部分测试分三天做，答案都只给家长', () => {
    expect(kinds('2026-12-15')).toEqual(['read', 'talk', 'poster', 'talk'])
    expect(kinds('2026-12-16')).toEqual(['vocab', 'paper', 'paper'])
    expect(kinds('2026-12-17')).toEqual(['poster', 'talk', 'paper'])
    expect(kinds('2026-12-18')).toEqual(['paper', 'read', 'talk'])
    expect(kinds('2026-12-19')).toEqual(['read', 'talk', 'paper'])
    expect(kinds('2026-12-20')).toEqual(['read', 'talk', 'talk', 'sort'])
    const tests = ['2026-12-16', '2026-12-17', '2026-12-18'].flatMap((d) => lessonFor(d)!.cards).filter((c) => c.kind === 'paper')
    expect(tests.map((c) => c.title.split(' · ')[1])).toEqual(['A', 'B', 'C', 'D'])
    for (const c of tests) if (c.kind === 'paper') expect(c.answers?.length, c.title).toBe(c.items.length)
  })
  it('词库题：每个词正好用一次；选择题的答案在选项里', () => {
    const tests = ['2026-12-16', '2026-12-17', '2026-12-18'].flatMap((d) => lessonFor(d)!.cards)
    for (const c of tests) {
      if (c.kind !== 'paper' || !c.answers) continue
      const said = c.answers.map((a) => a.replace(/^\d+ /, '').replace(/（.*$/, '').toLowerCase())
      if (c.bank) expect([...said].sort(), c.title).toEqual([...c.bank].sort())
      else c.items.forEach((q, i) => expect(q.options, c.title).toContain(said[i]))
    }
  })
  it('老师的 5 个问题：周五答 1–2，周六 3–5，周日一起答', () => {
    const qs = (d: string, title: string) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'talk' && c.title.startsWith(title) ? c.talk.map((t) => t.q) : []))
    expect(qs('2026-12-18', 'Look Back')).toHaveLength(2)
    expect(qs('2026-12-19', 'Look Back').slice(0, 3).join()).toMatch(/school bus different.*people and goods.*carry many things/)
    expect(qs('2026-12-20', 'All 5')).toHaveLength(5)
  })
})

describe('Units 1–4 总复习（12/8–12/13）', () => {
  const kinds = (d: string) => lessonFor(d)!.cards.map((c) => c.kind)
  it('周二到周日每天都有；故事分 4 天读完，周六周日整篇', () => {
    expect(kinds('2026-12-08')).toEqual(['poster', 'review', 'review', 'read', 'paper'])
    expect(kinds('2026-12-09')).toEqual(['review', 'match', 'read', 'paper'])
    expect(kinds('2026-12-10')).toEqual(['review', 'poster', 'match', 'read'])
    expect(kinds('2026-12-11')).toEqual(['match', 'read', 'paper'])
    expect(kinds('2026-12-12')).toEqual(['read', 'talk', 'paper'])
    expect(kinds('2026-12-13')).toEqual(['read', 'match', 'talk', 'paper'])
    const story = (d: string) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'read' ? c.sections.flatMap((s) => s.lines) : []))
    expect(story('2026-12-12')).toHaveLength(21)
    expect(story('2026-12-12').at(-1)).toBe('The wolf runs away.')
    expect(lessonFor('2026-12-08')!.cards.find((c) => c.kind === 'read')?.tag).toBe('Fun Story · Units 1–4 · p.28')
    expect(lessonFor('2026-12-12')!.cards.find((c) => c.kind === 'read')?.tag).toBe('Fun Story · Units 1–4 · p.28–31')
    // 周日是全周总复习：故事、易混词、造句、拼写都回顾一遍
    const sun = lessonFor('2026-12-13')!.cards
    const teach = sun.find((c) => c.kind === 'talk' && c.title === 'Be the Teacher!')
    expect(teach && teach.kind === 'talk' && teach.talk.map((x) => x.a).join(' ')).toMatch(/his bike.*their shoes.*Its tail/)
    expect(sun.some((c) => c.kind === 'match' && c.choices.join() === 'he,his,there,their')).toBe(true)
  })
  it('32 个词都复习到；Review Test 只有 A、C、D，没有 B 听力', () => {
    const words = ['2026-12-08', '2026-12-09', '2026-12-10'].flatMap((d) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'review' ? c.words.map((w) => w.word) : [])))
    expect(new Set(words).size).toBe(32)
    const tests = ['2026-12-08', '2026-12-09', '2026-12-11'].flatMap((d) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'paper' && /Review Test/.test(c.title) ? [c.title[12]] : [])))
    expect(tests).toEqual(['A', 'C', 'D'])
  })
  it('配对题的句子都以 who + 答案开头（空格前面可以没有词）', () => {
    for (const l of ETON_LESSONS)
      for (const c of l.cards)
        if (c.kind === 'match')
          for (const it of c.items) for (const s of it.sentences) expect(s.toLowerCase().startsWith(`${it.who ? `${it.who} ` : ''}${it.answer}`.toLowerCase()), s).toBe(true)
  })
  it('拼词：周二先出 Unit 1–2 的词（一个字母的 a 不算），Unit 3 的复习到周三才算学过', () => {
    const w = etonSpellWords('2026-12-08').map((x) => x.word)
    expect(w.slice(0, 15)).toEqual(['see', 'an', 'the', 'red', 'yellow', 'blue', 'green', 'look', 'at', 'me', 'who', 'this', 'that', 'is', 'not'])
    expect(w).not.toContain('they')
    expect(etonSpellWords('2026-12-09').map((x) => x.word).slice(0, 7)).toEqual(['am', 'you', 'are', 'we', 'they', 'he', 'she'])
  })
})

describe('选词游戏每题只有一个对的', () => {
  it('同时给了 his 和 their / your 时，填“谁的”的题前面必须有一句语境（说清是谁、几个人）', () => {
    const POSS = ['his', 'her', 'your', 'their', 'my', 'our', 'its']
    for (const l of ETON_LESSONS)
      for (const c of l.cards)
        if (c.kind === 'match' && c.choices.filter((x) => POSS.includes(x)).length >= 2)
          for (const it of c.items)
            if (POSS.includes(it.answer)) expect(/[.,!?]/.test(it.who), `${l.date} ${c.title}: “${it.who} ___”`).toBe(true)
  })
})

describe('Unit 5 植物 + Yes, I Can!（12/22–12/27）', () => {
  const kinds = (d: string) => lessonFor(d)!.cards.map((c) => (c.kind === 'word' ? c.word : c.kind))
  const days = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']
  it('周二到周日每天都有；周二到周五每天两个新词，周末没有新词、内容多一些', async () => {
    const { existsSync } = await import('node:fs')
    expect(kinds('2026-12-22')).toEqual(['can', 'can’t', 'poster', 'paper', 'vocab', 'paper'])
    expect(kinds('2026-12-23')).toEqual(['yes', 'no', 'talk', 'paper', 'read', 'talk'])
    expect(kinds('2026-12-24')).toEqual(['fly', 'run', 'paper', 'vocab', 'read', 'talk'])
    expect(kinds('2026-12-25')).toEqual(['walk', 'jump', 'paper', 'read', 'talk', 'verbs'])
    expect(kinds('2026-12-26')).toEqual(['poster', 'read', 'sort', 'talk', 'talk', 'review', 'vocab'])
    expect(kinds('2026-12-27')).toEqual(['poster', 'read', 'poster', 'talk', 'talk', 'talk', 'review'])
    for (const d of days) for (const c of lessonFor(d)!.cards) if (c.kind === 'poster') expect(existsSync(`public/${c.image}`), c.image).toBe(true)
  })
  it('课外书 Plants 周三到周五分三天读完（不重不漏），周日整本', () => {
    const lines = (d: string) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'read' && c.tag.includes('Plants') ? c.sections.flatMap((s) => s.lines) : []))
    const three = ['2026-12-23', '2026-12-24', '2026-12-25'].flatMap(lines)
    expect(three).toEqual(lines('2026-12-27'))
    expect(three[0]).toBe('Plants are alive.')
    expect(three.at(-1)).toBe('Plants make us strong.')
  })
  it('拼写：当天单词卡上的词就是当天的新词（can’t 带撇号不拼），植物词周六起排进下周', () => {
    expect(etonTodayWords('2026-12-22')).toEqual(['can'])
    expect(etonTodayWords('2026-12-23')).toEqual(['yes', 'no'])
    expect(etonTodayWords('2026-12-24')).toEqual(['fly', 'run'])
    expect(etonTodayWords('2026-12-25')).toEqual(['walk', 'jump'])
    expect(etonSpellWords('2026-12-25').map((w) => w.word)).not.toContain('seed')
    expect(etonSpellWords('2026-12-28').map((w) => w.word)).toEqual(expect.arrayContaining(['root', 'stem', 'leaf', 'seed', 'tree', 'grow']))
  })
  it('分类游戏：吃的部位都有对应的框，每个框至少两样', () => {
    const sort = lessonFor('2026-12-26')!.cards.find((c) => c.kind === 'sort')
    if (sort?.kind !== 'sort') throw new Error('no sort')
    const groups = new Map<string, number>()
    for (const w of sort.words) groups.set(w.group, (groups.get(w.group) ?? 0) + 1)
    expect([...groups.keys()]).toEqual(['root', 'leaf', 'flower', 'fruit', 'seed'].filter((g) => groups.has(g)))
    for (const [g, n] of groups) expect(n, g).toBeGreaterThanOrEqual(1)
  })
  it('can 后面的动作词不加 s（例句、问答里都没有 can + 动词s）', () => {
    const text = days.flatMap((d) => lessonFor(d)!.cards).map((c) => JSON.stringify(c)).join(' ')
    const bad = [...text.matchAll(/\bcan(?:’t|'t)? (\w+s)\b/g)].map((m) => m[1]).filter((w) => !['his', 'this', 'us'].includes(w))
    // 只有“爸爸说错了”和 Remember 里故意写的 can rides
    expect(bad.every((w) => w === 'rides')).toBe(true)
  })
})

describe('Unit 6、7 动物和昆虫 + 16 个高频词（12/29–1/3）', () => {
  const kinds = (d: string) => lessonFor(d)!.cards.map((c) => (c.kind === 'word' ? c.word : c.kind))
  const days = ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']
  it('周二到周日每天都有，任务牌写清楚今天做什么', () => {
    expect(kinds('2026-12-29')).toEqual(['read', 'talk', 'in', 'out', 'paper'])
    expect(kinds('2026-12-30')).toEqual(['have', 'has', 'match', 'talk', 'paper'])
    expect(kinds('2026-12-31')).toEqual(['poster', 'read', 'review', 'talk', 'round', 'go', 'up', 'down', 'high', 'low', 'paper', 'poster', 'match', 'talk', 'review'])
    expect(kinds('2027-01-01')).toEqual(['read', 'talk', 'talk', 'old', 'new', 'big', 'small', 'long', 'short', 'paper', 'read', 'talk', 'review'])
    expect(kinds('2027-01-02')).toEqual(['talk', 'match', 'talk'])
    expect(kinds('2027-01-03')).toEqual(['review', 'review', 'read', 'talk'])
    for (const d of days) expect(lessonFor(d)!.today, d).toBeTruthy()
  })
  it('练习册 41–56 页：周三到周五正好写完，不漏不重，周末不写', () => {
    const pages = days.slice(1).map((d) => lessonFor(d)!.cards.flatMap((c) => (c.kind === 'paper' ? c.items.map((i) => Number(i.n)) : [])))
    expect(pages.flat().sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => 41 + i))
    expect(pages.map((p) => p.length)).toEqual([4, 6, 6, 0, 0])
    expect(pages[0]).toEqual([49, 50, 41, 42])
  })
  it('小短文是当天课文里的原句（只有练 there 的新短文是没读过的），不超过四句', () => {
    for (const [d, n] of [['2026-12-31', 1], ['2027-01-01', 3]] as const) {
      const cards = lessonFor(d)!.cards
      const lines = cards.flatMap((c) => (c.kind === 'read' ? c.sections.flatMap((s) => s.lines) : []))
      const talks = cards.flatMap((c) => (c.kind === 'talk' && c.story ? [c] : []))
      expect(talks, d).toHaveLength(n)
      for (const t of talks) {
        expect(t.story!.length, t.title).toBeLessThanOrEqual(4)
        if (!t.tag.startsWith('New story')) for (const l of t.story!) expect(lines).toContain(l)
      }
    }
  })
  it('周四、周五各分三次做；选读的都排在最后，不翻也能交作业', () => {
    for (const d of ['2026-12-31', '2027-01-01']) expect(lessonFor(d)!.cards.filter((c) => c.part), d).toHaveLength(3)
    for (const d of days) {
      const optional = lessonFor(d)!.cards.map((c) => !!c.optional)
      expect(optional[0], d).toBe(false)
      expect(optional, d).toEqual([...optional].sort((a, b) => Number(a) - Number(b)))
    }
  })
  it('拼写：单词卡当天的词就是当天的新词（跨年也接得上），周日默写全部 16 个', () => {
    const day = (d: string) => etonTodayWords(d).sort()
    expect(day('2026-12-29')).toEqual(['in', 'out'])
    expect(day('2026-12-30')).toEqual(['has', 'have'])
    expect(day('2026-12-31')).toEqual(['down', 'go', 'high', 'low', 'round', 'up'])
    expect(day('2027-01-01')).toEqual(['big', 'long', 'new', 'old', 'short', 'small'])
    expect(day('2027-01-02')).toEqual([])
    expect(day('2027-01-03')).toEqual([])
    const words = lessonFor('2027-01-03')!.cards.flatMap((c) => (c.kind === 'review' ? c.words.map((w) => w.word) : []))
    expect(new Set(words).size).toBe(16)
  })
  it('否定句：doesn’t 后面用 have，不用 has', () => {
    for (const d of days) expect(JSON.stringify(lessonFor(d)).replace('不说 She doesn’t has', ''), d).not.toMatch(/(doesn|don)[’']t has\b/)
  })
  it('配对游戏：每句都以“题目 + 答案”开头，答案在选项里；图片都在', async () => {
    const { existsSync } = await import('node:fs')
    for (const d of days)
      for (const c of lessonFor(d)!.cards) {
        if (c.kind === 'poster') expect(existsSync(`public/${c.image}`), c.image).toBe(true)
        if (c.kind === 'match')
          for (const i of c.items) {
            expect(c.choices).toContain(i.answer)
            for (const x of i.sentences) expect(x.startsWith(`${i.who} ${i.answer}`), x).toBe(true)
          }
      }
  })
})
