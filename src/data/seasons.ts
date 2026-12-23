// 季节和节日（SPEC 5.10）：按真实日期上架，过了就收起来，明年再来
import type { CatalogItem, SeasonId } from './types'

export interface Season {
  id: SeasonId
  name: string
  icon: string
  /** 每年从哪天到哪天（'MM-DD'，两头都算），可以跨年 */
  from: string
  to: string
}

export const SEASONS: Season[] = [
  { id: 'christmas', name: '圣诞节', icon: '🎄', from: '12-01', to: '01-06' },
]

/** day 是 'YYYY-MM-DD' */
export function inSeason(id: SeasonId, day: string): boolean {
  const s = SEASONS.find((x) => x.id === id)
  if (!s) return false
  const md = day.slice(5)
  return s.from <= s.to ? s.from <= md && md <= s.to : md >= s.from || md <= s.to
}

/** 商店现在卖不卖。已经设成心愿的季节物品，过了季也留着，让她攒够了还能买 */
export function onSale(item: CatalogItem, day: string, wishId?: string): boolean {
  return !item.season || item.id === wishId || inSeason(item.season, day)
}
