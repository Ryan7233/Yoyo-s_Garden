import { useState } from 'react'
import { act, useStore } from '../../app/store'
import { FAVORS, favorById } from '../../data/favors'
import { VISITORS } from '../../data/visitors'
import { changeFavor, completeFavor } from '../../db/favors'
import { doneFavors, favorProgress, heartsOf, type FavorContext } from '../../engine/favors'
import { Celebrate } from '../../ui/Celebrate'
import { Modal } from '../../ui/Modal'
import { toast } from '../../ui/Toast'
import { play } from '../../ui/sfx'
import './favors.css'

function useFavorContext(): FavorContext {
  const { plants, placed, inventory } = useStore()
  return { plants, placed, inventory }
}

/** 某位小动物现在的心愿 id，没有就是 undefined */
export function useFavorOf(): (visitorId: string) => string | undefined {
  const active = useStore((s) => s.settings?.favors?.active)
  return (visitorId) => active?.find((id) => favorById(id)?.visitor === visitorId)
}

export function Hearts({ have, total }: { have: number; total: number }) {
  return (
    <span className="hearts" role="img" aria-label={`友情爱心 ${have} 颗，一共 ${total} 颗`}>
      {Array.from({ length: total }, (_, i) => <span key={i}>{i < have ? '❤️' : '🤍'}</span>)}
    </span>
  )
}

/** 花园上方的小动物头像：点开看心愿；做到了就亮起来 */
export function FavorChips() {
  const active = useStore((s) => s.settings?.favors?.active) ?? []
  const openFavor = useStore((s) => s.openFavor)
  const ctx = useFavorContext()
  return (
    <>
      {active.map((id) => {
        const f = favorById(id)
        const v = VISITORS.find((x) => x.id === f?.visitor)
        if (!f || !v) return null
        const { ready } = favorProgress(f, ctx)
        return (
          <button key={id} className={`favor-chip${ready ? ' ready' : ''}`} onClick={() => openFavor(id)} aria-label={`${v.name}的心愿${ready ? '，可以实现了' : ''}`}>
            <span className="favor-face">{v.icon}</span>
            <span className="favor-dot" aria-hidden>{ready ? '💗' : '💭'}</span>
          </button>
        )
      })}
    </>
  )
}

/** 心愿卡片：小动物说的话、要做什么、送给它；换一个没有任何损失 */
export function FavorSheet() {
  const { child, favorId, openFavor, unlocks } = useStore()
  const ctx = useFavorContext()
  const [busy, setBusy] = useState(false)
  const f = favorId ? favorById(favorId) : undefined
  const v = VISITORS.find((x) => x.id === f?.visitor)
  if (!child || !f || !v) return null

  const done = doneFavors(unlocks)
  const close = () => openFavor(null)
  const run = async (fn: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  if (done.has(f.id))
    return (
      <>
        <Celebrate />
        <Modal onClose={close}>
          <span className="favor-big">{v.icon}</span>
          <h2 className="modal-title">{v.name}的心愿实现啦！</h2>
          <p className="favor-say">{f.thanks}</p>
          <Hearts {...heartsOf(v.id, FAVORS, done)} />
          <div className="modal-actions">
            <button className="btn btn-primary btn-big" onClick={close}>太好啦</button>
          </div>
        </Modal>
      </>
    )

  const p = favorProgress(f, ctx)
  const gift = f.rule.kind === 'gift'
  return (
    <Modal onClose={close}>
      <span className="favor-big">{v.icon}</span>
      <h2 className="modal-title">{v.name}的心愿</h2>
      <p className="favor-say">{f.say}</p>
      <div className={`favor-how${p.ready ? ' ready' : ''}`}>
        <span className="favor-icon" aria-hidden>{f.icon}</span>
        <span>{f.how}</span>
        {p.need > 1 && <b className="num">{p.have} / {p.need}</b>}
        {p.ready && <span aria-hidden>✅</span>}
      </div>
      <p className="hint">{p.ready ? (gift ? '背包里有啦，要送给它吗？' : '已经做好啦，快告诉它！') : '不着急，什么时候做好都可以'}</p>
      <div className="modal-actions">
        <button className="btn btn-ghost" disabled={busy} onClick={() => run(async () => {
          const next = await act(() => changeFavor(child.id, f.id))
          if (next.active.includes(f.id)) toast('现在没有别的心愿啦，先留着这个吧')
          else {
            close()
            toast('换好啦，这个心愿以后再说')
          }
        })}>换一个</button>
        {p.ready ? (
          <button className="btn btn-primary btn-big" disabled={busy} onClick={() => run(async () => {
            if (await act(() => completeFavor(child.id, f.id))) play('fanfare')
            else toast('还差一点点，再看看吧')
          })}>{gift ? '送给它' : '告诉它'}</button>
        ) : (
          <button className="btn btn-primary btn-big" onClick={close}>知道啦</button>
        )}
      </div>
    </Modal>
  )
}
