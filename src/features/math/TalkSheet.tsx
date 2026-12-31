import { useState } from 'react'
import { talkGuide } from '../../data/paperTalks'
import { savePaperAnswer } from '../../db/papers'
import { Modal } from '../../ui/Modal'
import { play } from '../../ui/sfx'
import { Given } from './Given'
import { PaperArt } from './PaperArt'
import { answerText, describe, NO } from './paperText'
import type { TalkItem } from './talkRules'
import './math.css'
import './paper.css'

/**
 * 当小老师讲错题（Ryan 2026-12-31：要能讲解出来，而不是做出来）。
 * 先看原题和上次的答案，自己讲；点“我讲完了”才出现答案和讲解，爸爸妈妈追问一句，再点讲清楚了没有。
 */
export function TalkSheet({ childId, today, talks, onChange, onFinish, onClose }: { childId: string; today: string; talks: TalkItem[]; onChange: () => void; onFinish?: () => Promise<unknown>; onClose: () => void }) {
  const [at, setAt] = useState(() => Math.max(0, talks.findIndex((t) => !t.clear)))
  const [open, setOpen] = useState(false)
  const [again, setAgain] = useState(false)
  const t = talks[at]
  if (!t) return null
  const go = (i: number) => {
    setAt(i)
    setOpen(false)
    setAgain(false)
  }
  const { item } = t
  const guide = talkGuide(t.paperId, item.id, !item.text)
  const judge = async (right: boolean) => {
    await savePaperAnswer({ childId, paperId: t.paperId, itemId: item.id, run: t.run, date: today, right, values: [], talk: true })
    onChange()
    setOpen(false)
    if (right) play('coin')
    setAgain(!right)
    // 讲清楚了：去下一道还没讲清楚的；都讲完了就留在这一题
    const left = talks.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== at && !x.clear)
    const next = left.find(({ i }) => i > at) ?? left[0]
    if (right && next) go(next.i)
  }
  const said = talks.every((x) => x.saidToday || x.clear)

  return (
    <Modal wide onClose={onClose}>
      <div className="paper talk">
        <h2 className="modal-title">🎤 当小老师，讲错题</h2>
        <div className="puzzle-dots" role="tablist" aria-label="第几题">
          {talks.map((x, i) => (
            <button key={`${x.paperId}${x.item.id}`} role="tab" aria-selected={i === at} aria-label={`第 ${i + 1} 题${x.clear ? '，讲清楚了' : ''}`} className={`puzzle-dot${i === at ? ' on' : ''}${x.clear ? ' done' : ''}`} onClick={() => go(i)}>{x.clear ? '✓' : i + 1}</button>
          ))}
        </div>
        <div className="talk-problem">
          <p className="paper-text">{item.text ? describe(item) : <b className="num talk-formula">{describe(item)}</b>}</p>
          {item.pic && <PaperArt pic={item.pic} />}
          {item.type === 'choice' && item.text && (
            <div className="talk-options">{item.options.map((o, i) => <span key={i}>{NO[i]} {o.pic ? <PaperArt pic={o.pic} /> : o.label}</span>)}</div>
          )}
          <div className="paper-given"><span>上次的答案，错在哪里？</span>{t.wrongs.map((v, i) => <Given key={i} item={item} values={v} />)}</div>
        </div>

        {t.clear && !open && <p className="paper-right">⭐ 这题讲清楚啦！</p>}
        {again && <p className="paper-retry">🔁 刚才听了讲解，现在用自己的话再讲一遍。</p>}
        {/* 讲完了就收起来，给爸爸妈妈的那一块留地方 */}
        {!open && <ol className="talk-ask">{guide.ask.map((a) => <li key={a}>{a}</li>)}</ol>}

        {open ? (
          <div className="talk-parent">
            <p><b>👨‍👩‍👧 爸爸妈妈追问一句：</b>{guide.follow}</p>
            <p><b>听什么算讲清楚：</b>{guide.listen}</p>
            <p className="paper-told">💡 {answerText(item)}{item.why && <><br />{item.why}</>}</p>
            <div className="modal-actions">
              <button className="btn btn-primary btn-big" onClick={() => judge(true)}>⭐ 讲清楚了</button>
              <button className="btn btn-ghost btn-big" onClick={() => judge(false)}>还要再讲一次</button>
            </div>
          </div>
        ) : (
          <div className="modal-actions">
            <button className={`btn btn-big ${t.clear ? 'btn-ghost' : 'btn-primary'}`} onClick={() => setOpen(true)}>🎤 我讲完了</button>
            {at < talks.length - 1 && <button className="btn btn-ghost btn-big" onClick={() => go(at + 1)}>下一题 →</button>}
            {said && onFinish && <button className="btn btn-primary btn-big" onClick={async () => { await onFinish(); onClose() }}>✋ 交给爸爸妈妈</button>}
          </div>
        )}
      </div>
    </Modal>
  )
}
