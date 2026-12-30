import Dexie from 'dexie'

/**
 * 课外书的书页图：只存在这台 iPad 上，不放进网站（仓库和网站是公开的）。
 * 单独一个库：不进备份，也不动花园的数据。
 * 家长在“家长模式 → 数据”里选一次书包文件，图片按书名编号自动放到对应的卡片上。
 */
export interface BookPage { bookId: string; page: number; type: string; data: ArrayBuffer }
interface BookInfo { id: string; title: string; pages: number }
interface PackHeader { books: { id: string; title: string; pages: { page: number; type: string; size: number }[] }[] }

class BookDB extends Dexie {
  pages!: Dexie.Table<BookPage, [string, number]>
  books!: Dexie.Table<BookInfo, string>
  constructor() {
    super('little-garden-books')
    this.version(1).stores({ pages: '[bookId+page], bookId', books: 'id' })
  }
}
const db = new BookDB()

// 书包文件：8 字节标记 + 4 字节目录长度（小端）+ 目录 JSON + 一张接一张的图片（scripts/book-pack.ts 生成）
export const PACK_MARK = 'YOYOBOOK'
const NOT_A_PACK = '这不是小花园的书包文件，请选 .book 结尾的那个文件'
const BROKEN = '书包文件不完整，请重新下载再选一次'

export async function readPack(file: Blob): Promise<{ books: BookInfo[]; pages: BookPage[] }> {
  const buf = await file.arrayBuffer()
  if (buf.byteLength < 12 || new TextDecoder().decode(buf.slice(0, 8)) !== PACK_MARK) throw new Error(NOT_A_PACK)
  let at = 12 + new DataView(buf).getUint32(8, true)
  let header: PackHeader
  try {
    header = JSON.parse(new TextDecoder().decode(buf.slice(12, at))) as PackHeader
  } catch {
    throw new Error(BROKEN)
  }
  const pages: BookPage[] = []
  for (const b of header.books)
    for (const p of b.pages) {
      pages.push({ bookId: b.id, page: p.page, type: p.type, data: buf.slice(at, at + p.size) })
      at += p.size
    }
  if (at !== buf.byteLength) throw new Error(BROKEN)
  return { books: header.books.map((b) => ({ id: b.id, title: b.title, pages: b.pages.length })), pages }
}

/** 放进这台 iPad：同一本书再放一次就换成新的，别的书不动。返回放好的书名 */
export async function importPack(file: Blob): Promise<string[]> {
  const { books, pages } = await readPack(file)
  await db.transaction('rw', db.books, db.pages, async () => {
    for (const b of books) await db.pages.where('bookId').equals(b.id).delete()
    await db.pages.bulkPut(pages)
    await db.books.bulkPut(books)
  })
  return books.map((b) => b.title)
}

export const installedBooks = (): Promise<BookInfo[]> => db.books.toArray()

export const bookPages = (bookId: string): Promise<BookPage[]> => db.pages.where('bookId').equals(bookId).toArray()
