import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { act, useStore } from '../../app/store'
import { BALANCE } from '../../data/balance'
import { STYLE_CSS } from '../../data/indoor'
import { harvestInfo } from '../../data/plants'
import { Icon } from '../../ui/Icon'
import { ScrollHints } from '../../ui/ScrollHints'
import { SKY, skyPhase } from '../garden/sky'
import { PlantArt } from '../garden/PlantArt'
import { PlantSheet } from '../garden/PlantSheet'
import { PlacedView, placedProps } from '../decorate/PlacedView'
import { PlacementLayer } from '../decorate/PlacementLayer'
import { VasePicker } from './VasePicker'
import { DrawingSheet } from './DrawingSheet'
import { Visitors } from '../garden/Visitors'
import { play } from '../../ui/sfx'
import { ROOMS, ownsRoom, roomInfo, roomItemId, roomOf, roomStyle, type RoomInfo } from '../../data/rooms'
import type { RoomId } from '../../data/types'
import { buyItem } from '../../db/garden'
import { ConfirmDialog } from '../../ui/Modal'
import { Celebrate } from '../../ui/Celebrate'
import { toast } from '../../ui/Toast'
import { useDecorate } from '../decorate/useDecorate'
import { woodView } from '../../app/woodView'
import type { RoomToy } from './dollhouse/layout'
import './house.css'

const Dollhouse = lazy(() => import('./dollhouse/Dollhouse'))

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])
  return now
}

/** 挂钟：真实时间，指针 + 数字 */
function WallClock({ now }: { now: Date }) {
  const h = now.getHours()
  const m = now.getMinutes()
  const ha = ((h % 12) + m / 60) * 30
  const ma = m * 6
  return (
    <span className="clock">
      <svg viewBox="0 0 64 64" aria-hidden>
        <circle cx={32} cy={33} r={27} fill="#B4824F" stroke="#5B4366" strokeWidth={2.5} />
        <circle cx={32} cy={31} r={23} fill="#FFFAF0" stroke="#5B4366" strokeWidth={2} />
        {[0, 90, 180, 270].map((a) => (
          <rect key={a} x={31} y={10} width={2} height={5} rx={1} fill="#5B4366" transform={`rotate(${a} 32 31)`} />
        ))}
        <line x1={32} y1={31} x2={32} y2={19} stroke="#5B4366" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${ha} 32 31)`} />
        <line x1={32} y1={31} x2={32} y2={13} stroke="#E85A8F" strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${ma} 32 31)`} />
        <circle cx={32} cy={31} r={2.5} fill="#5B4366" />
        <path d="M16 22 Q20 14 28 12" fill="none" stroke="#FFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
      </svg>
      <span className="clock-time num">{h}:{String(m).padStart(2, '0')}</span>
    </span>
  )
}

/** 小屋顶上的房间牌：已有的点一下就过去，没解锁的显示要多少金币 */
function RoomTabs({ room, onPick }: { room: RoomId; onPick: (r: RoomInfo) => void }) {
  const { inventory } = useStore()
  return (
    <nav className="room-tabs" aria-label="房间">
      {ROOMS.map((r) => {
        const own = ownsRoom(inventory, r.id)
        return (
          <button key={r.id} className={`room-tab${r.id === room ? ' on' : ''}${own ? '' : ' locked'}`} aria-pressed={r.id === room} onClick={() => onPick(r)}>
            <span aria-hidden>{r.icon}</span> {r.name}
            {!own && <span className="room-price">🔒 <span className="num">{r.price}</span></span>}
          </button>
        )
      })}
    </nav>
  )
}

/** 墙上的房间小摆设：卧室彩旗、厨房搁板、浴室泡泡、阁楼斜屋顶和圆窗 */
function WallDecor({ room, sky }: { room: RoomId; sky: string }) {
  if (room === 'kitchen') return <div className="kitchen-shelf" aria-hidden><span>🫙</span><span>🧂</span><span>🍯</span><span>🥫</span></div>
  if (room === 'bath') return <div className="bath-bubbles" aria-hidden>{[12, 30, 55, 72, 88].map((x, i) => <span key={x} style={{ left: `${x}%`, animationDelay: `${i * 0.9}s` }} />)}</div>
  if (room === 'attic') return (
    <div className="attic-roof" aria-hidden>
      <span className="attic-window" style={{ '--window-sky': sky } as CSSProperties} />
    </div>
  )
  return (
    <div className="bunting" aria-hidden>
      <svg viewBox="0 0 400 46" preserveAspectRatio="none">
        <path d="M0 6 Q200 30 400 6" fill="none" stroke="#B4824F" strokeWidth={2} />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 18 + i * 36
          const y = 6 + 24 * (1 - ((x - 200) / 200) ** 2)
          const c = ['var(--primary)', '#FFD66B', '#7ED7B5', '#B79CED'][i % 4]
          return <path key={i} d={`M${x - 11} ${y} L${x + 11} ${y} L${x} ${y + 18} Z`} fill={c} stroke="#5B4366" strokeWidth={1.5} strokeLinejoin="round" />
        })}
      </svg>
    </div>
  )
}

const SKY_VIEWS = ['🌙', '🪐', '⭐', '☄️', '🌕']

/** 我的画框：挂着她拍下来的画；还没挂画时是一个空画框，中间一个小相机 */
function MyArt({ image }: { image?: string }) {
  return (
    <span className={`my-art${image ? '' : ' empty'}`}>
      {image ? <img src={image} alt="我的画" draggable={false} /> : <span aria-hidden>📷</span>}
    </span>
  )
}

/**
 * 室内小屋：上面是墙（挂件一排），下面是有透视感的地板（8 × 5）。
 * 小屋分几个房间（卧室、厨房、浴室、阁楼），顶上的房间牌切换；没解锁的点了用金币解锁。
 * 地板每一行从里到外略微变高，格子仍是 DOM 网格，点击和摆放位置与看到的一致。
 */
export function HouseScene() {
  const { child, placed, plants, today, decorating, inventory, balance, room, setRoom, setScene, drawings } = useStore()
  // 木作 3D 和花园共用一个开关：从 3D 花园进门，看到的也是 3D 小屋
  const [wood, setWood] = useState(woodView.get)
  const switchView = (next: boolean) => {
    woodView.set(next)
    setWood(next)
  }
  const [plantId, setPlantId] = useState<string | null>(null)
  const [vaseId, setVaseId] = useState<string | null>(null)
  const [artId, setArtId] = useState<string | null>(null)
  const [singing, setSinging] = useState<string | null>(null)
  // 会动的家具：正在动的是哪一件（烤箱、浴缸、望远镜、旋转木马、钢琴）
  const [busy, setBusy] = useState<{ id: string; n: number } | null>(null)
  const [starry, setStarry] = useState(0)
  const [unlocking, setUnlocking] = useState<RoomInfo | null>(null)
  const [celebrate, setCelebrate] = useState(0)
  const now = useClock()
  // 档案里的房间没了（比如恢复了旧备份）：回卧室
  useEffect(() => {
    if (!ownsRoom(inventory, room)) setRoom('bedroom')
  }, [inventory, room, setRoom])
  if (!child) return null

  const sing = (id: string) => {
    play('song')
    setSinging(id)
    setTimeout(() => setSinging((cur) => (cur === id ? null : cur)), 3200)
  }
  /** 点一下会动的家具：动几秒再停 */
  const animate = (id: string, sound: Parameters<typeof play>[0], ms: number) => {
    play(sound)
    const n = Date.now()
    setBusy({ id, n })
    setTimeout(() => setBusy((cur) => (cur?.n === n ? null : cur)), ms)
  }
  const stars = () => {
    play('twinkle')
    const n = Date.now()
    setStarry(n)
    setTimeout(() => setStarry((cur) => (cur === n ? 0 : cur)), 4500)
  }
  const on = (id: string) => busy?.id === id
  const tapOf = (p: { id: string; catalogId: string }): (() => void) | undefined => {
    switch (p.catalogId) {
      case 'in-vase': return () => setVaseId(p.id)
      case 'in-my-art': return () => setArtId(p.id)
      case 'in-sing-corner': return () => sing(p.id)
      case 'in-oven': return () => animate(p.id, 'ding', 2600)
      case 'in-bathtub': return () => animate(p.id, 'bubbles', 3000)
      case 'in-telescope': return () => animate(p.id, 'twinkle', 3000)
      case 'in-carousel': return () => animate(p.id, 'song', 3400)
      case 'in-piano': return () => animate(p.id, 'piano', 1800)
      case 'in-crystal-ball': return stars
      default: return undefined
    }
  }

  const pickRoom = (r: RoomInfo) => {
    if (ownsRoom(inventory, r.id)) {
      if (r.id !== room) {
        useDecorate.getState().reset()
        setRoom(r.id)
      }
      return
    }
    if (balance.coin < r.price) {
      toast(`解锁${r.name}要 ${r.price} 金币，还差 ${r.price - balance.coin} 个。可以去商店把它设成心愿哦`)
      return
    }
    setUnlocking(r)
  }

  const indoor = placed.filter((p) => p.scene === 'indoor' && roomOf(p) === room)
  const wall = indoor.filter((p) => p.layer === 'wall')
  const floor = indoor.filter((p) => p.layer === 'ground')
  const pots = plants.filter((p) => p.scene === 'indoor' && roomOf(p) === room)
  const sky = SKY[skyPhase(now.getHours())]
  const style = roomStyle(child, room)
  const vars = { '--cols': BALANCE.indoorWidth, '--rows': BALANCE.indoorHeight, '--slots': BALANCE.wallSlots } as CSSProperties

  /** 3D 小屋里点了家具或盆栽：和 2D 里点一样 */
  const tap3d = (t: RoomToy) => {
    if (t.kind === 'plant') setPlantId(t.id)
    else {
      const act = tapOf({ id: t.id, catalogId: t.catalogId })
      // 3D 里收音机、吉他也能响
      if (act) act()
      else if (t.catalogId === 'in-radio' || t.catalogId === 'in-guitar') play('song')
    }
  }

  return (
    <>
      {wood ? (
        <Suspense fallback={<p role="status">正在打开木作小屋…</p>}>
          <Dollhouse onTap={tap3d} onDoor={() => setScene('garden')} onExit={() => switchView(false)} />
        </Suspense>
      ) : (
      <>
      <ScrollHints />
      <div className="scene-scroll">
        <div className={`room room-${room}`} style={vars}>
          <div className="wall" style={{ background: STYLE_CSS[style.wall] ?? STYLE_CSS['wall-default'] }}>
            <div className="wall-light" aria-hidden />
            <WallDecor room={room} sky={sky} />
            <div className="wall-grid">
              {wall.map((p) => (
                <PlacedView key={p.id} {...placedProps(p)} className="wall-item" wall onTap={tapOf(p)}>
                  {p.catalogId === 'in-window' ? (
                    <span className="window" style={{ '--window-sky': sky } as CSSProperties}>
                      <span className="window-glass" />
                      <span className="window-sill" />
                    </span>
                  ) : p.catalogId === 'in-clock' ? (
                    <WallClock now={now} />
                  ) : p.catalogId === 'in-my-art' ? (
                    <MyArt image={drawings.find((d) => d.id === p.content)?.image} />
                  ) : undefined}
                </PlacedView>
              ))}
              {decorating && <PlacementLayer scene="indoor" layer="wall" cols={BALANCE.wallSlots} rows={1} />}
            </div>
            <div className="baseboard" aria-hidden />
          </div>
          <div className="floor" style={{ background: STYLE_CSS[style.floor] ?? STYLE_CSS['floor-wood'] }}>
            <div className="floor-shade" aria-hidden />
            <div className="floor-sides" aria-hidden />
            <div className="floor-grid">
              {floor.map((p) => {
                const flower = p.content ? harvestInfo(p.content) : undefined
                return (
                  <PlacedView
                    key={p.id}
                    {...placedProps(p)}
                    className="floor-item"
                    onTap={tapOf(p)}
                  >
                    {p.catalogId === 'in-vase' ? (
                      <span className="vase">
                        {flower && <span className="vase-flower"><Icon icon={flower.icon} fluid /></span>}
                        <Icon icon="svg:vase" fluid />
                      </span>
                    ) : p.catalogId === 'in-sing-corner' ? (
                      <span className="sing">
                        <Icon icon="🎤" fluid />
                        {singing === p.id && ['🎵', '🎶', '🎵'].map((n, i) => (
                          <span key={i} className="sing-note" style={{ left: `${10 + i * 28}%`, animationDelay: `${i * 0.3}s` }}>{n}</span>
                        ))}
                      </span>
                    ) : p.catalogId === 'in-oven' ? (
                      <span className={`toy oven${on(p.id) ? ' go' : ''}`}>
                        <Icon icon="svg:oven" fluid />
                        {on(p.id) && <><span className="toy-pop">🧁</span><span className="toy-word">叮！</span></>}
                      </span>
                    ) : p.catalogId === 'in-bathtub' ? (
                      <span className={`toy tub${on(p.id) ? ' go' : ''}`}>
                        <Icon icon="svg:bathtub" fluid />
                        {on(p.id) && [8, 22, 38, 52, 66, 80].map((x, i) => <span key={x} className="toy-bubble" style={{ left: `${x}%`, animationDelay: `${(i % 3) * 0.35}s` }} />)}
                      </span>
                    ) : p.catalogId === 'in-telescope' ? (
                      <span className="toy">
                        <Icon icon="🔭" fluid />
                        {on(p.id) && <span className="toy-sky">{SKY_VIEWS[busy!.n % SKY_VIEWS.length]}</span>}
                      </span>
                    ) : p.catalogId === 'in-carousel' || p.catalogId === 'in-piano' ? (
                      <span className={`toy${on(p.id) ? (p.catalogId === 'in-carousel' ? ' spin' : ' hop') : ''}`}>
                        <Icon icon={p.catalogId === 'in-carousel' ? '🎠' : '🎹'} fluid />
                        {on(p.id) && ['🎵', '🎶', '🎵'].map((n, i) => (
                          <span key={i} className="sing-note" style={{ left: `${10 + i * 28}%`, animationDelay: `${i * 0.3}s` }}>{n}</span>
                        ))}
                      </span>
                    ) : p.catalogId === 'in-crystal-ball' ? (
                      <span className={`toy${starry ? ' glow' : ''}`}><Icon icon="🔮" fluid /></span>
                    ) : p.catalogId === 'in-fish-tank' ? (
                      <span className="tank">
                        <span className="tank-water">
                          <span className="tank-fish">🐠</span>
                          <span className="tank-bubble" />
                        </span>
                        <span className="tank-base" />
                      </span>
                    ) : undefined}
                  </PlacedView>
                )
              })}
              {pots.map((p) => (
                <PlacedView key={p.id} id={p.id} catalogId={p.catalogId} x={p.x} y={p.y} className="floor-item" onTap={() => setPlantId(p.id)}>
                  <PlantArt plant={p} today={today} fluid />
                </PlacedView>
              ))}
              {decorating && <PlacementLayer scene="indoor" layer="ground" cols={BALANCE.indoorWidth} rows={BALANCE.indoorHeight} />}
            </div>
          </div>
          <Visitors scene="indoor" />
          {starry > 0 && (
            <div className="starry" aria-hidden>
              {Array.from({ length: 28 }, (_, i) => (
                <span key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${(i % 7) * 0.25}s` }}>{i % 4 ? '✦' : '⭐'}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      {!decorating && <button className="btn doll-entry" onClick={() => switchView(true)}>木作 3D</button>}
      </>
      )}
      <RoomTabs room={room} onPick={pickRoom} />
      {plantId && <PlantSheet plantId={plantId} onClose={() => setPlantId(null)} onWatered={() => {}} />}
      {vaseId && <VasePicker vaseId={vaseId} onClose={() => setVaseId(null)} />}
      {artId && <DrawingSheet frameId={artId} onClose={() => setArtId(null)} />}
      {celebrate > 0 && <Celebrate key={celebrate} />}
      {unlocking && (
        <ConfirmDialog
          title={`解锁${unlocking.name}？`}
          message={`花 ${unlocking.price} 金币，解锁后还剩 ${balance.coin - unlocking.price} 金币`}
          confirmText="解锁！"
          cancelText="再想想"
          onCancel={() => setUnlocking(null)}
          onConfirm={async () => {
            const r = unlocking
            const res = await act(() => buyItem(child.id, roomItemId(r.id)))
            setUnlocking(null)
            if (res.ok) {
              play('fanfare')
              setCelebrate((n) => n + 1)
              useDecorate.getState().reset()
              setRoom(r.id)
              toast(roomInfo(r.id).hello)
            } else toast('没解锁成功，再试一次吧')
          }}
        />
      )}
    </>
  )
}
