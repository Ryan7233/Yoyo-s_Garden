import { useEffect, useRef, useState } from 'react'
import { groupsOf, posterUrl } from '../../data/etonLessons'
import type { BookCard, CompareCard, EtonLesson, LessonCard, PaperCard, PosterCard, ReadCard, ReviewCard, TalkCard, TopicCard, VerbsCard, VocabCard, WordCard } from '../../data/etonLessons'
import { Modal } from '../../ui/Modal'
import { Answer, Say, speakEn } from './Say'
import { DayChips, type DayPick } from '../../ui/DayChips'
import { useSticky } from '../../ui/sticky'
import { MatchView, PickView, SortView } from './EtonPractice'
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
    top.current?.closest('.modal')?.scrollTo({ top: 0 })
  }, [at])
  const card = lesson.cards[at]
  const last = at === lesson.cards.length - 1

  return (
    <Modal wide onClose={onClose}>
      <div className="eton" ref={top}>
        <div className="eton-head">
          <h2 className="modal-title">{heading} · {lesson.title}</h2>
          <span className="eton-page num" aria-live="polite">{at + 1} / {lesson.cards.length}</span>
        </div>
        {days && <DayChips {...days} />}

        <CardView card={card} />

        <p className="eton-hint hint">点一下单词或句子，可以听发音 🔊</p>
        <div className="modal-actions">
          <button className="btn btn-ghost btn-big" disabled={at === 0} onClick={() => setAt(at - 1)}>← 上一张</button>
          {last
            ? <button className="btn btn-primary btn-big" onClick={async () => { await onFinish?.(); onClose() }}>{onFinish ? '学完了，交作业 ✓' : '看完啦'}</button>
            : <button className="btn btn-primary btn-big" onClick={() => setAt(at + 1)}>下一张 →</button>}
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
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      <Talk talk={card.talk} />
    </div>
  )
}

/** 带图的新词：分 Land / Air / Water 几组，点一下听“词 + 句子” */
function VocabView({ card }: { card: VocabCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      {groupsOf(card.words).map((g) => (
        <section key={g.id} className="eton-block">
          <h3 className="eton-sub">{g.icon} {g.en}</h3>
          <div className="eton-grid three">
            {card.words.filter((w) => w.group === g.id).map((w) => (
              <button key={w.word} className={`eton-picture ${g.id}`} onClick={() => speakEn(`${w.word}. ${w.sentence}`)}>
                <span className="eton-picture-icon" aria-hidden>{w.icon}</span>
                <b>{w.word}</b>
                <span>{w.sentence}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** 课文跟读：每段一个小标题，一句一行；段后是 Words to Know */
function ReadView({ card }: { card: ReadCard }) {
  return (
    <div className="eton-card">
      <span className="eton-tag">{card.tag}</span>
      <h3 className="eton-topic">{card.title}</h3>
      {card.tip && <p className="eton-tip">{card.tip}</p>}
      {card.sections.map((s, i) => (
        <section key={s.label ?? i} className="eton-block eton-page-pair">
          {s.label && <h3 className="eton-sub">{s.label}</h3>}
          <div className="eton-lines">
            {s.lines.map((l) => <Say key={l} text={l} />)}
          </div>
          {s.words && (
            <div className="eton-know">
              <span className="eton-pages hint">Words to Know</span>
              {s.words.map((w) => (
                <button key={w.word} className="eton-chip eton-know-word" onClick={() => speakEn(`${w.word}. ${w.note}`)}>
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

/** 纸面作业：在课本上做，这里只有题目、图、可点读的选项和词库，不给答案 */
function PaperView({ card }: { card: PaperCard }) {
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
            {q.options && (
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
      <div className="eton-grid three">
        {card.words.map((w) => (
          <button key={w.word} className="eton-chip eton-big" onClick={() => speakEn(w.word)}>
            {w.word}
            {w.zh && <small className="eton-zh">{w.zh}</small>}
          </button>
        ))}
      </div>
      <section className="eton-block">
        <h3 className="eton-sub">Say it</h3>
        <div className="eton-lines">
          {card.words.map((w) => <Say key={w.word} text={w.sentence} />)}
        </div>
      </section>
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
