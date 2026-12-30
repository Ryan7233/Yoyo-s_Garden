/**
 * 把课外书的书页图打成一个 .book 文件，家长在 iPad 上选一次就放好。生成的文件不要提交（仓库是公开的）。
 * 用法：node scripts/book-pack.ts 输出.book 编号=书名=图片目录 …
 * 目录里放 0.jpg（封面）、1.jpg、2.jpg……，数字就是书上印的页码。
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [out, ...specs] = process.argv.slice(2)
const chunks: Buffer[] = []
const books = specs.map((spec) => {
  const [id, title, dir] = spec.split('=')
  const pages = readdirSync(dir).filter((f) => /^\d+\.jpg$/.test(f)).map((f) => parseInt(f)).sort((a, b) => a - b).map((page) => {
    const data = readFileSync(join(dir, `${page}.jpg`))
    chunks.push(data)
    return { page, type: 'image/jpeg', size: data.length }
  })
  return { id, title, pages }
})
const header = Buffer.from(JSON.stringify({ books }))
const length = Buffer.alloc(4)
length.writeUInt32LE(header.length)
writeFileSync(out, Buffer.concat([Buffer.from('YOYOBOOK'), length, header, ...chunks]))
console.log(books.map((b) => `${b.title}：${b.pages.length} 张`).join('\n'))
