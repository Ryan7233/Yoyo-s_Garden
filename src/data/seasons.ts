// 季节和节日（SPEC 5.10）：按真实日期上架，过了就收起来，明年再来
import type { CatalogItem, SeasonId } from './types'

export interface Season {
  id: SeasonId
  name: string
  icon: string
  /** 每年从哪天到哪天（'MM-DD'，两头都算），可以跨年；春节跟着农历走，写成一年一行的日期 */
  when: { from: string; to: string } | { ranges: [from: string, to: string][] }
}

/** 正月初一。写成固定表：有的系统会把 2027 年算成 2 月 7 日 */
export const LUNAR_NEW_YEAR = [
  '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23',
  '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08', '2036-01-28',
]
const shift = (day: string, n: number) => new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10)

/** 商店里按这个顺序排：节日在前，冬天在后 */
export const SEASONS: Season[] = [
  // 初一前两周，到正月十五元宵节
  { id: 'spring-festival', name: '春节', icon: '🧧', when: { ranges: LUNAR_NEW_YEAR.map((d) => [shift(d, -14), shift(d, 14)]) } },
  { id: 'christmas', name: '圣诞节', icon: '🎄', when: { from: '12-01', to: '01-06' } },
  { id: 'winter', name: '冬天', icon: '⛄', when: { from: '12-01', to: '02-29' } },
]

/** day 是 'YYYY-MM-DD' */
export function inSeason(id: SeasonId, day: string): boolean {
  const when = SEASONS.find((x) => x.id === id)?.when
  if (!when) return false
  if ('ranges' in when) return when.ranges.some(([from, to]) => from <= day && day <= to)
  const md = day.slice(5)
  return when.from <= when.to ? when.from <= md && md <= when.to : md >= when.from || md <= when.to
}

/** 商店现在卖不卖。已经设成心愿的季节物品，过了季也留着，让她攒够了还能买 */
export function onSale(item: CatalogItem, day: string, wishId?: string): boolean {
  return !item.season || item.id === wishId || inSeason(item.season, day)
}
