import * as T from 'three'
import { Carving, honey, leaf, lime, oak, tint } from '../../garden/woodland/carving'
import { carvedMaterial } from '../../garden/woodland/surface'
import type { Phase } from '../../garden/woodland/world'
import { berry, berryLight, cream, creamDark, standBase, white } from './models'
import { DOOR, ROOM_D, ROOM_W, WALL_H, WALL_Y, WINDOW } from './layout'
import { cardTexture, styleTexture } from './textures'

/** 房间里的一样东西：家具、盆栽、小猫、灯光…… */
export type Piece = {
  key: string
  /** 同样的 model 共用一个形状 */
  model: string
  carve?: (m: Carving) => void
  /** 立牌：还没做木作模型的东西，印上它的图案 */
  card?: string
  /** 我的画框里的画：图片和在墙上的大小 */
  picture?: { src: string; w: number; h: number }
  /** 立牌贴在后墙上（挂件），不是站在地上 */
  flat?: boolean
  x: number
  y: number
  z: number
  mirror?: boolean
  hit?: boolean
  /** 自己发光（窗玻璃、灯泡），不受屋里光影响 */
  glow?: boolean
  /** 只在晚上出现 */
  night?: boolean
  /** 晚上在这里亮一盏暖光灯，height 是灯离它脚下多高 */
  light?: { color: string; height: number }
  /** 一起一伏地呼吸（睡觉的小猫） */
  breathe?: boolean
  /** 在鱼缸里左右游：游多远、多快 */
  swim?: { range: number; speed: number }
  /** 占几格（宽、深）：装扮时用来判断它挡没挡住后面那格 */
  w?: number
  d?: number
  size?: number
}
export type Poke = 'wiggle' | 'hop' | 'spin'
/** 点了会动的家具放的小特效：烤箱出蛋糕、浴缸冒泡泡、望远镜看到星星、水晶球满屋星光 */
export type Fx = 'cake' | 'bubbles' | 'sky' | 'stars'
const POKE_MS: Record<Poke, number> = { wiggle: 900, hop: 700, spin: 3200 }

/** 一天里屋里的光：天光、地面反光、从窗户照进来的太阳（晚上是月亮），窗外天空的颜色 */
const LIGHT: Record<Phase, { sky: string; ground: string; hemi: number; sun: string; power: number; dir: [number, number, number]; outside: string }> = {
  // 早上太阳从后面斜照进来，光斑落在窗前；下午高高的，光斑短；傍晚低低的橙色，光斑拉得很长
  morning: { sky: '#fff3e2', ground: '#d9c2a6', hemi: 0.9, sun: '#ffe6bd', power: 3.2, dir: [-1, 1.05, -0.5], outside: '#bfe6ff' },
  afternoon: { sky: '#fff4e4', ground: '#dcc8ae', hemi: 1.05, sun: '#fff4dc', power: 2.8, dir: [-1, 1.4, 0.1], outside: '#cfeaff' },
  evening: { sky: '#ffdcc8', ground: '#c9a79e', hemi: 0.85, sun: '#ffa868', power: 3.0, dir: [-1, 0.52, 0.55], outside: '#ffb59f' },
  night: { sky: '#8f9ce0', ground: '#4f527e', hemi: 0.55, sun: '#c4cfff', power: 0.6, dir: [-1, 1.1, 0.25], outside: '#3b3170' },
}

const hash = (key: string) => [...key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) / 9973

/** 一块墙面：大小 w × h（格），uv 按格子算，这样花样在每块墙上一样密，窗洞四周也接得上 */
function wallPlane(w: number, h: number, u0: number, v0: number, size: number) {
  const geo = new T.PlaneGeometry(w, h)
  const uv = geo.getAttribute('uv')
  const scale = size || 1
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    uv.setXY(i, size ? (u0 + u * w) / scale : u, size ? (v0 + v * h) / scale : v0 / WALL_H + (v * h) / WALL_H)
  }
  return geo
}

/** svgOf：自绘图标（'svg:…'）的 SVG 源码，立牌用 */
export function createRoom(canvas: HTMLCanvasElement, svgOf: (icon: string) => string | undefined = () => undefined) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100)
  const hemi = new T.HemisphereLight('#fff3e2', '#e6d1b8', 1.6)
  scene.add(hemi)
  // 太阳只从左墙的窗户照进来：墙和（看不见的）天花板挡住别处，地上就有一块窗格形状的光斑
  const sun = new T.DirectionalLight('#ffe6bd', 3.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40 })
  sun.shadow.normalBias = 0.02
  sun.shadow.bias = -0.0005
  sun.shadow.radius = 3
  sun.target.position.set(ROOM_W / 2, 0, ROOM_D / 2)
  scene.add(sun, sun.target)
  // 补光：从前上方打过来，家具有明暗、有体积（不投影子，影子只留给窗户的太阳）
  const fill = new T.DirectionalLight('#fff1e2', 1.3)
  fill.position.set(ROOM_W / 2 + 4, 7, ROOM_D + 8)
  fill.target.position.set(ROOM_W / 2, 0.5, ROOM_D / 2)
  scene.add(fill, fill.target)

  const { material: mat, noise, wind, land } = carvedMaterial()
  // 室内是平的：不让地面往远处弯下去，也不加远处的雾气
  land.flatMin.value.set(-100, -100)
  land.flatMax.value.set(100, 100)
  land.bend.value = 0
  land.hazeMost.value = 0
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true })
  const cache = new Map<string, T.BufferGeometry>()
  const carve = (model: string, fn: (m: Carving) => void) => {
    let geo = cache.get(model)
    if (!geo) {
      const m = new Carving()
      fn(m)
      geo = m.finish()
      geo.setAttribute('sway', new T.BufferAttribute(new Float32Array(geo.getAttribute('position').count), 1))
      cache.set(model, geo)
    }
    return geo
  }
  const solid = (model: string, fn: (m: Carving) => void, shadow = true) => {
    const mesh = new T.Mesh(carve(model, fn), mat)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }

  // ---------- 房子本身 ----------
  const wallMat = new T.MeshStandardMaterial({ roughness: 0.95 })
  const floorMat = new T.MeshStandardMaterial({ roughness: 0.8 })
  let wallSize = 1,
    floorSize = 1
  const walls: T.Mesh[] = []
  const wallPieces: { w: number; h: number; u0: number; v0: number; place: (m: T.Mesh) => void }[] = []
  // 后墙
  wallPieces.push({ w: ROOM_W, h: WALL_H, u0: 0, v0: 0, place: (m) => m.position.set(ROOM_W / 2, WALL_H / 2, 0) })
  // 左墙：窗洞四周四块。墙面朝屋里（+x），u 沿着 z 从后往前
  const left = (z0: number, z1: number, y0: number, y1: number) =>
    wallPieces.push({
      w: z1 - z0,
      h: y1 - y0,
      u0: z0,
      v0: y0,
      place: (m) => {
        m.rotation.y = Math.PI / 2
        m.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2)
      },
    })
  left(0, ROOM_D, 0, WINDOW.y0)
  left(0, ROOM_D, WINDOW.y1, WALL_H)
  left(0, WINDOW.z0, WINDOW.y0, WINDOW.y1)
  left(WINDOW.z1, ROOM_D, WINDOW.y0, WINDOW.y1)
  // 右墙：整面（门是贴在上面的）
  wallPieces.push({
    w: ROOM_D,
    h: WALL_H,
    u0: 0,
    v0: 0,
    place: (m) => {
      m.rotation.y = -Math.PI / 2
      m.position.set(ROOM_W, WALL_H / 2, ROOM_D / 2)
    },
  })
  const floor = new T.Mesh(new T.PlaneGeometry(ROOM_W, ROOM_D), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(ROOM_W / 2, 0, ROOM_D / 2)
  floor.receiveShadow = true
  scene.add(floor)
  const buildWalls = () => {
    for (const m of walls) {
      scene.remove(m)
      m.geometry.dispose()
    }
    walls.length = 0
    for (const p of wallPieces) {
      const m = new T.Mesh(wallPlane(p.w, p.h, p.u0, p.v0, wallSize), wallMat)
      p.place(m)
      m.receiveShadow = true
      scene.add(m)
      walls.push(m)
    }
  }

  // 墙的厚度（从外面看是木头边），挡太阳的就是它们
  solid('shell', (m) => {
    const t = 0.22,
      edge = '#d9a877',
      // 外壳往外让开一点：和墙纸面重在一个平面上会互相抢着显示，出现一道道花纹
      o = 0.015
    m.box(edge, [ROOM_W / 2, WALL_H / 2, -t / 2 - o], [ROOM_W + 2 * t, WALL_H, t])
    // 左墙（留出窗洞）
    m.box(edge, [-t / 2 - o, WINDOW.y0 / 2, ROOM_D / 2], [t, WINDOW.y0, ROOM_D])
    m.box(edge, [-t / 2 - o, (WINDOW.y1 + WALL_H) / 2, ROOM_D / 2], [t, WALL_H - WINDOW.y1, ROOM_D])
    m.box(edge, [-t / 2 - o, (WINDOW.y0 + WINDOW.y1) / 2, WINDOW.z0 / 2], [t, WINDOW.y1 - WINDOW.y0, WINDOW.z0])
    m.box(edge, [-t / 2 - o, (WINDOW.y0 + WINDOW.y1) / 2, (WINDOW.z1 + ROOM_D) / 2], [t, WINDOW.y1 - WINDOW.y0, ROOM_D - WINDOW.z1])
    m.box(edge, [ROOM_W + t / 2 + o, WALL_H / 2, ROOM_D / 2], [t, WALL_H, ROOM_D])
    // 地板下面厚厚的一层，前面看得到木头边
    m.box('#c98f5f', [ROOM_W / 2, -0.16 - o, ROOM_D / 2], [ROOM_W + 2 * t, 0.32, ROOM_D + 0.12])
    m.box(tint('#c98f5f', -0.12), [ROOM_W / 2, -0.03, ROOM_D + 0.07], [ROOM_W + 2 * t, 0.06, 0.04])
    for (const x of [-t / 2, ROOM_W + t / 2]) m.box(honey, [x, WALL_H / 2, ROOM_D - 0.06], [t + 0.08, WALL_H + 0.1, 0.14])
  })
  // 前面一圈娃娃屋的框：上面一根横梁，下面挂一排粉色的小花边（装扮时从上往下看会挡住前排，先收起来）
  const frontBeam = solid('front-beam', (m) => {
    m.box(honey, [ROOM_W / 2, WALL_H + 0.1, ROOM_D - 0.1], [ROOM_W + 0.54, 0.24, 0.26])
    for (let i = 0; i <= 20; i++) m.ball(i % 2 ? berryLight : berry, [-0.1 + (i * (ROOM_W + 0.2)) / 20, WALL_H - 0.02, ROOM_D + 0.02], [0.12, 0.09, 0.04])
  })
  // 天花板：看不见，只用来挡住从屋顶照进来的太阳（窗户的光斑才清楚）
  const lid = new T.Mesh(new T.BoxGeometry(ROOM_W + 2, 0.2, ROOM_D + 2), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))
  lid.position.set(ROOM_W / 2, WALL_H + 0.1, ROOM_D / 2)
  lid.castShadow = true
  scene.add(lid)
  // 前面剖开的那面墙也看不见，但照样挡太阳：阳光只能从窗户进来
  const front = new T.Mesh(new T.BoxGeometry(ROOM_W + 2, WALL_H + 0.4, 0.2), lid.material)
  front.position.set(ROOM_W / 2, WALL_H / 2, ROOM_D + 0.6)
  front.castShadow = true
  scene.add(front)

  // 护墙板、踢脚线、顶角线
  solid('trim', (m) => {
    const panel = 0.86
    const run = (along: 'x' | 'z', at: number, from: number, to: number, inward: number) => {
      const mid = (from + to) / 2,
        len = to - from
      const p = (y: number, d: number): [number, number, number] => (along === 'x' ? [mid, y, at + inward * d] : [at + inward * d, y, mid])
      const s = (h: number, d: number): [number, number, number] => (along === 'x' ? [len, h, d] : [d, h, len])
      m.box(cream, p(panel / 2, 0.025), s(panel, 0.05))
      m.box(white, p(panel, 0.05), s(0.06, 0.08))
      m.box(creamDark, p(0.06, 0.05), s(0.12, 0.08))
      m.box(cream, p(WALL_H - 0.06, 0.06), s(0.12, 0.1))
      // 护墙板上一格一格的小框
      const n = Math.max(1, Math.round(len / 0.9))
      for (let i = 0; i < n; i++) {
        const c = from + ((i + 0.5) * len) / n
        const q: [number, number, number] = along === 'x' ? [c, panel * 0.52, at + inward * 0.06] : [at + inward * 0.06, panel * 0.52, c]
        const r: [number, number, number] = along === 'x' ? [len / n - 0.18, panel * 0.62, 0.02] : [0.02, panel * 0.62, len / n - 0.18]
        m.box(white, q, r)
      }
    }
    run('x', 0, 0, ROOM_W, 1)
    run('z', 0, 0, ROOM_D, 1)
    run('z', ROOM_W, 0, ROOM_D, -1)
  }, false)

  // 左墙的窗：奶白窗框，十字窗棂（地上的光斑就有格子），窗台，两边粉色窗帘
  const { z0, z1, y0, y1 } = WINDOW
  solid('window', (m) => {
    const zc = (z0 + z1) / 2,
      yc = (y0 + y1) / 2
    for (const z of [z0, z1]) m.box(cream, [0, yc, z], [0.3, y1 - y0 + 0.12, 0.1])
    for (const y of [y0, y1]) m.box(cream, [0, y, zc], [0.3, 0.1, z1 - z0 + 0.12])
    m.box(cream, [-0.05, yc, zc], [0.06, y1 - y0, 0.06])
    m.box(cream, [-0.05, yc, zc], [0.06, 0.06, z1 - z0])
    m.box(creamDark, [0.12, y0 - 0.04, zc], [0.3, 0.07, z1 - z0 + 0.4])
    m.beam(honey, [0.2, y1 + 0.28, z0 - 0.55], [0.2, y1 + 0.28, z1 + 0.55], 0.03)
    for (const z of [z0 - 0.55, z1 + 0.55]) m.ball(honey, [0.2, y1 + 0.28, z], [0.05, 0.05, 0.05])
  })
  // 窗帘单独一块：会轻轻飘
  const curtains = solid('curtains', (m) => {
    for (const s of [-1, 1]) {
      const z = s < 0 ? z0 - 0.3 : z1 + 0.3
      m.box(berryLight, [0.22, (y0 + y1) / 2 + 0.05, z], [0.07, y1 - y0 + 0.55, 0.52])
      for (let i = 0; i < 3; i++) m.box(berry, [0.26, (y0 + y1) / 2 + 0.05, z - 0.17 + i * 0.17], [0.02, y1 - y0 + 0.5, 0.05])
      for (let i = 0; i < 4; i++) m.box(berry, [0.26, y0 + 0.1 + i * 0.45, z], [0.02, 0.05, 0.5])
      m.ball(white, [0.27, y0 + 0.55, z - s * 0.05], [0.06, 0.06, 0.08])
    }
  })
  // 窗外：天空（会跟着时间变色）、草地或者雪地、小树和花。
  // 从前面看过去，窗外的视线是往左后方去的，所以窗外的东西摆在窗户后面一点；
  // 天空板子不高过墙顶，免得从墙头上露出来
  const skyMat = new T.MeshBasicMaterial({ color: '#bfe6ff' })
  const skyBox = new T.Mesh(new T.PlaneGeometry(11, 3.6), skyMat)
  skyBox.rotation.y = Math.PI / 2
  skyBox.position.set(-1.4, 0.2, -4.5)
  scene.add(skyBox)
  let outside: T.Mesh | null = null
  const yard = (winter: boolean, glow: string) => {
    if (outside) scene.remove(outside)
    outside = solid('yard' + winter + glow, (m) => {
      const grass = winter ? '#f4f6fb' : '#a9c97b'
      m.box(grass, [-0.8, 0.2, -4.5], [1.2, 0.5, 11])
      for (const [x, z, s] of [[-1.05, -1.9, 0.6], [-1.15, -0.2, 0.5], [-1.1, -3.6, 0.65], [-1.0, -5.4, 0.55]] as const) {
        m.beam(oak, [x, 0.4, z], [x, 0.4 + s * 1.1, z], 0.06)
        m.ball(winter ? '#e9eef7' : leaf, [x, 0.5 + s * 1.35, z], [0.12, 0.55 * s, 0.5 * s])
        m.ball(winter ? '#ffffff' : lime, [x + 0.05, 0.6 + s * 1.55, z + 0.1], [0.1, 0.3 * s, 0.3 * s])
      }
      for (let i = 0; i < 9; i++)
        m.ball(winter ? '#ffffff' : ['#f3a2b6', '#ffd66b', '#ffffff'][i % 3], [-0.45 - (i % 2) * 0.3, 0.5, -4 + i * 0.55], [0.07, 0.07, 0.07])
      // 太阳或者月亮
      m.ball(glow, [-1.3, 1.55, -3.4], [0.04, 0.24, 0.24])
      if (winter) m.box('#ffffff', [0.12, y0 + 0.01, (z0 + z1) / 2], [0.34, 0.05, z1 - z0 + 0.36])
    }, false)
  }

  // 右墙的门：点一下回花园
  const door = solid('door', (m) => {
    const zc = (DOOR.z0 + DOOR.z1) / 2,
      w = DOOR.z1 - DOOR.z0
    m.box(cream, [ROOM_W - 0.04, DOOR.y1 / 2 + 0.05, zc], [0.08, DOOR.y1 + 0.1, w + 0.18])
    m.box('#c98f5f', [ROOM_W - 0.08, DOOR.y1 / 2, zc], [0.06, DOOR.y1, w])
    for (const y of [0.55, 1.45]) m.box(tint('#c98f5f', -0.1), [ROOM_W - 0.12, y, zc], [0.02, 0.62, w - 0.3])
    m.ball('#ffd66b', [ROOM_W - 0.14, 1.1, DOOR.z0 + 0.18], [0.05, 0.05, 0.05])
    // 门上一个心形小窗
    m.ball('#fbd3dc', [ROOM_W - 0.12, 2.0, zc - 0.07], [0.02, 0.1, 0.1])
    m.ball('#fbd3dc', [ROOM_W - 0.12, 2.0, zc + 0.07], [0.02, 0.1, 0.1])
    m.cone('#fbd3dc', [ROOM_W - 0.12, 1.88, zc], [0.02, 0.14, 0.15], [Math.PI, 0, 0])
  })
  door.userData = { key: 'door', hit: true }

  // 吊灯：天花板上垂下来，晚上亮
  const pendant = { x: ROOM_W / 2, z: ROOM_D / 2 - 0.3 }
  const pendantLamp = solid('pendant', (m) => {
    m.beam('#8a6a55', [pendant.x, WALL_H, pendant.z], [pendant.x, 2.95, pendant.z], 0.012)
    m.cone(berry, [pendant.x, 2.82, pendant.z], [0.34, 0.28, 0.34])
    m.ball(berryLight, [pendant.x, 2.69, pendant.z], [0.34, 0.03, 0.34])
  })
  const bulb = new T.Mesh(carve('bulb', (m) => m.ball('#fff3c4', [pendant.x, 2.66, pendant.z], [0.1, 0.08, 0.1])), glowMat)
  scene.add(bulb)
  const ceilingLight = new T.PointLight('#ffd49a', 0, 11, 1.3)
  ceilingLight.position.set(pendant.x, 2.5, pendant.z)
  scene.add(ceilingLight)

  // ---------- 房间里的东西 ----------
  const objects = new Map<string, T.Object3D>()
  const lamps = new Map<string, T.PointLight>()
  const cards = new Map<string, T.CanvasTexture>()
  const anims = new Map<string, { kind: Poke; from: number }>()
  let night = false
  const cardGeo = new T.PlaneGeometry(0.78, 0.78)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let dirty = true

  const pictures = new Map<string, T.Texture>()
  function make(p: Piece): T.Object3D {
    if (p.picture) {
      const group = new T.Group()
      const frame = new T.Mesh(carve(p.model, p.carve!), mat)
      frame.castShadow = true
      group.add(frame)
      let map = pictures.get(p.model)
      if (!map) {
        map = new T.TextureLoader().load(p.picture.src, () => (dirty = true))
        map.colorSpace = T.SRGBColorSpace
        pictures.set(p.model, map)
      }
      const art = new T.Mesh(new T.PlaneGeometry(p.picture.w, p.picture.h), new T.MeshStandardMaterial({ map, roughness: 0.9 }))
      art.position.z = 0.04
      group.add(art)
      return group
    }
    if (p.card) {
      const group = new T.Group()
      let map = cards.get(p.card)
      if (!map) {
        map = cardTexture(p.card, svgOf(p.card), () => (dirty = true))
        cards.set(p.card, map)
      }
      const face = new T.Mesh(cardGeo, new T.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.4, roughness: 0.7 }))
      face.castShadow = true
      if (p.flat) face.position.set(0, 0, 0.03)
      else {
        face.position.set(0, 0.47, 0)
        const base = new T.Mesh(carve('stand', standBase), mat)
        base.castShadow = true
        group.add(base)
      }
      group.add(face)
      return group
    }
    const mesh = new T.Mesh(carve(p.model, p.carve!), p.glow ? glowMat : mat)
    mesh.castShadow = !p.glow
    mesh.receiveShadow = !p.glow
    return mesh
  }

  function update(pieces: Piece[]) {
    const keys = new Set(pieces.map((p) => p.key))
    for (const [key, obj] of objects)
      if (!keys.has(key) || obj.userData.model !== pieces.find((p) => p.key === key)?.model) {
        scene.remove(obj)
        objects.delete(key)
      }
    for (const p of pieces) {
      let obj = objects.get(p.key)
      if (!obj) {
        obj = make(p)
        scene.add(obj)
        objects.set(p.key, obj)
      }
      obj.userData = { ...p, hit: p.hit !== false }
    }
    for (const p of pieces) {
      if (!p.light) continue
      let lamp = lamps.get(p.key)
      if (!lamp) {
        lamp = new T.PointLight(p.light.color, 0, 4.5, 1.5)
        scene.add(lamp)
        lamps.set(p.key, lamp)
      }
      // 台灯搬了家，灯光跟着走
      lamp.position.set(p.x, p.y + p.light.height, p.z + 0.1)
    }
    for (const [key, lamp] of lamps)
      if (!pieces.some((p) => p.key === key && p.light)) {
        scene.remove(lamp)
        lamps.delete(key)
      }
    for (const lamp of lamps.values()) lamp.intensity = night ? 3.2 : 0
    dirty = true
  }

  // ---------- 镜头：平时正面略微俯视；装扮时升高往下看，前排的家具就挡不住后排 ----------
  // 平时 15°；装扮地上的东西时差不多从头顶往下看（66°），书架挡不住后面的花瓶；挂墙上的东西时 30°，墙看得清
  const LOOK = 0.27,
    DECORATE = 1.15,
    WALL_VIEW = 0.52
  let elev = LOOK,
    destElev = LOOK
  const target = new T.Vector3()
  // 房子外框的八个角：镜头要把它们都放进画面
  const corners = [-0.5, ROOM_W + 0.5].flatMap((x) => [-0.36, WALL_H + 0.3].flatMap((y) => [-0.3, ROOM_D + 0.2].map((z) => new T.Vector3(x, y, z))))
  const tops = corners.filter((c) => c.y > 0)
  const probe = new T.Vector3()
  const layout = () => {
    camera.aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1)
    const t = T.MathUtils.clamp((elev - LOOK) / (DECORATE - LOOK), 0, 1)
    target.set(ROOM_W / 2, T.MathUtils.lerp(WALL_H / 2 - 0.15, 0.9, t), T.MathUtils.lerp(ROOM_D / 2, ROOM_D / 2 + 0.2, t))
    const dir = new T.Vector3(0, Math.sin(elev), Math.cos(elev))
    // 越往下看，墙顶越不要紧：装扮时地板尽量大，但墙上那一排挂件要留在画面里（还能点、能拖）
    // （前面两个高角在装扮时被横梁收起来的地方，可以出画）
    for (const c of tops) c.y = T.MathUtils.lerp(WALL_H + 0.3, c.z < 0 ? WALL_Y + 0.45 : 0.4, t)
    let dist = 16
    // 量一量所有角落落在画面哪里：按比例挪远挪近，再上下挪一挪，让房子正好放进可用的那块（顶上让开房间名标签）
    const top = T.MathUtils.lerp(0.8, 0.86, t),
      bottom = -0.95
    const up = new T.Vector3()
    for (let k = 0; k < 6; k++) {
      camera.position.copy(target).addScaledVector(dir, dist)
      camera.lookAt(target)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity
      for (const c of corners) {
        probe.copy(c).project(camera)
        minX = Math.min(minX, probe.x)
        maxX = Math.max(maxX, probe.x)
        minY = Math.min(minY, probe.y)
        maxY = Math.max(maxY, probe.y)
      }
      const scale = T.MathUtils.clamp(Math.max((maxX - minX) / 1.9, (maxY - minY) / (top - bottom)), 0.6, 1.6)
      const shift = ((minY + maxY) / 2 - (top + bottom) / 2) * dist * Math.tan(T.MathUtils.degToRad(camera.fov / 2))
      up.set(0, 1, 0).applyQuaternion(camera.quaternion)
      target.addScaledVector(up, shift)
      dist *= scale
    }
    camera.position.copy(target).addScaledVector(dir, dist)
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  // ---------- 装扮时挡住目标格子的家具变半透明，也点不中 ----------
  const fadeMat = mat.clone()
  fadeMat.onBeforeCompile = mat.onBeforeCompile
  fadeMat.transparent = true
  fadeMat.opacity = 0.3
  fadeMat.depthWrite = false
  let focus: { x: number; z: number } | null = null
  const blocks = (u: Piece) => {
    if (!focus || u.hit === false) return false
    const w = u.w ?? 1,
      d = u.d ?? 1
    // 站在目标格前面（离她更近），而且左右挡得到
    return u.z - d / 2 >= focus.z + 0.99 && Math.abs(u.x - (focus.x + 0.5)) < w / 2 + 0.45
  }
  const shade = (o: T.Object3D) => {
    const faded = blocks(o.userData as Piece)
    if (o.userData.faded === faded) return
    o.userData.faded = faded
    o.traverse((m) => {
      if (!(m instanceof T.Mesh)) return
      if (m.material === mat || m.material === fadeMat) m.material = faded ? fadeMat : mat
      else if (m.material instanceof T.MeshStandardMaterial) {
        m.material.transparent = true
        m.material.opacity = faded ? 0.3 : 1
      }
      m.castShadow = !faded && m.material !== glowMat
    })
    dirty = true
  }
  const resize = () => {
    renderer.setSize(canvas.clientWidth || 1, canvas.clientHeight || 1, false)
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const pose = (o: T.Object3D, at: number) => {
    const u = o.userData as Piece
    const time = at / 1000 + hash(u.key) * 30
    let y = u.y,
      ry = 0,
      rz = 0,
      tall = 1,
      wide = 1
    if (u.breathe && !reduced) tall *= 1 + 0.035 * Math.sin(time * 1.6)
    let x = u.x,
      mirror = !!u.mirror
    if (u.swim && !reduced) {
      // 小鱼左右来回游，游到头掉个头
      const phase = time * u.swim.speed
      x += Math.sin(phase) * u.swim.range
      mirror = Math.cos(phase) > 0
      y += Math.sin(phase * 2.3) * 0.03
    }
    const a = anims.get(u.key)
    if (a) {
      const t = (at - a.from) / 1000,
        p = Math.min(1, (t * 1000) / POKE_MS[a.kind])
      if (a.kind === 'wiggle') {
        rz += 0.14 * Math.sin(t * 19) * Math.exp(-t * 4.2)
        tall *= 1 + 0.1 * Math.sin(t * 15 + 1.6) * Math.exp(-t * 6)
        wide *= 1 - 0.05 * Math.sin(t * 15 + 1.6) * Math.exp(-t * 6)
      } else if (a.kind === 'hop') {
        y += 0.35 * Math.sin(Math.PI * p)
        tall *= 1 + 0.12 * Math.sin(Math.PI * p)
      } else {
        // 旋转木马：慢慢转起来、转几圈、慢慢停下
        ry += Math.PI * 4 * (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2)
      }
      if (p >= 1) anims.delete(u.key)
    }
    const s = u.size ?? 1
    o.visible = !u.night || night
    o.position.set(x, y, u.z)
    o.rotation.set(0, ry, rz)
    o.scale.set(s * wide * (mirror ? -1 : 1), s * tall, s * wide)
    shade(o)
  }

  /** 一闪而过的小东西：音符、泡泡、小蛋糕、星星。move 按 0→1 的进度摆好它，到 1 就收走 */
  const sparks: { mesh: T.Mesh; from: number; life: number; move: (p: number, m: T.Mesh) => void }[] = []
  const spark = (geo: T.BufferGeometry, from: number, life: number, move: (p: number, m: T.Mesh) => void) => {
    const mesh = new T.Mesh(geo, glowMat)
    mesh.visible = false
    scene.add(mesh)
    sparks.push({ mesh, from, life, move })
  }
  const pop = (p: number) => (p < 0.15 ? p / 0.15 : 1 - Math.max(0, p - 0.75) / 0.25)
  const noteGeo = carve('note', (m) => {
    m.ball('#e85a8f', [0, 0, 0], [0.07, 0.055, 0.04], [0, 0, 0.4])
    m.beam('#e85a8f', [0.055, 0, 0], [0.055, 0.2, 0], 0.014)
    m.box('#e85a8f', [0.1, 0.18, 0], [0.09, 0.03, 0.02], [0, 0, -0.5])
  })
  const bubbleGeo = carve('bubble', (m) => {
    m.ball('#d8f1fb', [0, 0, 0], [0.08, 0.08, 0.08])
    m.ball('#ffffff', [-0.03, 0.03, 0.06], [0.022, 0.022, 0.02])
  })
  const cakeGeo = carve('cupcake', (m) => {
    m.cone('#e8a05d', [0, 0, 0], [0.14, 0.14, 0.14], [Math.PI, 0, 0])
    m.ball('#fbd3dc', [0, 0.1, 0], [0.15, 0.1, 0.15])
    m.ball('#f3a2b6', [0, 0.17, 0], [0.1, 0.07, 0.1])
    m.ball('#e04f5f', [0, 0.25, 0], [0.04, 0.04, 0.04])
  })
  const starGeo = carve('star', (m) => {
    for (let i = 0; i < 5; i++) m.cone('#ffe27a', [Math.sin((i * Math.PI * 2) / 5) * 0.06, Math.cos((i * Math.PI * 2) / 5) * 0.06, 0], [0.04, 0.1, 0.02], [0, 0, (-i * Math.PI * 2) / 5])
    m.ball('#fff3b0', [0, 0, 0], [0.06, 0.06, 0.03])
  })
  const SKY_SIGHTS = [
    carve('moon', (m) => {
      m.ball('#fff3b0', [0, 0, 0], [0.22, 0.22, 0.06])
      m.ball('#f0dc8a', [0.07, 0.05, 0.05], [0.05, 0.05, 0.02])
    }),
    carve('planet', (m) => {
      m.ball('#f2b36b', [0, 0, 0], [0.18, 0.18, 0.18])
      m.ring('#b79ced', [0, 0, 0], [0.32, 0.32, 0.32], [1.2, 0, 0.3])
    }),
    starGeo,
  ]
  let gazes = 0
  let frame = 0,
    last = 0
  const draw = (at: number) => {
    frame = requestAnimationFrame(draw)
    if (document.hidden || at - last < 15) return
    last = at
    wind.value = reduced ? 0 : at / 1000
    elev += (destElev - elev) * (reduced ? 1 : 0.12)
    // 从上往下看时，挡视线的横梁、吊灯和窗外的布景先收起来
    const high = elev > 0.62
    frontBeam.visible = pendantLamp.visible = skyBox.visible = !high
    bulb.visible = night && !high
    if (outside) outside.visible = !high
    // 窗帘被风吹得轻轻飘
    if (!reduced) curtains.rotation.z = 0.012 * Math.sin(at / 1300)
    for (const o of objects.values()) pose(o, at)
    for (let k = sparks.length - 1; k >= 0; k--) {
      const f = sparks[k],
        p = (at - f.from) / f.life
      if (p >= 1) {
        scene.remove(f.mesh)
        sparks.splice(k, 1)
        continue
      }
      f.mesh.visible = p > 0
      if (p > 0) f.move(p, f.mesh)
    }
    if (dirty || !reduced) {
      layout()
      renderer.render(scene, camera)
      dirty = false
    }
  }
  frame = requestAnimationFrame(draw)

  const ray = new T.Raycaster()
  const aim = (x: number, y: number) => {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height), camera)
  }
  const floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const backPlane = new T.Plane(new T.Vector3(0, 0, 1), 0)

  return {
    update,
    /** 墙纸和地板换成哪一款 */
    setStyle(wall: string, floorId: string) {
      const w = styleTexture(wall),
        f = styleTexture(floorId)
      wallMat.map?.dispose()
      floorMat.map?.dispose()
      wallMat.map = w.map
      wallSize = w.size
      floorMat.map = f.map
      floorSize = f.size || 1
      f.map.repeat.set(ROOM_W / floorSize, ROOM_D / floorSize)
      wallMat.needsUpdate = floorMat.needsUpdate = true
      buildWalls()
      dirty = true
    },
    /** 现在几点：太阳从窗户照进来的方向和颜色、窗外的天，晚上开灯 */
    setHour(phase: Phase, winter: boolean) {
      const l = LIGHT[phase]
      night = phase === 'night'
      fill.color.set(night ? '#b8c2ff' : phase === 'evening' ? '#ffd9bf' : '#fff1e2')
      fill.intensity = night ? 0.35 : phase === 'evening' ? 1.0 : 1.3
      hemi.color.set(l.sky)
      hemi.groundColor.set(l.ground)
      hemi.intensity = l.hemi
      sun.color.set(l.sun)
      sun.intensity = l.power
      sun.position.copy(sun.target.position).add(new T.Vector3(...l.dir).normalize().multiplyScalar(16))
      skyMat.color.set(l.outside)
      ceilingLight.intensity = night ? 7 : 0
      bulb.visible = night
      for (const lamp of lamps.values()) lamp.intensity = night ? 3.2 : 0
      yard(winter, night ? '#fff6d0' : phase === 'evening' ? '#ff9a5a' : '#ffe27a')
      dirty = true
    },
    poke(key: string, kind: Poke = 'wiggle') {
      if (!reduced && objects.has(key)) anims.set(key, { kind, from: performance.now() })
    },
    /** 唱歌角、钢琴、收音机……点了飘出三个音符 */
    sing(key: string, height = 1) {
      const u = objects.get(key)?.userData as Piece | undefined
      if (!u || reduced) return
      const now = performance.now()
      for (let i = 0; i < 3; i++)
        spark(noteGeo, now + i * 300, 1800, (p, m) => {
          m.position.set(u.x + Math.sin(p * 6 + i) * 0.15 + (i - 1) * 0.25, u.y + height + p * 1.1, u.z + 0.2)
          m.scale.setScalar(pop(p))
        })
    },
    /** 会动的家具的小特效（2D 小屋里有的，3D 也要有） */
    fx(key: string, kind: Fx) {
      const u = objects.get(key)?.userData as Piece | undefined
      if (!u || reduced) return
      const now = performance.now()
      if (kind === 'cake')
        // 烤箱“叮”一声，蹦出一个小蛋糕
        spark(cakeGeo, now + 250, 2200, (p, m) => {
          m.position.set(u.x, u.y + 0.7 + 0.6 * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5), u.z + 0.35)
          m.rotation.y = p * 3
          m.scale.setScalar(1.3 * pop(p))
        })
      else if (kind === 'bubbles')
        for (let i = 0; i < 8; i++)
          spark(bubbleGeo, now + i * 180, 2200, (p, m) => {
            m.position.set(u.x - 0.45 + (i % 4) * 0.3 + Math.sin(p * 7 + i) * 0.08, u.y + 0.6 + p * 1.6, u.z + 0.1 + (i % 2) * 0.15)
            m.scale.setScalar((0.8 + (i % 3) * 0.35) * pop(p))
          })
      else if (kind === 'sky') {
        // 望远镜：每次看到的不一样，月亮、土星、星星
        const geo = SKY_SIGHTS[gazes++ % SKY_SIGHTS.length]
        spark(geo, now + 200, 2800, (p, m) => {
          m.position.set(u.x + 0.3, u.y + 1.5 + p * 0.3, u.z)
          m.rotation.z = Math.sin(p * 6) * 0.15
          m.scale.setScalar(1.4 * pop(p))
        })
      } else
        // 水晶球：满屋都是一闪一闪的星星
        for (let i = 0; i < 28; i++) {
          const sx = 0.4 + ((i * 37) % 100) / 100 * (ROOM_W - 0.8),
            sy = 0.5 + ((i * 53) % 90) / 90 * (WALL_H - 0.9),
            sz = 0.3 + ((i * 29) % 70) / 70 * (ROOM_D - 0.6)
          spark(starGeo, now + (i % 7) * 120, 4300, (p, m) => {
            m.position.set(sx, sy + Math.sin(p * 4 + i) * 0.08, sz)
            m.rotation.z = p * 2 + i
            m.scale.setScalar(pop(p) * (0.7 + 0.5 * Math.abs(Math.sin(p * 12 + i))))
          })
        }
      dirty = true
    },
    /** 装扮时：镜头升高往下看（拿着挂件时只升一点，墙要看得清）；装扮完回到正面 */
    setDecorating(mode: 'off' | 'ground' | 'wall') {
      destElev = mode === 'ground' ? DECORATE : mode === 'wall' ? WALL_VIEW : LOOK
    },
    /** 装扮时手指下面是哪一格：挡在它前面的家具变半透明 */
    setFocus(cell: { x: number; z: number } | null) {
      focus = cell
    },
    /** 手指下面是哪件东西（或者门） */
    pick(x: number, y: number): string | undefined {
      aim(x, y)
      const hits = ray.intersectObjects([...objects.values(), door], true)
      for (const h of hits) {
        let o: T.Object3D | null = h.object
        while (o && !o.userData.key) o = o.parent
        if (o?.userData.faded) continue
        if (o?.userData.hit) return o.userData.key as string
      }
      return undefined
    },
    /** 手指下面的格子：地上的东西找地板格，挂件找后墙上的位置 */
    cell(x: number, y: number, layer: 'ground' | 'wall') {
      aim(x, y)
      if (layer === 'ground') {
        const p = ray.ray.intersectPlane(floorPlane, new T.Vector3())
        if (!p || p.x < 0 || p.z < 0 || p.x >= ROOM_W || p.z >= ROOM_D) return null
        return { scene: 'indoor' as const, layer, x: Math.floor(p.x), y: Math.floor(p.z) }
      }
      const p = ray.ray.intersectPlane(backPlane, new T.Vector3())
      if (!p || p.x < 0 || p.x >= ROOM_W || Math.abs(p.y - WALL_Y) > 0.9) return null
      return { scene: 'indoor' as const, layer, x: Math.floor(p.x), y: 0 }
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      for (const g of cache.values()) g.dispose()
      for (const m of cards.values()) m.dispose()
      for (const m of pictures.values()) m.dispose()
      for (const m of walls) m.geometry.dispose()
      wallMat.map?.dispose()
      floorMat.map?.dispose()
      wallMat.dispose()
      floorMat.dispose()
      noise.dispose()
      mat.dispose()
      glowMat.dispose()
      fadeMat.dispose()
      cardGeo.dispose()
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
export type Room = ReturnType<typeof createRoom>
