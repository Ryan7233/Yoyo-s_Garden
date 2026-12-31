import 'fake-indexeddb/auto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ETON_LESSONS } from '../data/etonLessons'
import { bookPages, importPack, installedBooks, readPack } from './books'

/** 用真的打包脚本做一个小书包 */
function pack(books: Record<string, Record<number, string>>): Buffer {
  const dir = mkdtempSync(join(tmpdir(), 'book-'))
  const specs = Object.entries(books).map(([id, pages]) => {
    mkdirSync(join(dir, id))
    for (const [n, text] of Object.entries(pages)) writeFileSync(join(dir, id, `${n}.jpg`), text)
    return `${id}=Book ${id}=${join(dir, id)}`
  })
  execFileSync('node', ['scripts/book-pack.ts', join(dir, 'out.book'), ...specs])
  return readFileSync(join(dir, 'out.book'))
}
const blob = (b: Buffer) => new Blob([new Uint8Array(b)])
const text = (d: ArrayBuffer) => new TextDecoder().decode(d)

describe('课外书书包', () => {
  it('一个文件放两本书，页码对得上；再放一次换新的，别的书不动', async () => {
    expect(await importPack(blob(pack({ a: { 0: 'cover', 1: 'one', 10: 'ten' }, b: { 1: 'b-one' } })))).toEqual(['Book a', 'Book b'])
    expect((await bookPages('a')).map((p) => [p.page, text(p.data)])).toEqual([[0, 'cover'], [1, 'one'], [10, 'ten']])
    await importPack(blob(pack({ a: { 1: 'new' } })))
    expect((await bookPages('a')).map((p) => text(p.data))).toEqual(['new'])
    expect((await bookPages('b')).map((p) => text(p.data))).toEqual(['b-one'])
    expect((await installedBooks()).map((b) => [b.id, b.pages])).toEqual([['a', 1], ['b', 1]])
  }, 30_000)

  it('选错文件、下载不完整都说清楚，不动已经放好的书', async () => {
    await importPack(blob(pack({ c: { 1: 'keep' } })))
    await expect(readPack(new Blob(['%PDF-1.7 something else']))).rejects.toThrow('不是小花园的书包')
    await expect(importPack(blob(pack({ c: { 1: 'xx', 2: 'long page' } }).subarray(0, -3)))).rejects.toThrow('不完整')
    expect((await bookPages('c')).map((p) => text(p.data))).toEqual(['keep'])
  }, 30_000)

  it('两本课外书的正文页、书末题都接上了书页', () => {
    const got: Record<string, number[]> = {}
    for (const l of ETON_LESSONS)
      for (const c of l.cards) {
        if (c.kind === 'read' && c.book) (got[c.book] ??= []).push(...c.sections.flatMap((s) => s.pages ?? []))
        if (c.kind === 'talk' && c.book) (got[c.book.id] ??= []).push(...c.book.pages)
      }
    expect(got).toEqual({ 'ice-snow': [1, 2, 3, 4, 5, 6, 7, 8, 7, 9], 'do-work': [1, 2, 3, 4, 5, 6, 7, 8, 1, 9] })
  })
})
