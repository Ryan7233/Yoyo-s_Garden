import { useEffect, useState } from 'react'
import { bookPages } from '../../db/books'

/** 这台 iPad 上存着的书页图（页码 → 图片地址）；没放过就是空的，卡片照常显示文字 */
export function useBookPages(bookId: string | undefined): Map<number, string> {
  const [urls, setUrls] = useState<Map<number, string>>(new Map())
  useEffect(() => {
    if (!bookId) return
    let made: string[] = []
    let gone = false
    bookPages(bookId).then((list) => {
      if (gone) return
      const next = new Map(list.map((p) => [p.page, URL.createObjectURL(new Blob([p.data], { type: p.type }))]))
      made = [...next.values()]
      setUrls(next)
    }).catch(() => {}) // 读不到就只显示文字
    return () => {
      gone = true
      made.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [bookId])
  return urls
}

/** 几页书并排，点一下放大到整行 */
export function BookPages({ urls, pages }: { urls: Map<number, string>; pages: number[] }) {
  const [big, setBig] = useState<number | null>(null)
  const have = pages.filter((p) => urls.has(p))
  if (!have.length) return null
  return (
    <div className="eton-book-pages">
      {have.map((p) => (
        <button key={p} className={big === p ? 'big' : ''} onClick={() => setBig(big === p ? null : p)} aria-label={`${big === p ? '缩小' : '放大'}${p ? `第 ${p} 页` : '封面'}`}>
          <img src={urls.get(p)} alt={p ? `书的第 ${p} 页` : '书的封面'} />
        </button>
      ))}
    </div>
  )
}
