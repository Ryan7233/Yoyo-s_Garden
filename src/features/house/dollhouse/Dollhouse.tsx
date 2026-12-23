import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { useStore } from '../../../app/store'
import { getCatalogItem } from '../../../data/catalog'
import { roomStyle } from '../../../data/rooms'
import { stageIcon } from '../../garden/PlantArt'
import { slotFor } from '../../../engine/placement'
import { canvasCells, useDecorate } from '../../decorate/useDecorate'
import { startPress } from '../../decorate/drag'
import { dropAt } from '../../decorate/actions'
import { useHere } from '../../garden/Visitors'
import { useFavorOf } from '../../garden/Favors'
import { skyPhase } from '../../garden/sky'
import { play } from '../../../ui/sfx'
import { toast } from '../../../ui/Toast'
import { buildSceneState, canPlace, footprintOf } from '../../../engine/placement'
import { catSpot, isWinter, roomToys, wallSlot, ROOM_D, ROOM_W, WALL_SLOTS, type RoomToy } from './layout'
import { MODELED, artFrame, cat, fish, furniture, windowGlass } from './models'
import { artSize } from '../photo'
import { createRoom, type Fx, type Piece, type Room } from './room'
import { SvgArt } from '../../../ui/SvgArt'
import './dollhouse.css'

const forcedHour = Number(new URLSearchParams(location.search).get('hour') ?? NaN)
const hourNow = () => (Number.isNaN(forcedHour) ? new Date().getHours() : forcedHour)
/** 会出声的家具：点了飘音符（数字是音符从多高飘起） */
/** 2D 小屋里点了会出特效的家具，3D 里也一样 */
const FX: Record<string, Fx> = { 'in-oven': 'cake', 'in-bathtub': 'bubbles', 'in-telescope': 'sky', 'in-crystal-ball': 'stars' }
const SINGS: Record<string, number> = { 'in-sing-corner': 1.2, 'in-piano': 1.4, 'in-radio': 0.5, 'in-guitar': 1.3, 'in-carousel': 1.3 }
const SKY_GLASS = { morning: '#bfe6ff', afternoon: '#d4eeff', evening: '#ffc2a8', night: '#4a3f86' } as const

interface Props {
  /** 点了家具 / 盆栽：交给 2D 小屋同样的处理（花瓶插花、唱歌角、盆栽卡片……） */
  onTap: (toy: RoomToy) => void
  /** 点门：回花园 */
  onDoor: () => void
  /** 换回平面 2D */
  onExit: () => void
}

/**
 * 木作娃娃屋：正面剖开的 3D 房间，镜头固定、略微俯视。家具和 2D 小屋用同一套格子和存档。
 * 太阳从左墙的窗户照进来，地上有窗格光斑，跟着真实时间变；晚上吊灯和台灯亮起。
 * 装扮的时候：按住家具拖到别的格子，背包里的东西拖进来放下（和 2D 一样）。
 */
export default function Dollhouse({ onTap, onDoor, onExit }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  // 立牌上的自绘图标：先在页面上（藏起来）画好，再把 SVG 拿去印到立牌上
  const icons = useRef<HTMLDivElement>(null)
  const world = useRef<Room | null>(null)
  const [failed, setFailed] = useState(false)
  const [hour, setHour] = useState(hourNow)
  const [minute, setMinute] = useState(() => new Date().getMinutes())
  const { child, placed, plants, decorating, room, drawings } = useStore()
  const favorOf = useFavorOf()
  const openFavor = useStore((s) => s.openFavor)
  const { holding, hover } = useDecorate()
  const cats = useHere('indoor').filter(({ v }) => v.id === 'cat')
  const phase = skyPhase(hour)

  const toys = roomToys(placed, plants, room)
  const byKey = new Map(toys.map((t) => [t.key, t]))
  const pieces: Piece[] = []
  const now = new Date()
  for (const t of toys) {
    const item = getCatalogItem(t.catalogId)
    if (t.catalogId === 'in-my-art') {
      // 她自己画的画：按画的横竖做画框，画贴在里面
      const d = drawings.find((x) => x.id === t.content)
      const { fw, fh } = artSize(d?.w ?? 3, d?.h ?? 4)
      pieces.push({ key: t.key, model: 'art' + (d?.id ?? '-empty'), carve: (m) => artFrame(m, fw, fh, !d), picture: d && { src: d.image, w: fw, h: fh }, x: t.x, y: t.y, z: t.z })
    } else if (t.kind === 'placed' && MODELED.has(t.catalogId)) {
      const extra = t.catalogId === 'in-clock' ? `${now.getHours()}:${minute}` : t.content ?? ''
      pieces.push({ key: t.key, model: t.catalogId + extra, carve: (m) => furniture(m, t.catalogId, { now, content: t.content }), x: t.x, y: t.y, z: t.z, mirror: t.mirror, w: t.w, d: t.d })
      if (t.catalogId === 'in-fish-tank')
        // 两条小金鱼在鱼缸里游来游去
        for (const [i, y, size] of [[0, 0.86, 1], [1, 0.72, 0.8]] as const)
          pieces.push({ key: `${t.key}-fish${i}`, model: 'fish', carve: fish, x: t.x, y: t.y + y, z: t.z + 0.25, size, swim: { range: 0.24, speed: 0.7 + i * 0.35 }, hit: false })
      if (t.catalogId === 'in-window')
        pieces.push({ key: t.key + '-glass', model: 'glass' + phase, carve: (m) => windowGlass(m, SKY_GLASS[phase]), x: t.x, y: t.y, z: t.z, glow: true, hit: false })
      if (t.catalogId === 'in-desk-lamp') {
        pieces.push({ key: t.key + '-bulb', model: 'lamp-bulb', carve: (m) => m.ball('#fff2b8', [0, 0.66, 0], [0.12, 0.08, 0.12]), x: t.x, y: t.y, z: t.z, glow: true, night: true, hit: false, light: { color: '#ffd59a', height: 0.75 } })
      }
    } else {
      const icon = t.kind === 'plant' ? stageIcon(t.catalogId, t.stage ?? 0) : item?.icon ?? '❓'
      pieces.push({ key: t.key, model: 'card' + icon + (t.wall ? 'wall' : ''), card: icon, flat: t.wall, x: t.x, y: t.y, z: t.z, mirror: t.mirror, w: t.w, d: t.d })
    }
  }
  if (cats.length && !decorating) {
    const at = catSpot(toys)
    pieces.push({ key: 'cat', model: 'cat', carve: cat, ...at, breathe: true })
  }
  // 装扮时手里拿着东西：能放的格子铺上浅绿色，手指下面那格深绿（放不下是红色）
  if (decorating && holding) {
    const item = getCatalogItem(holding.catalogId)
    const slot = item && slotFor(item)
    if (item && slot?.scene === 'indoor') {
      const state = buildSceneState('indoor', [], placed, plants, room)
      const ignore = holding.kind === 'move' ? holding.id : undefined
      const rows = slot.layer === 'wall' ? 1 : ROOM_D,
        cols = slot.layer === 'wall' ? WALL_SLOTS : ROOM_W
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const ok = canPlace(footprintOf(item, x, y), 'indoor', slot.layer, state, ignore)
          const over = hover?.layer === slot.layer && hover.x === x && hover.y === y
          if (!ok && !over) continue
          const color = over ? (ok ? '#74bc86' : '#e79684') : '#bfe3a8'
          if (slot.layer === 'wall') {
            const s = wallSlot(x)
            pieces.push({ key: `slot${x}`, model: 'wslot' + color, carve: (m) => m.box(color, [0, 0, 0], [0.9, 0.9, 0.02]), ...s, z: 0.02, hit: false, glow: true })
          } else pieces.push({ key: `slot${x}-${y}`, model: 'slot' + color, carve: (m) => m.box(color, [0, 0, 0], [0.92, 0.02, 0.92]), x: x + 0.5, y: 0.02, z: y + 0.5, hit: false, glow: true })
        }
    }
  }

  useEffect(() => {
    const el = canvas.current!
    try {
      world.current = createRoom(el, (icon) => icons.current?.querySelector(`[data-icon="${icon}"] svg`)?.outerHTML)
      if (import.meta.env.DEV) (window as unknown as { __room?: unknown }).__room = world.current
    } catch (error) {
      console.error('木作小屋打不开', error)
      setFailed(true)
      return
    }
    // 拖背包里的东西进来：放到手指下面那一格（地上的东西找地板，挂件找后墙）
    canvasCells.set(el, (x, y) => {
      const h = useDecorate.getState().holding
      const item = h && getCatalogItem(h.catalogId)
      const layer = (item && slotFor(item)?.layer) ?? 'ground'
      return world.current?.cell(x, y, layer) ?? null
    })
    const lost = (e: Event) => {
      e.preventDefault()
      setFailed(true)
    }
    el.addEventListener('webglcontextlost', lost)
    const tick = setInterval(() => {
      setHour(hourNow())
      setMinute(new Date().getMinutes())
    }, 30_000)
    return () => {
      clearInterval(tick)
      el.removeEventListener('webglcontextlost', lost)
      canvasCells.delete(el)
      world.current?.dispose()
      world.current = null
    }
  }, [])
  const style = child ? roomStyle(child, room) : { wall: 'wall-default', floor: 'floor-wood' }
  useEffect(() => {
    world.current?.setStyle(style.wall, style.floor)
  }, [style.wall, style.floor, failed])
  useEffect(() => {
    world.current?.setHour(phase, isWinter(new Date()))
  }, [phase, failed])
  useEffect(() => {
    world.current?.update(pieces)
  })
  // 装扮时镜头升高；拿着东西时，挡在目标格前面的家具变半透明
  const heldItem = holding ? getCatalogItem(holding.catalogId) : undefined
  const heldLayer = heldItem ? slotFor(heldItem)?.layer : undefined
  const view = !decorating ? 'off' : heldLayer === 'wall' ? 'wall' : 'ground'
  useEffect(() => {
    world.current?.setDecorating(view)
  }, [view, failed])
  const focusX = decorating && holding && hover?.layer === 'ground' ? hover.x : null,
    focusZ = focusX === null ? null : hover!.y
  useEffect(() => {
    world.current?.setFocus(focusX === null || focusZ === null ? null : { x: focusX, z: focusZ })
  }, [focusX, focusZ])

  const tapped = useRef<{ x: number; y: number } | null>(null)
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (!e.isPrimary) return
    tapped.current = { x: e.clientX, y: e.clientY }
    if (!decorating || holding) return
    const key = world.current?.pick(e.clientX, e.clientY)
    const toy = key ? byKey.get(key) : undefined
    if (!toy) return
    tapped.current = null
    // 装扮时按住家具拖到别的格子；点一下打开小菜单（转向、收起）
    startPress(e, { kind: 'move', id: toy.id, catalogId: toy.catalogId }, dropAt, () => {
      if (toy.kind === 'placed') useDecorate.getState().openMenu(toy.id)
    })
  }
  function click(e: MouseEvent<HTMLCanvasElement>) {
    const start = tapped.current
    tapped.current = null
    if (!start || Math.hypot(start.x - e.clientX, start.y - e.clientY) > 8) return
    const w = world.current
    if (!w) return
    if (decorating) {
      if (!holding) return
      const item = getCatalogItem(holding.catalogId)
      const cell = w.cell(e.clientX, e.clientY, (item && slotFor(item)?.layer) ?? 'ground')
      if (cell) void dropAt(cell, holding)
      return
    }
    const key = w.pick(e.clientX, e.clientY)
    if (!key) return
    if (key === 'door') {
      play('done')
      onDoor()
      return
    }
    if (key === 'cat') {
      w.poke('cat', 'hop')
      play('visitor')
      const c = cats[0]?.v
      const favor = favorOf('cat')
      if (favor) openFavor(favor)
      else if (c) toast(c.name + '：' + c.line)
      return
    }
    const toy = byKey.get(key)
    if (!toy) return
    w.poke(key, toy.catalogId === 'in-carousel' ? 'spin' : toy.kind === 'plant' || SINGS[toy.catalogId] ? 'hop' : 'wiggle')
    if (SINGS[toy.catalogId]) w.sing(key, SINGS[toy.catalogId])
    if (FX[toy.catalogId]) w.fx(key, FX[toy.catalogId])
    onTap(toy)
  }

  return (
    <div className={`dollhouse sky-${phase}`}>
      <canvas ref={canvas} aria-label="立体木作小屋" onPointerDown={down} onClick={click} />
      <div ref={icons} hidden aria-hidden>
        {[...new Set(pieces.filter((p) => p.card?.startsWith('svg:')).map((p) => p.card!))].map((icon) => (
          <span key={icon} data-icon={icon}><SvgArt id={icon.slice(4)} size={200} /></span>
        ))}
      </div>
      {failed ? (
        <div className="wood-error">
          <p>设备暂时无法显示立体小屋</p>
          <button className="btn" onClick={onExit}>打开平面 2D</button>
        </div>
      ) : (
        <div className="doll-tools">
          <button onClick={onExit}>平面 2D</button>
        </div>
      )}
    </div>
  )
}
