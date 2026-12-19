import { useRef, useState } from 'react'
import { act, useStore } from '../../app/store'
import { addDrawing, hangDrawing } from '../../db/decorate'
import { Modal } from '../../ui/Modal'
import { toast } from '../../ui/Toast'
import { play } from '../../ui/sfx'
import { shrinkPhoto } from './photo'

/**
 * 点“我的画框”：拍一张自己画的画挂上去；以前拍过的画都留着，点一张就换上。
 * 照片只存在这台 iPad 上（备份时一起带走），不会传到别的地方。
 */
export function DrawingSheet({ frameId, onClose }: { frameId: string; onClose: () => void }) {
  const { child, placed, drawings } = useStore()
  const frame = placed.find((p) => p.id === frameId)
  const current = drawings.find((d) => d.id === frame?.content)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const hang = async (drawingId: string) => {
    const ok = await act(() => hangDrawing(frameId, drawingId))
    if (ok) {
      play('done')
      onClose()
    } else toast('没挂上，再试一次吧')
  }
  const pick = async (file: File | undefined) => {
    if (!file || !child) return
    setBusy(true)
    try {
      const picture = await shrinkPhoto(file)
      const id = await addDrawing(child.id, picture)
      await hang(id)
    } catch (e) {
      console.error(e)
      toast('照片没读出来，再拍一次试试')
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <Modal onClose={onClose}>
      <h2 className="modal-title">🖼️ 我的画</h2>
      {current ? (
        <div className="art-now">
          <img src={current.image} alt="现在挂着的画" />
        </div>
      ) : (
        <p className="modal-text">把你自己画的画拍下来，就能挂在小屋的墙上啦！</p>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />
      <div className="modal-actions">
        <button className="btn btn-primary btn-big" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? '正在挂上去…' : current ? '📷 换一张新画' : '📷 拍我的画'}
        </button>
      </div>
      {drawings.length > 0 && (
        <>
          <p className="hint art-hint">以前拍的画，点一张就换上：</p>
          <div className="art-grid">
            {[...drawings].reverse().map((d) => (
              <button key={d.id} className={`art-thumb${d.id === current?.id ? ' on' : ''}`} onClick={() => void hang(d.id)} aria-label="换上这张画">
                <img src={d.image} alt="" />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose}>关闭</button>
      </div>
    </Modal>
  )
}
