import { useState } from 'react'
import { useStore } from '../../app/store'
import { SEEDS, SPECIAL_SEEDS } from '../../data/plants'
import { VISITORS } from '../../data/visitors'
import { COMBOS } from '../../data/combos'
import { FAVORS } from '../../data/favors'
import { doneFavors, heartsOf } from '../../engine/favors'
import { Hearts } from '../garden/Favors'
import { BADGES } from '../../data/badges'
import { Icon } from '../../ui/Icon'
import { allDoneDays, monthGrid, shiftMonth } from '../../engine/stats'
import { firstDataDay, planResolver } from '../../engine/plans'
import { formatDay, toTaskDay } from '../../engine/taskDay'
import '../shop/shop.css'
import './codex.css'

type Tab = 'plants' | 'visitors' | 'favors' | 'combos' | 'badges' | 'calendar'
const TABS: { id: Tab; label: string }[] = [
  { id: 'plants', label: '🌷 植物' },
  { id: 'visitors', label: '🐾 访客' },
  { id: 'favors', label: '💗 心愿' },
  { id: 'combos', label: '✨ 组合' },
  { id: 'badges', label: '🏅 徽章' },
  { id: 'calendar', label: '⭐ 全勤日历' },
]

/** 图鉴五页（植物、访客、心愿、组合、徽章）和全勤日历 */
export function Codex() {
  const [tab, setTab] = useState<Tab>('plants')
  return (
    <div>
      <h2 className="sheet-title">📖 图鉴</h2>
      <nav className="shop-tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`shop-tab${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </nav>
      {tab === 'plants' && <PlantsPage />}
      {tab === 'visitors' && <VisitorsPage />}
      {tab === 'favors' && <FavorsPage />}
      {tab === 'combos' && <CombosPage />}
      {tab === 'badges' && <BadgesPage />}
      {tab === 'calendar' && <CalendarPage />}
    </div>
  )
}

/** 收集进度：数字 + 一条进度条 */
function Count({ label, n, total }: { label: string; n: number; total: number }) {
  return (
    <div className="codex-count">
      <span className="title">{label}</span>
      <span className="codex-meter"><span style={{ width: `${total ? (n / total) * 100 : 0}%` }} /></span>
      <span className="num">{n} / {total}</span>
    </div>
  )
}

function useSeen(kind: 'codex' | 'visitor' | 'badge' | 'combo') {
  const unlocks = useStore((s) => s.unlocks)
  return new Map(unlocks.filter((u) => u.kind === kind).map((u) => [u.refId, u.at]))
}

function PlantsPage() {
  const seen = useSeen('codex')
  const all = [...SEEDS, ...SPECIAL_SEEDS]
  return (
    <>
      <Count label="种出过的植物" n={all.filter((p) => seen.has(p.id)).length} total={all.length} />
      <div className="codex-grid">
        {all.map((p) => {
          const on = seen.has(p.id)
          return (
            <div key={p.id} className={`codex-card${on ? ' got' : ' unknown'}`}>
              <span className="codex-pic"><Icon icon={p.icon} size={60} /></span>
              <span className="title">{on ? p.name : '？？？'}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

function VisitorsPage() {
  const seen = useSeen('visitor')
  const today = useStore((s) => s.today)
  return (
    <>
      <Count label="来过的小客人" n={VISITORS.filter((v) => seen.has(v.id)).length} total={VISITORS.length} />
      <div className="codex-grid wide">
        {VISITORS.map((v) => {
          const at = seen.get(v.id)
          return (
            <div key={v.id} className={`codex-card${at ? ' got' : ' unknown'}`}>
              <span className="codex-pic emoji-pic">{v.icon}</span>
              <span className="title">{at ? v.name : '？？？'}</span>
              <span className="codex-sub">{at ? `第一次来：${formatDay(toTaskDay(new Date(at)), today)}` : `怎样才会来：${v.hint}`}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

/** 小动物的心愿：和每位小动物的友情爱心，正在许的点一下能打开 */
function FavorsPage() {
  const { unlocks, settings, go, openFavor } = useStore()
  const met = useSeen('visitor')
  const done = doneFavors(unlocks)
  const active = settings?.favors?.active ?? []
  return (
    <>
      <Count label="实现的心愿" n={FAVORS.filter((f) => done.has(f.id)).length} total={FAVORS.length} />
      <div className="codex-grid wide">
        {VISITORS.map((v) => {
          const { have, total } = heartsOf(v.id, FAVORS, done)
          const now = FAVORS.find((f) => f.visitor === v.id && active.includes(f.id))
          return (
            <div key={v.id} className={`codex-card${!met.has(v.id) ? ' unknown' : have === total ? ' got' : ' friend'}`}>
              <span className="codex-pic emoji-pic">{v.icon}</span>
              <span className="title">{met.has(v.id) ? v.name : '？？？'}</span>
              <Hearts have={have} total={total} />
              {now ? (
                <button className="btn btn-soft" onClick={() => { go(null); openFavor(now.id) }}>💭 看看心愿</button>
              ) : (
                <span className="codex-sub">{!met.has(v.id) ? '来做客以后会许愿' : have === total ? '你们是最好的朋友啦' : '还没想好下一个心愿'}</span>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

/** 相邻组合：两样东西挨着放就能发现；没发现的也写明怎么摆 */
function CombosPage() {
  const seen = useSeen('combo')
  const today = useStore((s) => s.today)
  return (
    <>
      <Count label="发现的组合" n={COMBOS.filter((c) => seen.has(c.id)).length} total={COMBOS.length} />
      <div className="codex-grid wide">
        {COMBOS.map((c) => {
          const at = seen.get(c.id)
          return (
            <div key={c.id} className={`codex-card${at ? ' got' : ' unknown'}`}>
              <span className="codex-pic emoji-pic">{c.icon}</span>
              <span className="title">{at ? c.name : '？？？'}</span>
              <span className="codex-sub">{`${c.a.label} 挨着 ${c.b.label}`}</span>
              <span className="codex-sub">{at ? `第一次发现：${formatDay(toTaskDay(new Date(at)), today)}` : '两样挨着放，就能发现'}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

function BadgesPage() {
  const seen = useSeen('badge')
  return (
    <>
      <Count label="获得的徽章" n={BADGES.filter((b) => seen.has(b.id)).length} total={BADGES.length} />
      <div className="codex-grid wide">
        {BADGES.map((b) => {
          const on = seen.has(b.id)
          return (
            <div key={b.id} className={`codex-card badge-card${on ? ' got' : ' unknown'}`}>
              <span className="badge-medal">{b.icon}</span>
              <span className="title">{b.name}</span>
              <span className="codex-sub">{b.desc}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

const WEEK = ['日', '一', '二', '三', '四', '五', '六']

function CalendarPage() {
  const { child, tasks, dayPlans, records, today } = useStore()
  const [month, setMonth] = useState(today.slice(0, 7))
  const stars = allDoneDays(planResolver(tasks, dayPlans), records)
  // 建园之前的日子显示“无数据”
  const first = child ? firstDataDay(child, records) : today
  const weeks = monthGrid(month)
  const [y, m] = month.split('-').map(Number)
  const count = weeks.flat().filter((d) => d && stars.has(d)).length
  return (
    <div className="cal">
      <div className="cal-head">
        <button className="btn btn-ghost" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="上个月">‹</button>
        <span className="title cal-title">{y} 年 {m} 月<span className="cal-count">⭐ 全勤 <b className="num">{count}</b> 天</span></span>
        <button className="btn btn-ghost" disabled={month >= today.slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))} aria-label="下个月">›</button>
      </div>
      <div className="cal-grid">
        {WEEK.map((w) => <span key={w} className="cal-week">{w}</span>)}
        {weeks.flat().map((d, i) => (
          <span key={i} className={`cal-day${d && stars.has(d) ? ' star' : ''}${d && d < first ? ' no-data' : ''}${d === today ? ' today' : ''}`}>
            {d && (
              <>
                <span className="cal-num num">{Number(d.slice(8))}</span>
                {stars.has(d) && <span className="cal-star">⭐</span>}
                {d < first && <span className="cal-nodata">无数据</span>}
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}
