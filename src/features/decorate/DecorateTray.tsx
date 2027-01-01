import { useEffect, useState } from 'react'
import { useStore, act } from '../../app/store'
import { getCatalogItem } from '../../data/catalog'
import { STYLES } from '../../data/indoor'
import { roomInfo, roomStyle } from '../../data/rooms'
import { applyStyle, growGarden } from '../../db/decorate'
import { BALANCE } from '../../data/balance'
import { buildSceneState, hasRoomFor, slotFor } from '../../engine/placement'
import { gardenRows } from '../../engine/plots'
import { ConfirmDialog } from '../../ui/Modal'
import { toast } from '../../ui/Toast'
import { Icon } from '../../ui/Icon'
import { startPress } from './drag'
import { dropAt } from './actions'
import { useDecorate } from './useDecorate'
import { ItemMenu } from './ItemMenu'
import './decorate.css'

/**
 * 装扮模式的底部工具盒：上面是步骤和按钮，下面是可以左右滑动的物品格。
 * 点了场景里的物品时，工具盒上方换成这件物品的菜单（不盖住场景）。
 */
export function DecorateTray() {
  const { child, inventory, plots, placed, plants, scene, room, setDecorating, setScene } = useStore()
  const { holding, dragging, hold, reset, menuId } = useDecorate()
  const [growing, setGrowing] = useState(false)
  const [asking, setAsking] = useState(false)
  const held = holding ? getCatalogItem(holding.catalogId) : undefined
  // 手里的新东西在花园里一处都放不下：能扩大就问她要不要扩大，已经最大了就提醒先收回一件
  const rows = gardenRows(child)
  const full = scene === 'garden' && holding?.kind === 'new' && !dragging && !!held && !hasRoomFor(held, buildSceneState('outdoor', plots, placed, plants, undefined, rows))
  const canGrow = rows < BALANCE.gardenMaxRows
  const ask = full && canGrow
  // 等这一下点完再弹：触屏点物品时，松手后紧跟着的 click 会落到刚弹出的遮罩上，把问题直接关掉
  useEffect(() => {
    if (!ask) return
    const t = setTimeout(() => setAsking(true), 350)
    return () => { clearTimeout(t); setAsking(false) }
  }, [ask])
  if (!child) return null
  const target = scene === 'garden' ? 'outdoor' : 'indoor'
  const items = inventory
    .map((i) => ({ inv: i, item: getCatalogItem(i.catalogId) }))
    .filter(({ inv, item }) => inv.count > 0 && item && slotFor(item)?.scene === target)
  const ownedStyles = STYLES.filter((s) => s.starter || inventory.some((i) => i.catalogId === s.id))
  const step = holding ? 2 : 1
  const style = roomStyle(child, room)
  const where = scene === 'garden' ? '花园' : room === 'bedroom' ? '小屋' : roomInfo(room).name

  const done = () => {
    reset()
    setDecorating(false)
  }

  const grow = async () => {
    if (growing) return
    setGrowing(true)
    try {
      if (await act(() => growGarden(child.id))) {
        toast('花园变大啦！前面多了一片空草地')
        // 平面花园滑到新草地，让她马上看到能放的格子
        requestAnimationFrame(() => {
          const el = document.querySelector('.scene-scroll')
          el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
        })
      }
    } finally {
      setGrowing(false)
    }
  }

  return (
    <div className="tray">
      {ask && asking && (
        <ConfirmDialog
          title="花园摆满啦，要变大一点吗？"
          message={<>现在放不下<b>{held!.name}</b>了。花园可以往前多出一片草地，不花金币，摆好的东西都不动。</>}
          confirmText="变大"
          cancelText="先不用"
          onCancel={() => hold(null)}
          onConfirm={() => void grow()}
        />
      )}
      {menuId ? (
        <ItemMenu />
      ) : (
        <div className="tray-head">
          <span className="title tray-title">🎨 装扮{where}</span>
          <ol className="tray-steps" aria-label="装扮步骤">
            <li className={step === 1 ? 'on' : 'past'}>拿起物品</li>
            <li className={step === 2 ? 'on' : ''}>
              {full && !canGrow ? <>放不下<b>{held!.name}</b>了，先收回一件吧</> : held ? <>把<b>{held.name}</b>放到绿色格子上</> : '选择位置'}
            </li>
            <li>完成装扮</li>
          </ol>
          {holding && (
            <button className="btn btn-ghost" onClick={() => hold(null)}>放下</button>
          )}
          <button className="btn" onClick={() => { reset(); setScene(scene === 'garden' ? 'house' : 'garden') }}>
            {scene === 'garden' ? '🏠 去小屋' : '🌳 去花园'}
          </button>
          <button className="btn btn-primary" onClick={done}>完成装扮</button>
        </div>
      )}
      <div className="tray-items">
        {items.length === 0 && <span className="tray-empty">背包里没有能摆在{where}的东西，去商店挑一件吧</span>}
        {items.map(({ inv, item }) => {
          const active = holding?.kind === 'new' && holding.catalogId === inv.catalogId
          return (
            <button
              key={inv.id}
              className={`tray-item${active ? ' active' : ''}`}
              aria-pressed={active}
              onPointerDown={(e) =>
                startPress(e, { kind: 'new', catalogId: inv.catalogId }, dropAt, () => hold(active ? null : { kind: 'new', catalogId: inv.catalogId }))
              }
            >
              <span className="tray-icon"><Icon icon={item!.icon} size={48} /></span>
              <span className="tray-name">{item!.name}</span>
              {inv.count > 1 && <span className="tray-count num">×{inv.count}</span>}
            </button>
          )
        })}
        {scene === 'house' && (
          <>
            <span className="tray-sep" aria-hidden />
            {ownedStyles.map((s) => {
              const on = style.wall === s.id || style.floor === s.id
              return (
                <button key={s.id} className={`tray-item style${on ? ' active' : ''}`} aria-pressed={on} onClick={() => act(() => applyStyle(child.id, s.id, room))}>
                  <span className="tray-icon"><Icon icon={s.icon} size={48} /></span>
                  <span className="tray-name">{s.name}</span>
                  {on && <span className="tray-check">✓</span>}
                </button>
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}
