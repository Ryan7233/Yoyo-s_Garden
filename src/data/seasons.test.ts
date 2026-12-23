import { describe, expect, it } from 'vitest'
import { getCatalogItem } from './catalog'
import { SEASONAL } from './outdoor'
import { SEASONS, inSeason, onSale } from './seasons'

const tree = getCatalogItem('out-xmas-tree')!

describe('季节物品', () => {
  it('圣诞节跨年：12 月 1 日到 1 月 6 日', () => {
    const on = (day: string) => inSeason('christmas', day)
    expect(['2026-11-30', '2026-12-01', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-06', '2027-01-07', '2027-07-01'].map(on)).toEqual([
      false, true, true, true, true, true, false, false,
    ])
    // 明年还会回来
    expect(on('2027-12-25')).toBe(true)
  })

  it('冬天是 12 月到 2 月，闰年的 2 月 29 日也算', () => {
    expect(['2026-11-30', '2026-12-01', '2027-02-28', '2028-02-29', '2027-03-01'].map((d) => inSeason('winter', d))).toEqual([false, true, true, true, false])
  })

  it('春节从初一前两周卖到元宵节：2027 年是 1 月 23 日到 2 月 20 日', () => {
    const on = (day: string) => inSeason('spring-festival', day)
    expect(['2027-01-22', '2027-01-23', '2027-02-06', '2027-02-20', '2027-02-21'].map(on)).toEqual([false, true, true, true, false])
    expect(['2028-01-11', '2028-01-12', '2028-02-09', '2028-02-10'].map(on)).toEqual([false, true, true, false])
  })

  it('过季不卖；设成心愿的留着；平常的东西一直卖', () => {
    expect(onSale(tree, '2026-12-24')).toBe(true)
    expect(onSale(tree, '2027-03-01')).toBe(false)
    expect(onSale(tree, '2027-03-01', tree.id)).toBe(true)
    expect(onSale(getCatalogItem('out-rock')!, '2027-03-01')).toBe(true)
  })

  it('每件季节物品都属于一个有日期的季节，而且要花金币买', () => {
    for (const i of SEASONAL) {
      expect(SEASONS.some((s) => s.id === i.season), i.name).toBe(true)
      expect(i.price, i.name).toBeGreaterThan(0)
    }
  })
})
