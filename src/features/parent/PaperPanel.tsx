import { useEffect, useState } from 'react'
import { useStore } from '../../app/store'
import type { PaperItem } from '../../data/mathPapers'
import { paperAnswersOf } from '../../db/papers'
import { formatDay } from '../../engine/taskDay'
import { PaperArt } from '../math/PaperArt'
import { paperReports, type RunReport } from '../math/paperReport'
import { describe, rightValues, valuesText } from '../math/paperText'
import '../math/paper.css'

/** 家长看卷子错题：她填了什么、正确答案、后来有没有做对。做到一半也能看，卷子收起以后还在 */
export function PaperPanel() {
  const { child, today } = useStore()
  const [reports, setReports] = useState<RunReport[] | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  useEffect(() => {
    if (child) paperAnswersOf(child.id).then((a) => setReports(paperReports(a)), console.error)
  }, [child])
  if (!reports) return null
  if (!reports.length) return <div className="empty">还没有做过卷子。孩子做了以后，错题会记在这里</div>
  // 一张卷子一栏：综合练习和口算的错题分开看
  const papers = [...new Set(reports.map((r) => r.paper))].sort((a, b) => Number(!!b.main) - Number(!!a.main))
  const shown = papers.find((p) => p.id === picked) ?? papers[0]
  return (
    <div className="panel">
      <div className="chips">
        {papers.map((p) => <button key={p.id} className={`chip${p === shown ? ' active' : ''}`} onClick={() => setPicked(p.id)}>{p.icon} {p.title}</button>)}
      </div>
      {reports.filter((r) => r.paper === shown).map((r) => {
        const left = r.mistakes.filter((m) => !m.fixed).length
        return (
          <section key={`${r.paper.id}${r.run}`} className="stats-card">
            <h3 className="panel-day">{r.paper.icon} {r.paper.title}</h3>
            <p className="row-sub paper-sum">
              {formatDay(r.from, today)}{r.to !== r.from && ` 到 ${formatDay(r.to, today)}`} · 做了 {r.answered} / {r.total} 题 · 一次就对 {r.firstTry} 题 · 做错过 {r.mistakes.length} 题{left > 0 && `，其中 ${left} 题还没做对`}
            </p>
            {!r.mistakes.length && <p className="row-sub paper-sum">目前没有错题 🎉</p>}
            <ul className="paper-mistakes">
              {[...r.mistakes].sort((a, b) => Number(a.fixed) - Number(b.fixed)).map((m) => (
                <li key={m.item.id}>
                  <div className="paper-mistake-head">
                    <b>{describe(m.item)}</b>
                    <span className={`badge ${m.fixed ? 'done' : 'pending'}`}>{m.fixed ? '✓ 后来做对了' : '还没做对'}</span>
                  </div>
                  <div className="paper-given"><span>填的：</span>{m.wrongs.map((v, i) => <Given key={i} item={m.item} values={v} />)}</div>
                  <div className="paper-given right"><span>正确：</span><Given item={m.item} values={rightValues(m.item)} /></div>
                  {m.item.why && <p className="row-sub">💡 {m.item.why}</p>}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function Given({ item, values }: { item: PaperItem; values: string[] }) {
  const pic = item.type === 'choice' ? item.options[Number(values[0])]?.pic : undefined
  return <em>{valuesText(item, values)}{pic && <PaperArt pic={pic} />}</em>
}
