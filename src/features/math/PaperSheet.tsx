import { Fragment, useEffect, useState } from 'react'
import { fillIn, SOLID_NAMES, tokens, trueButTurned, type ChoiceItem, type FillItem, type MathPaper, type PaperItem, type SolidKind } from '../../data/mathPapers'
import { ConfirmDialog, Modal } from '../../ui/Modal'
import { play } from '../../ui/sfx'
import { useSticky } from '../../ui/sticky'
import { speak } from '../../ui/voice'
import { PaperArt, SolidIcon } from './PaperArt'
import { allItems, answer, answered, firstTry, nextTurn, paperDone, progressKey, stageDone, type PaperDone, type Turn } from './paperRules'
import './math.css'
import './paper.css'

/**
 * 老师的卷子：先看到一关一关，点进去一题一屏。做到哪存到哪，可以分几次、分几天做完。
 * onFinish 为空：今天的“数学”已经交过了，做完只是做完。
 */
export function PaperSheet({ paper, onFinish, onClose }: { paper: MathPaper; onFinish?: () => Promise<unknown>; onClose: () => void }) {
  const [done, setDone] = useSticky<PaperDone>(progressKey(paper), () => ({}))
  const [at, setAt] = useState<number | null>(null)
  const [reset, setReset] = useState(false)
  const items = allItems(paper)
  const finished = paperDone(paper, done)
  const missed = items.filter((i) => done[i.id]?.wrong)

  return (
    <Modal wide onClose={onClose}>
      <div className="paper">
        <h2 className="modal-title">{paper.icon} {paper.title}</h2>
        {at === null ? (
          <>
            <p className="hint paper-lead">{finished ? '全部做完啦！想再练哪一关，可以从头再做一遍。' : '一次做一关就很好，做到哪儿都会记住，下次接着做。'}</p>
            <div className="paper-stages">
              {paper.stages.map((s, i) => {
                const n = answered(s.items, done)
                const ok = stageDone(s, done)
                return (
                  <button key={s.name} className={`paper-stage${ok ? ' done' : ''}`} disabled={ok} onClick={() => setAt(i)}>
                    <span className="paper-stage-no num">{ok ? '✓' : i + 1}</span>
                    <b>{s.name}</b>
                    <small>{ok ? `一次就对 ${firstTry(s.items, done)} / ${s.items.length}` : n === s.items.length ? '还有错题要再练' : n ? `做到第 ${n + 1} 题` : `${s.items.length} 题`}</small>
                  </button>
                )
              })}
            </div>
            {finished && (
              <div className="paper-report">
                <p>🎉 一共 {items.length} 题，一次就对 <b className="num">{firstTry(items, done)}</b> 题。</p>
                {missed.length > 0 && (
                  <>
                    <p>爸爸妈妈看这里，这些题第一次没做对：</p>
                    <ul>{missed.map((i) => <li key={i.id}>{describe(i)}{done[i.id].again === 'told' ? '（再做还是错，讲一讲）' : '（后来做对了）'}</li>)}</ul>
                  </>
                )}
              </div>
            )}
            <div className="modal-actions">
              {finished && onFinish && <button className="btn btn-primary btn-big" onClick={async () => { await onFinish(); onClose() }}>✋ 交给爸爸妈妈</button>}
              {finished && <button className="btn btn-ghost" onClick={() => setReset(true)}>↺ 从头再做一遍</button>}
              <button className="btn btn-ghost" onClick={onClose}>{finished ? '关闭' : '下次再做'}</button>
            </div>
          </>
        ) : (
          <Stage key={at} paper={paper} at={at} done={done} setDone={setDone} onNext={() => {
            const next = paper.stages.findIndex((s, i) => i > at && !stageDone(s, done))
            setAt(next < 0 ? null : next)
          }} onBack={() => setAt(null)} />
        )}
        {reset && <ConfirmDialog title="从头再做一遍？" message="这份卷子的记录会清空，已经得到的水滴不会少。" confirmText="从头再做" cancelText="不要" onCancel={() => setReset(false)} onConfirm={() => { setDone({}); setReset(false) }} />}
      </div>
    </Modal>
  )
}

function Stage({ paper, at, done, setDone, onNext, onBack }: { paper: MathPaper; at: number; done: PaperDone; setDone: (f: (d: PaperDone) => PaperDone) => void; onNext: () => void; onBack: () => void }) {
  const stage = paper.stages[at]
  // 正在做的题先拿住：答对、给答案以后要停一下，不能马上跳走
  const [turn, setTurn] = useState<Turn | undefined>(() => nextTurn(stage, done))
  const [result, setResult] = useState<'right' | 'retry' | 'told' | null>(null)
  const go = () => {
    setTurn(nextTurn(stage, done))
    setResult(null)
  }
  // 口算、比大小答对了自动到下一题
  const quick = turn && !turn.item.text
  useEffect(() => {
    if (result !== 'right' || !quick) return
    const t = window.setTimeout(go, 800)
    return () => window.clearTimeout(t)
  })

  if (!turn) {
    const last = paper.stages.every((s) => stageDone(s, done))
    return (
      <div className="paper-over">
        <p className="paper-over-big">🌟 「{stage.name}」做完啦！</p>
        <p>{stage.items.length} 题里，一次就对 <b className="num">{firstTry(stage.items, done)}</b> 题。</p>
        <div className="modal-actions">
          {last ? <button className="btn btn-primary btn-big" onClick={onBack}>看看成绩</button> : (
            <><button className="btn btn-primary btn-big" onClick={onNext}>再做一关 →</button><button className="btn btn-ghost btn-big" onClick={onBack}>歇一会儿</button></>
          )}
        </div>
      </div>
    )
  }
  const { item, again } = turn
  const check = (right: boolean) => {
    const next = answer(done[item.id], again, right)
    setDone((d) => ({ ...d, [item.id]: next }))
    const over = again ? !!next.again : !!next.done
    if (right) play('coin')
    setResult(right ? 'right' : over ? 'told' : 'retry')
  }
  const locked = result === 'right' || result === 'told'
  const text = item.say ?? item.text?.replace(/\{(\w+)\}/g, (_, k: SolidKind) => SOLID_NAMES[k])

  return (
    <div className="paper-item" key={`${item.id}${again}`}>
      <div className="paper-top">
        <button className="btn btn-ghost paper-back" onClick={onBack}>← 选关</button>
        <span className="paper-dots" aria-label={`第 ${stage.items.indexOf(item) + 1} 题，共 ${stage.items.length} 题`}>
          {stage.items.map((i) => <i key={i.id} className={i.id === item.id ? 'on' : !done[i.id]?.done ? '' : done[i.id].wrong && done[i.id].again !== 'ok' ? 'miss' : 'ok'} />)}
        </span>
        {text && <button className="btn btn-ghost paper-back" onClick={() => speak(text)}>🔊 听一遍</button>}
      </div>
      {again && <p className="paper-again">🔁 刚才这题没做对，再练一次</p>}
      {item.text && <p className="paper-text"><Rich text={item.text} /></p>}
      {item.pic && <PaperArt pic={item.pic} />}
      {item.type === 'choice'
        ? <Choice item={item} locked={locked} onCheck={check} />
        : <Fill item={item} locked={locked} told={result === 'told'} onCheck={check} />}
      <div className="paper-note" role="status">
        {result === 'right' && <p className="paper-right pop">🎉 对了！{!quick && item.why}</p>}
        {result === 'retry' && !(item.type === 'fill' && item.text) && <p className="paper-retry">🤔 不对哦，再想一想，还能试一次。</p>}
        {result === 'told' && <p className="paper-told">💡 {answerText(item)}{item.why && <><br />{item.why}</>}</p>}
      </div>
      {locked && !(quick && result === 'right') && <div className="modal-actions"><button className="btn btn-primary btn-big" onClick={go}>下一题 →</button></div>}
    </div>
  )
}

/** 题目里的 {cube} 画成小图 */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\{(\w+)\}/).map((t, i) => (i % 2 ? <SolidIcon key={i} kind={t as SolidKind} size={38} /> : t))}</>
}

const NO = ['①', '②', '③']
const spaced = (s: string) => s.replace(/([+−=○<>])/g, ' $1 ')
const answerText = (i: PaperItem) => {
  if (i.type === 'fill') return `答案是 ${spaced(fillIn(i.template, i.accept[0])).replace('\n', '，')}`
  if (i.formula) return spaced(i.formula.replace('○', i.options[i.answer].label!))
  return `答案是 ${NO[i.answer]}${i.options[i.answer].label ? ` ${i.options[i.answer].label}` : ''}`
}
/** 给家长看的一行：是哪道题 */
const describe = (i: PaperItem) => {
  if (i.type === 'choice' && i.formula) return spaced(i.formula)
  if (!i.text) return spaced((i as FillItem).template).replaceAll('#', '（ ）')
  return i.text.replace(/\{(\w+)\}/g, (_, k: SolidKind) => SOLID_NAMES[k])
}

function Choice({ item, locked, onCheck }: { item: ChoiceItem; locked: boolean; onCheck: (right: boolean) => void }) {
  const [wrong, setWrong] = useState<number[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const pics = item.options.some((o) => o.pic)
  return (
    <>
      {item.formula && <p className="paper-formula num">{spaced(item.formula).split('○')[0]}<span className="paper-circle">{picked === null ? '' : item.options[picked].label}</span>{spaced(item.formula).split('○')[1]}</p>}
      <div className={`paper-options${pics ? ' pics' : ''}${item.pic?.kind === 'seq' ? ' small' : ''}`}>
        {item.options.map((o, i) => (
          <button
            key={i}
            className={`paper-option${item.formula ? ' sign num' : ''}${locked && i === item.answer ? ' right' : ''}${wrong.includes(i) ? ' wrong' : ''}`}
            aria-label={`${NO[i]} ${o.label ?? ''}`}
            disabled={locked || wrong.includes(i)}
            onClick={() => {
              const right = i === item.answer
              setPicked(right ? i : null)
              if (!right) setWrong([...wrong, i])
              onCheck(right)
            }}
          >
            {!item.formula && <span className="paper-no">{NO[i]}</span>}
            {o.pic ? <PaperArt pic={o.pic} /> : o.label}
          </button>
        ))}
      </div>
    </>
  )
}

function Fill({ item, locked, told, onCheck }: { item: FillItem; locked: boolean; told: boolean; onCheck: (right: boolean) => void }) {
  const parts = tokens(item.template)
  const kinds = parts.flatMap((t) => ('slot' in t ? [t.kind] : []))
  const [values, setValues] = useState<string[]>(() => kinds.map(() => ''))
  const [at, setAt] = useState(0)
  const [note, setNote] = useState('')
  const ops = kinds.includes('o')
  const full = values.every(Boolean)
  const put = (i: number, v: string) => setValues((cur) => cur.map((x, k) => (k === i ? v : x)))
  const digit = (d: string) => {
    if (kinds[at] !== 'n') return
    setNote('')
    // 得数最大是 10：1 后面再按 0 就是 10，别的都是换一个数
    const v = values[at] === '1' && d === '0' ? '10' : d
    put(at, v)
    // 按了 1 先等一等，可能是 10
    if (v !== '1' && at < kinds.length - 1) setAt(at + 1)
  }
  const op = (o: string) => {
    const i = kinds[at] === 'o' ? at : kinds[at + 1] === 'o' && values[at] ? at + 1 : -1
    if (i < 0) return
    setNote('')
    put(i, o)
    setAt(i + 1)
  }
  const back = () => {
    const i = values[at] || at === 0 ? at : at - 1
    put(i, '')
    setAt(i)
  }
  const check = () => {
    const right = item.accept.some((a) => a.every((v, i) => v === values[i]))
    if (!right) {
      if (item.separate) {
        const bad = values.map((v, i) => v !== item.accept[0][i])
        setNote(`有 ${bad.filter(Boolean).length} 个没数对，空出来的再数一数。`)
        setValues(values.map((v, i) => (bad[i] ? '' : v)))
        setAt(bad.indexOf(true))
      } else {
        setNote(trueButTurned(item, values) ? '这道算式算得对！再读一遍题：问的是几？把问的那个数放在等号后面。' : '不对哦，再读一遍题，想一想，还能试一次。')
        setValues(kinds.map(() => ''))
        setAt(0)
      }
    }
    onCheck(right)
  }
  const show = told ? item.accept[0] : values
  return (
    <div className={`paper-fill${item.pic?.kind === 'solids' ? ' stacked' : ''}`}>
      <div className="paper-left">
        <p className={`paper-formula num${ops ? ' eq' : ''}${item.separate || !/^[#@]/.test(item.template) && item.text ? ' words' : ''}`}>
          {parts.map((t, i) => ('slot' in t ? (
            <button
              key={i}
              className={`paper-slot ${t.kind === 'o' ? 'op' : ''}${!locked && at === t.slot ? ' on' : ''}${told ? ' told' : ''}`}
              aria-label={`第 ${t.slot + 1} 个空${show[t.slot] ? `：${show[t.slot]}` : ''}`}
              disabled={locked}
              onClick={() => setAt(t.slot)}
            >{show[t.slot]}</button>
          ) : t.text.endsWith('\n') ? <Fragment key={i}><span> {t.text.trim()}</span><span className="paper-break" /></Fragment> : <span key={i}>{item.text ? t.text : spaced(t.text)}</span>))}
        </p>
        {note && !locked && item.text && <p className="paper-retry" role="status">🤔 {note}</p>}
      </div>
      {!locked && (
        <div className={`paper-keys${ops ? ' ops' : ''}`}>
          {['1', '2', '3', ...(ops ? ['+'] : []), '4', '5', '6', ...(ops ? ['−'] : []), '7', '8', '9', ...(ops ? [''] : []), '⌫', '0'].map((k) => k === '' ? <span key="gap" /> : (
            <button key={k} className="btn btn-ghost paper-key num" aria-label={k === '⌫' ? '删掉' : k === '+' ? '加号' : k === '−' ? '减号' : k} disabled={/\d/.test(k) && kinds[at] !== 'n'}
              onClick={() => (k === '⌫' ? back() : k === '+' || k === '−' ? op(k) : digit(k))}>{k}</button>
          ))}
          <button className={`btn btn-primary paper-key${ops ? ' ok-wide' : ''}`} aria-label="填好了" disabled={!full} onClick={check}>✓</button>
        </div>
      )}
    </div>
  )
}
