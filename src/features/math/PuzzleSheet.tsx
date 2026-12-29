import { useEffect, useState } from 'react'
import { themeFor, type Puzzle } from '../../data/mathPuzzles'
import { Modal } from '../../ui/Modal'
import { useSticky } from '../../ui/sticky'
import { play } from '../../ui/sfx'
import { speak } from '../../ui/voice'
import { WitnessPin } from '../parent/WitnessPin'
import { ClockFace } from './ClockFace'
import { fresh, hintAfter, needsTwist, triesAllowed, WAIT_SECONDS, finished, type Done } from './puzzleRules'
import './math.css'

/**
 * 每日思维题：一次一道，大字。先自己读题，读不懂再点“听一遍”；数字键填答案（比一比、钟表的题点选项）。
 * 提示要自己点：第一次给思考方向，第二次给具体做法；答案和讲法在家长密码后面。这样看得出她自己想到了哪一步。
 * 本周主题做对了有第二关（同一道题只改一个数）；周日做对了有第三关（照着出一道题考爸爸）。第二关、第三关不做也能交。
 * 每道都做对、或者家长讲过，才能交给爸爸妈妈（onFinish 为空时只是再做一遍）。做到哪了按天存，关掉再打开还在。
 */
export function PuzzleSheet({ date, puzzles, onFinish, onClose }: { date: string; puzzles: Puzzle[]; onFinish?: () => Promise<unknown>; onClose: () => void }) {
  const [done, setDone] = useSticky<Record<string, Done>>(`puzzle:${date}`, () => ({}))
  const get = (p: Puzzle) => ({ ...fresh, ...done[p.id] })
  const [at, setAt] = useState(() => Math.max(0, puzzles.findIndex((p) => !finished(p, done[p.id]))))
  const p = puzzles[at]
  // 🔥 挑战题做不做都行：交作业只看前面几道
  const required = puzzles.filter((q) => q.role !== 'challenge')
  const all = required.every((q) => finished(q, done[q.id]))
  const update = (next: Done) => setDone((cur) => ({ ...cur, [p.id]: next }))
  const theme = themeFor(date)
  // 小结如实记：一次就对 / 试了几次才对 / 用了提示 / 爸爸妈妈讲的
  const ok = puzzles.map((q) => done[q.id]).filter((d) => d?.ok && !d.parent)
  const first = ok.filter((d) => !d!.hints && !d!.tries).length
  const retried = ok.filter((d) => !d!.hints && d!.tries).length
  const hinted = ok.filter((d) => d!.hints).length
  const helped = puzzles.filter((q) => done[q.id]?.parent).length

  return (
    <Modal wide onClose={onClose}>
      <div className="puzzle">
        <h2 className="modal-title">🧠 今天的思维题</h2>
        <p className="puzzle-week hint">这周练「{theme.name}」：{theme.goal}</p>
        <div className="puzzle-dots" role="tablist" aria-label="第几题">
          {puzzles.map((q, i) => (
            <button key={q.id} role="tab" aria-selected={i === at} className={`puzzle-dot${i === at ? ' on' : ''}${finished(q, done[q.id]) ? ' done' : ''}`} onClick={() => setAt(i)}>
              {finished(q, done[q.id]) ? '✓' : q.role === 'challenge' ? '🔥' : i + 1}
            </button>
          ))}
        </div>
        {p.alt && !get(p).pick ? (
          <PickReview n={at + 1} puzzle={p} onPick={(pick) => update({ ...get(p), pick })} />
        ) : (
          <PuzzleCard key={`${p.id}:${get(p).pick ?? 'main'}`} n={at + 1} puzzle={get(p).pick === 'alt' && p.alt ? p.alt : p} done={get(p)} onDone={update} />
        )}
        {all && (
          <p className="puzzle-summary hint">
            今天：一次就对 {first} 道{retried > 0 && ` · 试了几次才对 ${retried} 道`}{hinted > 0 && ` · 用了提示做对 ${hinted} 道`}{helped > 0 && ` · 爸爸妈妈讲了 ${helped} 道`}{puzzles.some((q) => q.role === 'challenge' && done[q.id]?.ok) && ' · 🔥 挑战成功！'}
          </p>
        )}
        <div className="modal-actions">
          {at < puzzles.length - 1 ? (
            <button className={`btn btn-big ${finished(p, done[p.id]) ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setAt(at + 1)}>下一题 →</button>
          ) : onFinish ? (
            <button className="btn btn-primary btn-big" disabled={!all} onClick={async () => { await onFinish(); onClose() }}>
              {all ? '✋ 都做完了，交给爸爸妈妈' : `再做 ${required.filter((q) => !finished(q, done[q.id])).length} 道就能交啦`}
            </button>
          ) : (
            <button className="btn btn-primary btn-big" onClick={onClose}>做完了</button>
          )}
          <button className="btn btn-ghost" onClick={onClose}>关闭</button>
        </div>
      </div>
    </Modal>
  )
}

const stars = (level: number) => '★'.repeat(level) + '☆'.repeat(Math.max(0, 5 - level))

/** 复习题：两个学过的主题，她自己挑一个 */
function PickReview({ n, puzzle: p, onPick }: { n: number; puzzle: Puzzle; onPick: (pick: 'main' | 'alt') => void }) {
  return (
    <div className="card puzzle-card">
      <span className="puzzle-tag review">第 {n} 题 · 复习</span>
      <p className="puzzle-text">复习哪一个？你来挑！</p>
      <div className="puzzle-options">
        <button className="btn btn-big btn-ghost puzzle-pick" onClick={() => onPick('main')}>{p.themeName} <small>{stars(p.level)}</small></button>
        <button className="btn btn-big btn-ghost puzzle-pick" onClick={() => onPick('alt')}>{p.alt!.themeName} <small>{stars(p.alt!.level)}</small></button>
      </div>
    </div>
  )
}

const listen = (text: string) => speak(text.replace(/\p{Extended_Pictographic}|️/gu, '').replace(/（\s*）/g, '几'))

/** 数字键 / 选项：答对、答错交给外面。答错后停 WAIT_SECONDS 秒，先再读一遍题（不能连着乱试） */
function AnswerPad({ answer, unit, options, locked, onRight, onWrong }: { answer: string; unit?: string; options?: string[]; locked: boolean; onRight: () => void; onWrong: () => void }) {
  const [input, setInput] = useState('')
  const [shake, setShake] = useState(false)
  const [wait, setWait] = useState(0)
  useEffect(() => {
    if (!wait) return
    const t = window.setTimeout(() => setWait(wait - 1), 1000)
    return () => window.clearTimeout(t)
  }, [wait])
  const off = locked || wait > 0
  const check = (value: string) => {
    if (off) return
    if (value === answer) {
      play('coin')
      onRight()
      return
    }
    onWrong()
    setShake(true)
    window.setTimeout(() => setShake(false), 500)
    setInput('')
    setWait(WAIT_SECONDS)
  }
  const waiting = wait > 0 && !locked && <p className="puzzle-wait" role="status">⏳ 先别急着填，再读一遍题…… <b className="num">{wait}</b></p>
  if (options)
    return (
      <>
        <div className={`puzzle-options${shake ? ' shake' : ''}`}>
          {options.map((o) => <button key={o} className="btn btn-big btn-ghost" disabled={off} onClick={() => check(o)}>{o}</button>)}
        </div>
        {waiting}
      </>
    )
  return (
    <>
      <div className="puzzle-answer">
        <div className={`puzzle-box${shake ? ' shake' : ''}`} aria-live="polite">
          答：<span className="num puzzle-input">{input || '　'}</span>{unit}
        </div>
        <div className="puzzle-keys">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].map((k) => (
            <button
              key={k}
              className="btn btn-ghost puzzle-key num"
              aria-label={k === '⌫' ? '删掉一个' : k}
              disabled={off}
              onClick={() => (k === '⌫' ? setInput(input.slice(0, -1)) : input.length < 2 && setInput(input + k))}
            >
              {k}
            </button>
          ))}
          <button className="btn btn-primary puzzle-key" disabled={!input || off} onClick={() => check(String(Number(input)))}>✓</button>
        </div>
      </div>
      {waiting}
    </>
  )
}

/** 第二关的题：和原题不一样的那个数标出来 */
function Changed({ from, to }: { from: string; to: string }) {
  const before = from.match(/\d+/g) ?? []
  let k = 0
  return (
    <>
      {to.split(/(\d+)/).map((part, i) => {
        if (!/^\d+$/.test(part)) return <span key={i}>{part}</span>
        const changed = part !== before[k++]
        return changed ? <mark key={i} className="puzzle-changed">{part}</mark> : <span key={i}>{part}</span>
      })}
    </>
  )
}

function PuzzleCard({ n, puzzle: p, done, onDone }: { n: number; puzzle: Puzzle; done: Done; onDone: (d: Done) => void }) {
  const [why, setWhy] = useState(false)
  const [pin, setPin] = useState(false)
  const [twistWhy, setTwistWhy] = useState(false)
  // 家长密码之后：错太多次请家长来的时候，可以讲答案，也可以再给一次机会
  const [helping, setHelping] = useState(false)
  const shown = done.ok || done.parent
  const stuck = !done.ok && !done.parent && done.tries >= triesAllowed(p, done)
  const mustTwist = needsTwist(p, done)
  const wrong = () => {
    const tries = done.tries + 1
    // 错到一定次数，第一级提示自动出来
    onDone({ ...done, tries, hints: tries >= hintAfter(p) ? Math.max(done.hints, 1) : done.hints })
  }

  return (
    <div className="card puzzle-card">
      <span className={`puzzle-tag ${p.role}`}>
        {p.role === 'challenge' ? '🔥 挑战题' : `第 ${n} 题 · ${p.role === 'focus' ? '这周' : p.role === 'review' ? '复习' : '热身'}`} · {p.themeName} <span aria-label={`难度 ${p.level}`}>{stars(p.level)}</span>
      </span>
      {p.role === 'challenge' && !done.ok && <p className="hint">最难的一道，可能是还没学到的题。想挑战就做，不做也能交。</p>}
      {done.twistOk || done.ok ? null : <span className="puzzle-stage">第一关：我来试试</span>}
      <p className="puzzle-text">{p.text}</p>
      {/* 刚开始学的题：图就画在题目下面，先看着图数 */}
      {p.show && p.picture && <p className="puzzle-picture puzzle-picture-big">{p.picture}</p>}
      <button className="btn btn-ghost puzzle-listen" onClick={() => listen(p.text)}>🔊 读不懂？听一遍</button>
      {p.clock && <div className="math-clock"><ClockFace time={p.clock} size={170} /></div>}

      {done.ok ? (
        <div className="puzzle-right pop" role="status">
          🎉 对了！答案是 <b className="num">{p.answer}</b>{p.unit}。先讲给爸爸妈妈听：你是怎么想的？
        </div>
      ) : (
        <AnswerPad answer={p.answer} unit={p.unit} options={p.options} locked={done.parent || stuck} onRight={() => onDone({ ...done, ok: true })} onWrong={wrong} />
      )}
      {!done.ok && done.tries > 0 && !stuck && (
        <p className="puzzle-hint">
          🤔 不对哦，再读一遍题目，想一想。
          {done.tries === hintAfter(p) && done.hints === 1 ? '提示出来了，看看下面 👇' : done.hints < 2 && '想不出来可以点「给我一点提示」。'}
          {triesAllowed(p, done) - done.tries === 1 && ' 还能试 1 次，想好了再填。'}
        </p>
      )}
      {stuck && <p className="puzzle-stuck">🙋 试了 {done.tries} 次啦，请爸爸妈妈来一起看看这道题。</p>}

      {/* 提示：她自己点才给，一级一级来 */}
      {!done.ok && done.hints >= 1 && <p className="puzzle-hint">💡 {p.idea}</p>}
      {!done.ok && done.hints >= 2 && <p className="puzzle-hint">✏️ 试试这样做：{p.hint}</p>}
      {!done.ok && !done.parent && !stuck && done.hints < 2 && (
        <button className="btn btn-ghost puzzle-why-btn" onClick={() => onDone({ ...done, hints: done.hints + 1 })}>
          {done.hints === 0 ? '💡 给我一点提示' : '💡 再给一点提示'}
        </button>
      )}

      {/* 做对了：对一对怎么想；还没做对：答案和讲法给家长 */}
      {done.ok && !why && <button className="btn btn-ghost puzzle-why-btn" onClick={() => setWhy(true)}>👀 看看怎么想，和我的一样吗？</button>}
      {!done.ok && !done.parent && !pin && !helping && (
        <button className={`btn puzzle-parent-btn ${stuck ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPin(true)}>{stuck ? '👨‍👩‍👧 请爸爸妈妈来' : '👨‍👩‍👧 家长看答案和讲法'}</button>
      )}
      {pin && !done.ok && !done.parent && (
        <WitnessPin
          title={stuck ? '👨‍👩‍👧 一起看看这道题' : '👨‍👩‍👧 家长看答案'}
          ask={stuck ? `她试了 ${done.tries} 次。可以讲给她听，也可以再给她一次机会。请输入家长密码` : '先让她自己想、点提示。实在想不出再看，请输入家长密码'}
          onPass={() => { setPin(false); if (stuck) setHelping(true); else onDone({ ...done, parent: true }) }}
          onCancel={() => setPin(false)}
        />
      )}
      {helping && stuck && (
        <div className="puzzle-why">
          <p>她答错了 {done.tries} 次。先问问她是怎么想的，听听卡在哪一步。</p>
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={() => { setHelping(false); onDone({ ...done, more: (done.more ?? 0) + 1, hints: 2 }) }}>再试一次（给第二级提示）</button>
            <button className="btn btn-ghost" onClick={() => { setHelping(false); onDone({ ...done, parent: true }) }}>看答案和讲法</button>
          </div>
        </div>
      )}
      {(why || (done.parent && !done.ok)) && (
        <div className="puzzle-why">
          {done.parent && !done.ok && <p><b>答案：{p.answer}{p.unit}</b></p>}
          {p.picture && <p className="puzzle-picture">{p.picture}</p>}
          <p>{p.explain}</p>
          {done.parent && !done.ok && (
            <p className="hint">怎么引导：先问她「{p.idea}」，再让她「{p.hint}」。讲完让她自己把答案填进去。</p>
          )}
        </div>
      )}

      {/* 第二关：同一道题只改一个数 */}
      {shown && p.twist && (
        <div className="puzzle-level">
          <span className="puzzle-stage">第二关：换一个数（标黄的变了）</span>
          <p className="puzzle-text small"><Changed from={p.text} to={p.twist.text} /></p>
          {p.twist.clock && <div className="math-clock"><ClockFace time={p.twist.clock} size={150} /></div>}
          {done.twistOk ? (
            <div className="puzzle-right pop" role="status">🎉 第二关也过了！答案是 <b className="num">{p.twist.answer}</b>{p.twist.unit}。还是用同一个办法，对吧？</div>
          ) : (
            <AnswerPad answer={p.twist.answer} unit={p.twist.unit} options={p.twist.options} locked={false} onRight={() => onDone({ ...done, twistOk: true })} onWrong={() => onDone({ ...done, twistTries: done.twistTries + 1 })} />
          )}
          {!done.twistOk && done.twistTries > 0 && <p className="puzzle-hint">🤔 想想刚才那道是怎么做的，只有一个数变了。</p>}
          {!done.twistOk && done.twistTries >= 2 && !twistWhy && <button className="btn btn-ghost puzzle-why-btn" onClick={() => setTwistWhy(true)}>👀 看看怎么想</button>}
          {twistWhy && <div className="puzzle-why"><p>{p.twist.explain}</p></div>}
          {!done.twistOk && (mustTwist
            ? <p className="puzzle-hint">🔍 第一关试了 {done.tries + 1} 次才对。这一关做对，才知道你是真会了，不是蒙的！</p>
            : <p className="hint">第二关是加分的，不做也能交。</p>)}
          {mustTwist && done.twistTries >= 3 && !pin && (
            <button className="btn btn-ghost puzzle-parent-btn" onClick={() => setPin(true)}>👨‍👩‍👧 请爸爸妈妈讲一讲</button>
          )}
          {mustTwist && pin && (
            <WitnessPin title="👨‍👩‍👧 一起看看第二关" ask={`第一关试了 ${done.tries + 1} 次才对，第二关也错了 ${done.twistTries} 次。讲完就算做完，请输入家长密码`} onPass={() => { setPin(false); setTwistWhy(true); onDone({ ...done, parent: true }) }} onCancel={() => setPin(false)} />
          )}
        </div>
      )}

      {/* 第三关（周日）：照着出一道题考爸爸 */}
      {p.teach && shown && (
        <div className="puzzle-level teach">
          <span className="puzzle-stage">第三关：考考爸爸妈妈</span>
          <p>照着这道题，换成你自己想的人和数，出一道题给爸爸妈妈做。爸爸妈妈答完，你来判对错，再讲讲为什么！</p>
          {done.posed ? <p className="puzzle-right">🌟 你是小老师啦！</p> : <button className="btn btn-primary" onClick={() => onDone({ ...done, posed: true })}>✓ 我出好题、考过了</button>}
        </div>
      )}
    </div>
  )
}
