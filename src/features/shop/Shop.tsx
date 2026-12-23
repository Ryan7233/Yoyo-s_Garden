import { useEffect, useState } from 'react'
import { useStore, act } from '../../app/store'
import { POND_ID, SEEDS, SPECIAL_SEEDS } from '../../data/plants'
import { OUTDOOR, OUTDOOR_SPECIAL, SEASONAL } from '../../data/outdoor'
import { INDOOR, ROOM_ITEMS, STYLES } from '../../data/indoor'
import { ownsRoom, roomInfo } from '../../data/rooms'
import { describeUnlock } from '../../data/unlocks'
import { SEASONS, onSale } from '../../data/seasons'
import type { CatalogItem, SeasonId } from '../../data/types'
import { buyItem, progressStats } from '../../db/garden'
import { ruleProgress, type ProgressStats } from '../../engine/unlocks'
import { itemUnlocked } from '../../engine/progress'
import { canWish } from '../../engine/wish'
import { clearWish, setWish } from '../../db/progress'
import { Celebrate } from '../../ui/Celebrate'
import { Reward } from '../../ui/Reward'
import { Icon } from '../../ui/Icon'
import { ConfirmDialog } from '../../ui/Modal'
import { toast } from '../../ui/Toast'
import './shop.css'
import { play } from '../../ui/sfx'

type Tab = 'seed' | 'outdoor' | 'room' | 'indoor' | 'style' | 'special'
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'seed', label: '种子', icon: '🌱' },
  { id: 'room', label: '新房间', icon: '🏠' },
  { id: 'outdoor', label: '户外装饰', icon: '⛲' },
  { id: 'indoor', label: '室内家具', icon: '🛋️' },
  { id: 'style', label: '墙纸地板', icon: '🧱' },
  { id: 'special', label: '特殊', icon: '🌈' },
]

const ITEMS: Record<Tab, CatalogItem[]> = {
  seed: SEEDS,
  outdoor: OUTDOOR,
  room: ROOM_ITEMS,
  // 卧室的家具在前，后面按厨房、浴室、阁楼一套一套排
  indoor: INDOOR.filter((i) => !i.starter),
  style: STYLES.filter((i) => !i.starter),
  special: [...SPECIAL_SEEDS, ...OUTDOOR_SPECIAL],
}


const isStyle = (item: CatalogItem) => item.kind === 'wallStyle' || item.kind === 'floorStyle'
const isRoom = (item: CatalogItem) => item.kind === 'room'

export function Shop() {
  const { child, balance, inventory, unlocks, wish, placed, today, go, setScene, setRoom } = useStore()
  const hasPond = placed.some((p) => p.catalogId === POND_ID) || inventory.some((i) => i.catalogId === POND_ID)
  const [celebrate, setCelebrate] = useState(0)
  const [tab, setTab] = useState<Tab | SeasonId>('seed')
  const [stats, setStats] = useState<ProgressStats | null>(null)
  const [buying, setBuying] = useState<CatalogItem | null>(null)

  useEffect(() => {
    if (child) void progressStats(child.id).then(setStats)
  }, [child])
  if (!child) return null

  // 当季的节日排在最前面，过了季整个分类就收起来
  const festive = SEASONS.map((s) => ({ ...s, items: SEASONAL.filter((i) => i.season === s.id && onSale(i, today, wish?.catalogId)) })).filter((s) => s.items.length)
  const season = festive.find((s) => s.id === tab)
  const shown: Tab = tab in ITEMS ? (tab as Tab) : 'seed'

  return (
    <div className="shop">
      <h2 className="sheet-title">🛍️ 商店</h2>
      <nav className="shop-tabs">
        {[...festive.map(({ id, icon, name }) => ({ id, icon, label: name })), ...TABS].map((t) => (
          <button key={t.id} className={`shop-tab${(season?.id ?? shown) === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>
            <span aria-hidden>{t.icon}</span> {t.label}
          </button>
        ))}
      </nav>
      <div className="shop-grid">
        {(season?.items ?? ITEMS[shown]).map((item) => {
          const locked = !itemUnlocked(item, stats, unlocks)
          // 池塘植物：还没有池塘时提醒一句（不拦着买）
          const pondHint = item.plant?.needs === 'pond' && !hasPond
          const short = item.price - balance.coin
          const owned = (isStyle(item) || isRoom(item)) && inventory.some((i) => i.catalogId === item.id)
          // 新房间的家具：房间还没解锁时先不卖
          const needRoom = !isRoom(item) && item.room && !ownsRoom(inventory, item.room) ? roomInfo(item.room) : undefined
          const gift = item.price <= 0
          const wished = wish?.catalogId === item.id
          return (
            <div key={item.id} className={`shop-card${locked ? ' locked' : ''}${wished ? ' wished' : ''}`}>
              {!locked && !owned && canWish(item) && (
                <button
                  className={`wish-btn${wished ? ' on' : ''}`}
                  aria-label={wished ? '取消心愿' : '设为心愿'}
                  onClick={async () => {
                    await act(async () => {
                      if (wished) await clearWish(child.id)
                      else await setWish(child.id, item.id)
                    })
                    if (!wished) toast(`${item.name}是你的心愿啦，首页能看到进度`)
                  }}
                >
                  {wished ? '💗' : '🤍'}
                </button>
              )}
              <div className="shop-stand">
                <span className="shop-icon"><Icon icon={item.icon} size={84} /></span>
                {locked && <span className="lock" aria-label="还没解锁">🔒</span>}
              </div>
              <div className="title shop-name">
                {item.name}
                {item.plant ? <span className="shop-kind">种子</span> : null}
                {item.room && !isRoom(item) ? <span className="shop-kind">{roomInfo(item.room).name}</span> : null}
              </div>
              {!gift && <div className="price-tag"><Reward coins={item.price} /></div>}
              {item.note && <div className="shop-note">{item.note}</div>}
              {pondHint && !locked && <div className="shop-note">要先有一个池塘才能种哦</div>}
              <div className="shop-action">
                {locked && item.unlock ? (
                  <div className="shop-unlock">
                    <span>🔒 {describeUnlock(item.unlock)}</span>
                    {stats && (
                      <span className="mini-meter" aria-label="解锁进度">
                        <span style={{ width: `${Math.min(1, ruleProgress(item.unlock, stats) / item.unlock.count) * 100}%` }} />
                        <b className="num">{Math.min(ruleProgress(item.unlock, stats), item.unlock.count)} / {item.unlock.count}</b>
                      </span>
                    )}
                  </div>
                ) : gift ? (
                  <span className="badge done">✓ 已送给你，去装扮里摆放</span>
                ) : owned && isRoom(item) ? (
                  <button className="btn" onClick={() => { setRoom(item.room!); setScene('house'); go(null) }}>✓ 已解锁，去看看</button>
                ) : owned ? (
                  <span className="badge done">✓ 已拥有，在装扮里更换</span>
                ) : needRoom ? (
                  <span className="shop-note">🔒 先解锁{needRoom.name}才能买</span>
                ) : short > 0 ? (
                  <button className="btn" disabled>还差 <span className="num">{short}</span> 金币</button>
                ) : (
                  <button className="btn btn-primary" onClick={() => setBuying(item)}>买</button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {celebrate > 0 && <Celebrate key={celebrate} />}
      {buying && (
        <ConfirmDialog
          title={isRoom(buying) ? `解锁${buying.name}？` : `买一个${buying.name}${buying.plant ? '种子' : ''}？`}
          message={`花 ${buying.price} 金币，买完还剩 ${balance.coin - buying.price} 金币`}
          confirmText="买！"
          cancelText="不买了"
          onCancel={() => setBuying(null)}
          onConfirm={async () => {
            const r = await act(() => buyItem(child.id, buying.id))
            setBuying(null)
            if (r.ok) play(r.wishDone || isRoom(buying) ? 'fanfare' : 'buy')
            if (r.ok && r.wishDone) {
              setCelebrate((n) => n + 1)
              toast(`心愿实现啦！${buying.name}放进背包了，再挑一个新心愿吧`)
            } else if (r.ok && isRoom(buying)) {
              setCelebrate((n) => n + 1)
              toast(roomInfo(buying.room!).hello)
            } else if (r.ok) toast(isStyle(buying) ? `买到${buying.name}啦，在小屋装扮里换上吧` : `${buying.name}${buying.plant ? '种子' : ''}放进背包啦`)
          }}
        />
      )}
    </div>
  )
}
