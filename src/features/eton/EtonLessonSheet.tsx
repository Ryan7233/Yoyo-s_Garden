import { useEffect, useRef, useState } from 'react'
import { groupsOf, posterUrl } from '../../data/etonLessons'
import { ClockFace } from '../math/ClockFace'
import type { BookCard, ClocksCard, CompareCard, EtonLesson, LessonCard, PaperCard, PosterCard, ReadCard, ReviewCard, TalkCard, TopicCard, VerbsCard, VocabCard, WordCard } from '../../data/etonLessons'
import { Modal } from '../../ui/Modal'
import { Answer, Say, speakEn } from './Say'
import { DayChips, type DayPick } from '../../ui/DayChips'
import { BookPages, useBookPages } from './BookPages'
import { useSticky } from '../../ui/sticky'
import { MatchView, PickView, SortView } from './EtonPractice'
import { WitnessPin } from '../parent/WitnessPin'
import './eton.css'

/**
 * 伊顿英语课：一张一张翻看当天的单词卡和课本要点，点单词或句子能听发音。
 * onFinish：这周作业还没打卡时，看完最后一张点“学完了”就交作业（等家长确认）
 */
export function EtonLessonSheet({ lesson, heading = '📒 伊顿英语', days, onFinish, onClose }: { lesson: EtonLesson; heading?: string; days?: DayPick; onFinish?: () => Promise<unknown>; onClose: () => void }) {
  // 翻到第几张存一天：关掉再打开接着看
  const [at, setAt] = useSticky<number>(`eton:${heading}:${lesson.date}`, () => 0, (n) => Math.min(Math.max(0, n), lesson.cards.length - 1))
  const top = useRef<HTMLDivElement>(null)
  // 翻到下一张时回到最上面
  useEffect(() => {
    top.current?.closest('.modal-backdrop')?.scrollTo({ top: 0 })
  }, [at])
  const card = lesson.cards[at]
  const last = at === lesson.cards.length - 1
  // 一天分几次做：显示现在是第几次，下一张换到下一次时提醒可以歇一歇
  const part = lesson.cards.slice(0, at + 1).findLast((c) => c.part)?.part
  const next = lesson.cards[at + 1]
  // 后面只剩选读的：这里就能交作业，想读再接着翻
  const enough = last || !!next.optional
  const finish = async () => { await onFinish?.(); onClose() }

  return (
    <Modal wide onClose={onClose}>
      <div className="eton" ref={top}>
        <div className="eton-head">
          <h2 className="modal-title">{heading} · {lesson.title}</h2>
          <span className="eton-page num" aria-live="polite">{at + 1} / {lesson.cards.length}</span>
        </div>
        {days && <DayChips {...days} />}
        {part && <p className="eton-part">{part}</p>}

        {/* 按“哪天第几张”换 key：两张同类卡挨着（Review Test A、B）时不会把上一张的状态（已解锁的答案、遮词）带过去 */}
        <CardView key={`${lesson.date}:${at}`} card={card} />

        <p className="eton-hint hint">点一下单词或句子，可以听发音 🔊</p>
        {next?.part && <p className="eton-rest">🌼 这一次做完啦！可以先歇一歇，待会儿再打开会接着这里。</p>}
        <div className="modal-actions">
          <button className="btn btn-ghost btn-big" disabled={at === 0} onClick={() => setAt(at - 1)}>← 上一张</button>
          {!last && <button className={`btn ${enough ? 'btn-ghost' : 'btn-primary'} btn-big`} onClick={() => setAt(at + 1)}>{enough ? '📚 我还想继续' : '下一张 →'}</button>}
          {enough && <button className="btn btn-primary btn-big" onClick={finish}>{onFinish ? '学完了，交作业 ✓' : '看完啦'}</button>}
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>关闭（翻到第几张会记住）</button>
        </div>
      </div>
    </Modal>
  )
}

function CardView({ card }: { card: LessonCard }) {
  switch (card.kind) {
    case 'word': return <WordView card={card} />
    case 'topic': return <TopicView card={card} />
    case 'verbs': return <VerbsView card={card} />
    case 'book': return <BookView card={card} />
    case 'compare': return <CompareView card={card} />
    case 'talk': return <TalkView card={card} />
    case 'review': return <ReviewView card={card} />
    case 'vocab': return <VocabView card={card} />
    case 'sort': return <SortView card={card} />
    case 'pick': return <PickView card={card} />
    case 'read': return <ReadView card={card} />
    case 'paper': return <PaperView card={card} />
    case 'poster': return <PosterView card={card} />
    case 'match': return <MatchView card={card} />
    case 'clocks': return <ClocksView card={card} />
  }
}

function Remember({ say, not }: { say: string; not: string }) {
  return (
    <div className="eton-remember">
      <span>✓ <b>{say}</b></span>
      <span className="eton-not">✗ <s>{not}</s></span>
    </div>
  )
}

function Talk({ talk }: { talk: { q: string; a: string }[] }) {
  return (
    <div className="eton-lines">
      {talk.map((t) => (
        <div key={t.q} className="eton-qa">
          <Say text={t.q} className="q" />
          <Answer text={t.a} />
        </div>
      ))}
    </div>
  )
}

function WordView({ card }: { card: WordCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <div className="eton-hero">
        <button className="eton-word" onClick={() => speakEn(card.word)} aria-label={`听：${card.word}`}>{card.word}</button>
        <span className="eton-meaning">{card.meaning}</span>
      </div>

      <section className="eton-block">
        <h3 className="eton-sub">Spell it</h3>
        <div className="eton-tiles">
          {card.spell.map((l, i) => <span key={i} className={`eton-tile t${i % 2}`}>{l}</span>)}
        </div>
        <p className="eton-tip">{card.tip}</p>
      </section>

      {card.family && (
        <section className="eton-block">
          <h3 className="eton-sub">Word family</h3>
          <div className="eton-grid four">
            {card.family.map((f) => (
              <button key={f.head} className="eton-chip" onClick={() => speakEn(f.head + f.tail)}>
                {f.head}<b>{f.tail}</b>
              </button>
            ))}
          </div>
        </section>
      )}

      {card.places && (
        <section className="eton-block">
          <h3 className="eton-sub">Where?</h3>
          <div className="eton-grid three">
            {card.places.map((p) => <button key={p} className="eton-chip" onClick={() => speakEn(p)}>{p}</button>)}
          </div>
        </section>
      )}

      <section className="eton-block">
        <h3 className="eton-sub">Say it</h3>
        <div className="eton-lines">
          {card.sentences.map((s) => <Say key={s} text={s} />)}
        </div>
      </section>

      {card.remember && <Remember {...card.remember} />}
    </div>
  )
}

function TopicView({ card }: { card: TopicCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>

      <section className="eton-block">
        <h3 className="eton-sub">What's the weather like?</h3>
        <div className="eton-grid two">
          {card.weather.map((w) => (
            <button key={w.word} className="eton-weather" onClick={() => speakEn(`${w.word}. ${w.sentence}`)}>
              <span className="eton-wicon" aria-hidden>{w.icon}</span>
              <span className="eton-wtext"><b>{w.word}</b><span>{w.sentence}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section className="eton-block">
        <h3 className="eton-sub">Four seasons, again and again</h3>
        <div className="eton-seasons">
          {card.seasons.map((s, i) => (
            <button key={s.word} className={`eton-season s${i}`} onClick={() => speakEn(`${s.word}. ${s.sentence}`)}>
              <b>{s.word}</b>
              <span>{s.sentence}</span>
            </button>
          ))}
        </div>
        <p className="eton-tip">Then spring comes again! Fall and autumn mean the same season.</p>
      </section>

      <section className="eton-block">
        <h3 className="eton-sub">Talk time</h3>
        <div className="eton-lines">
          {card.talk.map((t) => (
            <div key={t.q} className="eton-qa">
              <Say text={t.q} className="q" />
              <Answer text={t.a} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/** 动作词：点一下听词和整句，再问“在哪个季节” */
function VerbsView({ card }: { card: VerbsCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>

      <section className="eton-block">
        <h3 className="eton-sub">Act it out!</h3>
        <div className="eton-grid two">
          {card.verbs.map((v) => (
            <button key={v.word} className="eton-weather" onClick={() => speakEn(`${v.word}. ${v.sentence}`)}>
              <span className="eton-wicon" aria-hidden>{v.icon}</span>
              <span className="eton-wtext"><b>{v.word} <small className="eton-zh">{v.meaning}</small></b><span>{v.sentence}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section className="eton-block">
        <h3 className="eton-sub">{card.talkTitle ?? 'Which season?'}</h3>
        <Talk talk={card.talk} />
      </section>

      {card.remember && <Remember {...card.remember} />}
    </div>
  )
}

/** 小书跟读：每两页一句、一问一答 */
function BookView({ card }: { card: BookCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">📗 {card.title}</h3>

      <section className="eton-block">
        <h3 className="eton-sub">Read along</h3>
        <div className="eton-lines">
          {card.pages.map((p) => (
            <div key={p.pages} className="eton-page-pair">
              {/* 图标不放进朗读的句子里，免得把表情也念出来 */}
              <span className="eton-pages hint">p. {p.pages} <span aria-hidden>{p.icon}</span></span>
              <Say text={p.lead} />
              <div className="eton-qa">
                <Say text={p.q} className="q" />
                <Answer text={p.a} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="eton-block">
        <h3 className="eton-sub">Words to know</h3>
        <div className="eton-grid three">
          {card.words.map((w) => <button key={w} className="eton-chip" onClick={() => speakEn(w)}>{w}</button>)}
        </div>
      </section>
    </div>
  )
}

/** 比较级：hot → hotter → the hottest，下面两句：比两个、三个以上里最…… */
function CompareView({ card }: { card: CompareCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>

      <div className="eton-rule">
        <span><b>2</b> things: <b>-er</b> + than</span>
        <span><b>3+</b> things: <b>the -est</b></span>
      </div>

      {card.rows.map((r) => (
        <section key={r.forms[0]} className="eton-block">
          <div className="eton-forms">
            <span className="eton-wicon" aria-hidden>{r.icon}</span>
            {r.forms.map((f, i) => (
              <span key={f} className="eton-form">
                {i > 0 && <span className="eton-arrow" aria-hidden>→</span>}
                <button className="eton-chip" onClick={() => speakEn(f)}>{f}</button>
              </span>
            ))}
          </div>
          <div className="eton-lines">
            <Say text={r.two} />
            <Say text={r.most} />
          </div>
        </section>
      ))}

      {card.talk && (
        <section className="eton-block">
          <h3 className="eton-sub">Talk time</h3>
          <Talk talk={card.talk} />
        </section>
      )}

      {card.remember && <Remember {...card.remember} />}
    </div>
  )
}

/** 问答：左边问，右边答 */
function TalkView({ card }: { card: TalkCard }) {
  const urls = useBookPages(card.book?.id)
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      {card.story && (
        <section className="eton-block eton-story">
          <div className="eton-lines">
            {card.story.map((l) => <Say key={l} text={l} />)}
          </div>
        </section>
      )}
      {card.book && <BookPages urls={urls} pages={card.book.pages} />}
      <Talk talk={card.talk} />
    </div>
  )
}

const VOCAB_MODES = [
  { id: 'learn', label: '👀 学一学', hint: '' },
  { id: 'say', label: '🖼️ 看图说', hint: '只看图：先说出英文，再点一下对答案。' },
  { id: 'read', label: '📖 自己读', hint: '只看英文：自己读出来，再点一下听对不对、看是什么。' },
] as const

/**
 * 带图的新词：分 Land / Air / Water 几组，点一下听“词 + 句子”。
 * 三种看法：学一学（全显示）、看图说（只有图，练想起词）、自己读（只有英文，练独立认读）；后两种点开一个看一个
 */
function VocabView({ card }: { card: VocabCard }) {
  const [mode, setMode] = useState<(typeof VOCAB_MODES)[number]['id']>('learn')
  const [open, setOpen] = useState<Set<string>>(new Set())
  const hint = VOCAB_MODES.find((m) => m.id === mode)?.hint
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      <div className="eton-modes" role="group" aria-label="怎么看">
        {VOCAB_MODES.map((m) => (
          <button key={m.id} className={`btn ${mode === m.id ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={mode === m.id} onClick={() => { setMode(m.id); setOpen(new Set()) }}>
            {m.label}
          </button>
        ))}
      </div>
      {hint && <p className="eton-tip">{hint}{open.size > 0 && ` 已经点开 ${open.size} / ${card.words.length} 个`}</p>}
      {groupsOf(card.words).map((g) => (
        <section key={g.id} className="eton-block">
          <h3 className="eton-sub">{g.icon} {g.en}</h3>
          <div className="eton-grid three">
            {card.words.filter((w) => w.group === g.id).map((w) => {
              const shown = mode === 'learn' || open.has(w.word)
              return (
                <button
                  key={w.word}
                  className={`eton-picture ${g.id}${shown ? '' : ' hidden-part'}`}
                  aria-label={shown ? `听：${w.word}` : mode === 'say' ? '看图说出英文，再点开' : `自己读：${w.word}，再点开`}
                  onClick={() => {
                    if (!shown) setOpen(new Set(open).add(w.word))
                    speakEn(`${w.word}. ${w.sentence}`)
                  }}
                >
                  {(mode !== 'read' || shown) && <span className="eton-picture-icon" aria-hidden>{w.icon}</span>}
                  {mode !== 'say' || shown ? <b>{w.word}</b> : <b className="eton-hidden-word" aria-hidden>？</b>}
                  {shown && <span>{w.sentence}</span>}
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

/** 英语认时间：钟面 + 一句话，点了听；also 是另一种说法 */
function ClocksView({ card }: { card: ClocksCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      <div className="eton-grid three eton-clocks">
        {card.times.map((t) => (
          <div key={t.time} className="eton-clock">
            <ClockFace time={t.time} size={130} label={`clock: ${t.say}`} />
            <span className="num eton-clock-time">{t.time}</span>
            <Say text={t.say} />
            {t.also && <Say text={t.also} className="eton-clock-also" />}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Words to Know 点了读什么：中文词义不读（没有录音，会让整段变成 iPad 自带的声音），英文解释照读 */
const knowSpeech = (w: { word: string; note: string }) => (/[㐀-鿿]/.test(w.note) ? w.word : `${w.word}. ${w.note}`)

/** 课文跟读：每段一个小标题，一句一行；段后是 Words to Know */
function ReadView({ card }: { card: ReadCard }) {
  const urls = useBookPages(card.book)
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      <BookPages urls={urls} pages={[0]} />
      {card.sections.map((s, i) => (
        <section key={s.label ?? i} className="eton-block eton-page-pair">
          {s.label && <h3 className="eton-sub">{s.label}</h3>}
          {s.pages && <BookPages urls={urls} pages={s.pages} />}
          <div className="eton-lines">
            {s.lines.map((l) => <Say key={l} text={l} />)}
          </div>
          {s.words && (
            <div className="eton-know">
              <span className="eton-pages hint">Words to Know</span>
              {s.words.map((w) => (
                <button key={w.word} className="eton-chip eton-know-word" onClick={() => speakEn(knowSpeech(w))}>
                  <b>{w.word}</b> <span>{w.note}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}

/** 纸面作业：在课本上做，这里只有题目、图、可点读的选项和词库；答案只给家长（输密码） */
function PaperView({ card }: { card: PaperCard }) {
  const [answer, setAnswer] = useState<'hidden' | 'pin' | 'shown'>('hidden')
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">📘 {card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      {card.bank && (
        <div className="eton-bank">
          {card.bank.map((w) => <button key={w} className="eton-chip" onClick={() => speakEn(w)}>{w}</button>)}
        </div>
      )}
      <div className="eton-lines">
        {card.items.map((q) => (
          <div key={q.n} className="eton-paper-q">
            <div className="eton-paper-head">
              <span className="eton-paper-n num">{q.n}</span>
              {q.icon && <span className="eton-wicon" aria-hidden>{q.icon}</span>}
              <Say text={q.text} />
            </div>
            {q.options && card.cover && <div className="eton-paper-options">{q.options.map((o) => <Answer key={o} text={o} hint="写完再点开看例句" />)}</div>}
            {q.options && !card.cover && (
              <div className="eton-paper-options">
                {q.options.map((o, i) => (
                  <button key={o} className="eton-chip" onClick={() => speakEn(o)}>
                    {q.abc && <span className="eton-zh">{'abc'[i]}. </span>}{o}
                  </button>
                ))}
              </div>
            )}
            {q.tip && <p className="eton-tip">{q.tip}</p>}
          </div>
        ))}
      </div>
      {card.answers && answer === 'hidden' && (
        <button className="btn btn-ghost eton-key-btn" onClick={() => setAnswer('pin')}>👨‍👩‍👧 家长对答案</button>
      )}
      {card.answers && answer === 'pin' && (
        <WitnessPin title="👨‍👩‍👧 家长对答案" ask="她自己做完了再看。请输入家长密码" onPass={() => setAnswer('shown')} onCancel={() => setAnswer('hidden')} />
      )}
      {card.answers && answer === 'shown' && (
        <div className="eton-key">
          {card.answers.map((a) => <p key={a}>{a}</p>)}
          <button className="btn btn-ghost" onClick={() => setAnswer('hidden')}>收起来</button>
        </div>
      )}
    </div>
  )
}

/** 遮住的词：点喇叭听，写在纸上，再点开对 */
function CoverWord({ word, sentence }: { word: string; sentence: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="eton-cover">
      <button className="eton-chip" onClick={() => speakEn(word)} aria-label="听这个词">🔊 听词</button>
      <button className="eton-chip" onClick={() => speakEn(sentence)} aria-label="听一句话">🔊 听句子</button>
      <button className={`eton-cover-word${open ? ' open' : ''}`} onClick={() => setOpen(!open)}>{open ? word : '写好了，点开对'}</button>
    </div>
  )
}

/** 这周的词：大字词块，点了听；下面每个词一句 */
function ReviewView({ card }: { card: ReviewCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      {card.cover && <div className="eton-lines">{card.words.map((w) => <CoverWord key={w.word} word={w.word} sentence={w.sentence} />)}</div>}
      {!card.cover && <div className="eton-grid three">
        {card.words.map((w) => (
          <button key={w.word} className={`eton-chip eton-big${w.word.length > 9 ? ' eton-long' : ''}`} onClick={() => speakEn(w.word)}>
            {w.word}
            {w.zh && <small className="eton-zh">{w.zh}</small>}
          </button>
        ))}
      </div>}
      {!card.cover && <section className="eton-block">
        <h3 className="eton-sub">Say it</h3>
        <div className="eton-lines">
          {card.words.map((w) => <Say key={w.word} text={w.sentence} />)}
        </div>
      </section>}
    </div>
  )
}

/** 老师的海报：先看整张，点一下放大；下面是海报上的句子，点读 */
function PosterView({ card }: { card: PosterCard }) {
  const [big, setBig] = useState(false)
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      <button className={`eton-poster${big ? ' big' : ''}`} onClick={() => setBig(!big)} aria-label={big ? '缩小海报' : '放大海报'}>
        <img src={posterUrl(card)} alt={card.title} />
      </button>
      {card.lines && (
        <section className="eton-block">
          <h3 className="eton-sub">Say it</h3>
          <div className="eton-lines">
            {card.lines.map((l) => <Say key={l} text={l} />)}
          </div>
        </section>
      )}
    </div>
  )
}
