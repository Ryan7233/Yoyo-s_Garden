import { useEffect, useRef, useState } from 'react'
import { importPack, installedBooks } from '../../db/books'
import { requestPersistence } from '../../db/schema'

/** 放入课外书的书页图：选一次文件，自动放到对应的伊顿卡片上，只存在这台 iPad */
export function BookPackRow() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [titles, setTitles] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const refresh = () => installedBooks().then((b) => setTitles(b.map((x) => x.title))).catch(() => {})
  useEffect(() => { void refresh() }, [])

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setMsg('')
    try {
      const done = await importPack(file)
      await requestPersistence()
      setMsg(`✓ 放好了 ${done.length} 本，打开伊顿英语作业就能看到书页`)
      await refresh()
    } catch (e) {
      setMsg(`✗ ${(e as Error).message}`)
    }
    setBusy(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="row">
      <span className="row-icon">📚</span>
      <div className="row-main">
        <div className="row-title">放入课外书的书页图</div>
        <div className="row-sub">{msg || (titles.length ? `已经放好：${titles.join('、')}` : '选一次 .book 文件就好，图片只存在这台 iPad 上')}</div>
      </div>
      {/* 不写 accept：iPad 不认识 .book，写了反而选不了 */}
      <button className="btn btn-ghost" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? '正在放…' : '选择文件'}</button>
      <input ref={fileRef} type="file" aria-label="课外书文件" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
    </div>
  )
}
