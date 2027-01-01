import * as T from 'three'
import { BALANCE } from '../../../data/balance'
import { Carving, leaf, lime } from './carving'

/**
 * The country round the garden: a meadow running out from the lawn, a ring of woods, and far
 * hills. The world shader keeps the garden flat and curves everything past FLAT_MARGIN away
 * below a horizon, so the garden sits in a landscape instead of floating in the sky.
 */
const W = BALANCE.gridWidth
/** How far past the garden's edge the land stays flat before it starts to curve away. */
export const FLAT_MARGIN = 1.4
export const FLAT_MIN = new T.Vector2(-FLAT_MARGIN, -FLAT_MARGIN)
/** H, here and below: how many rows deep the garden is. */
export const flatMax = (H: number) => new T.Vector2(W + FLAT_MARGIN, H + FLAT_MARGIN)
/** Distance past the flat part (0 inside it), the same measure the shader bends by. */
export function beyond(x: number, z: number, H: number) {
  const max = flatMax(H)
  const dx = Math.max(FLAT_MIN.x - x, x - max.x, 0),
    dz = Math.max(FLAT_MIN.y - z, z - max.y, 0)
  return Math.hypot(dx, dz)
}
/** The woods are cut into slices round the garden, so the slice nearest the camera can duck out of the way. */
export const SLICES = 16
export const sliceDir = (i: number) => {
  const a = ((i + 0.5) / SLICES) * Math.PI * 2
  return { x: Math.cos(a), z: Math.sin(a) }
}
const sliceOf = (x: number, z: number, H: number) => {
  const a = Math.atan2(z - H / 2, x - W / 2)
  return Math.floor((((a / (Math.PI * 2)) % 1) + 1) % 1 * SLICES) % SLICES
}

// Background pieces are seen small and far away, so they use rounder, lighter shapes than the garden's toys.
const soft = new T.SphereGeometry(1, 9, 7).toNonIndexed()
const spire = new T.ConeGeometry(1, 1, 8).toNonIndexed()
const stick = new T.CylinderGeometry(1, 1, 1, 6).toNonIndexed()

type Thing = { kind: 'tree' | 'pine' | 'blossom' | 'bush' | 'hill' | 'tuft' | 'flowers'; x: number; z: number; s: number; v: number }

const GREENS = [
  ['#86ab57', '#97b964', '#7a9f4f'],
  ['#9cbc58', '#aac768', '#8cae4d'],
  ['#78a050', '#88ae5c', '#6c9447'],
]
const PINES = ['#5a8d63', '#4f8460', '#66986c']
const PINKS = ['#f1a9b8', '#f7c3ca', '#e99ab0']
const HILLS = ['#9cbd78', '#90b574', '#a6c482', '#8aae70']
const FLOWERS = ['#fff1cc', '#f3c6bf', '#f6dd7a', '#cdb7ef', '#ffffff']

function scatter(H: number): Thing[] {
  let state = 4417
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const out: Thing[] = []
  const spaced = (x: number, z: number, gap: number, kinds: Thing['kind'][]) =>
    out.every((t) => !kinds.includes(t.kind) || Math.hypot(t.x - x, t.z - z) > gap * Math.max(1, t.s))
  const place = (kind: Thing['kind'], count: number, from: number, to: number, gap: number, kinds: Thing['kind'][], tries = 4000) => {
    for (let n = 0, i = 0; n < count && i < tries; i++) {
      const x = W / 2 + (rand() - 0.5) * (W + 2 * (to + FLAT_MARGIN) + 2),
        z = H / 2 + (rand() - 0.5) * (H + 2 * (to + FLAT_MARGIN) + 2)
      const e = beyond(x, z, H)
      const outsideGarden = x < -0.5 || x > W + 0.5 || z < -0.5 || z > H + 0.5
      if (!outsideGarden || e < from || e > to || !spaced(x, z, gap, kinds)) continue
      // Further off, things are drawn a little smaller, which reads as distance.
      const far = kind === 'hill' ? 1 : T.MathUtils.clamp(1.05 - e * 0.09, 0.55, 1)
      out.push({ kind, x, z, s: (0.7 + rand() * 0.5) * far, v: rand() })
      n++
    }
  }
  // Far hills first, then the wood in front of them, then the open meadow.
  place('hill', 44, 6, 12, 3, ['hill'])
  place('pine', 40, 2.4, 6, 1.0, ['pine', 'tree', 'blossom'])
  place('tree', 70, 1.9, 5.4, 1.05, ['pine', 'tree', 'blossom'])
  place('blossom', 12, 1.8, 4, 1.2, ['pine', 'tree', 'blossom'])
  place('bush', 26, 0.3, 2.2, 1.2, ['bush', 'tree', 'pine', 'blossom'])
  place('flowers', 60, -2, 2.4, 0.55, ['flowers', 'bush'])
  place('tuft', 120, -2, 2.6, 0.3, ['tuft'])
  return out
}
const scattered = new Map<number, Thing[]>()
/** Everything growing round a garden this deep; the same every time. */
const thingsRound = (H: number) => {
  if (!scattered.has(H)) scattered.set(H, scatter(H))
  return scattered.get(H)!
}

function carveThing(m: Carving, t: Thing, ox: number, oz: number) {
  const x = t.x - ox,
    z = t.z - oz,
    s = t.s,
    v = t.v
  m.anchor = [x, z]
  const ball = (c: string, p: [number, number, number], r: [number, number, number]) =>
    m.part(soft, c, [x + p[0] * s, p[1] * s, z + p[2] * s], [r[0] * s, r[1] * s, r[2] * s])
  if (t.kind === 'tree' || t.kind === 'blossom') {
    const g = t.kind === 'blossom' ? PINKS : GREENS[Math.floor(v * GREENS.length)]
    const tall = 1.1 + v * 0.7
    m.part(stick, '#9a6a45', [x, (tall * s) / 2, z], [0.09 * s, tall * s, 0.09 * s])
    ball(g[0], [0, tall + 0.35, 0], [0.78, 0.7, 0.78])
    ball(g[1], [0.38, tall + 0.12, 0.2], [0.5, 0.46, 0.5])
    ball(g[2], [-0.34, tall + 0.18, -0.16], [0.52, 0.48, 0.52])
    ball(g[1], [0.05, tall + 0.82, -0.05], [0.46, 0.4, 0.46])
  } else if (t.kind === 'pine') {
    const c = PINES[Math.floor(v * PINES.length)]
    m.part(stick, '#8a5f3e', [x, 0.25 * s, z], [0.08 * s, 0.5 * s, 0.08 * s])
    for (let i = 0; i < 3; i++)
      m.part(spire, i % 2 ? PINES[(Math.floor(v * 3) + 1) % 3] : c, [x, (0.75 + i * 0.55) * s, z], [(0.66 - i * 0.16) * s, (0.95 - i * 0.12) * s, (0.66 - i * 0.16) * s])
  } else if (t.kind === 'hill') {
    // A long soft mound with a few clumps of wood on its back.
    const c = HILLS[Math.floor(v * HILLS.length)]
    const wide = 3.2 + v * 2.6,
      tall = 2.6 + v * 1.6
    m.part(soft, c, [x, -0.3, z], [wide * s, tall * s, wide * 0.8 * s])
    for (let i = 0; i < 4; i++) {
      const a = v * 9 + i * 1.7
      const r = 0.35 + (i % 2) * 0.25
      m.part(soft, GREENS[i % 3][2], [x + Math.cos(a) * wide * r * s, (tall * (1 - r * r) ** 0.5 - 0.25) * s, z + Math.sin(a) * wide * 0.8 * r * s], [0.7 * s, 0.6 * s, 0.7 * s])
    }
  } else if (t.kind === 'bush') {
    const g = GREENS[Math.floor(v * GREENS.length)]
    ball(g[0], [0, 0.2, 0], [0.42, 0.32, 0.42])
    ball(g[1], [0.3, 0.14, 0.1], [0.28, 0.22, 0.28])
    ball(g[2], [-0.26, 0.15, -0.08], [0.3, 0.24, 0.3])
    if (v > 0.6) for (let i = 0; i < 4; i++) ball(PINKS[i % 3], [Math.cos(i * 1.7) * 0.32, 0.36, Math.sin(i * 1.7) * 0.32], [0.06, 0.05, 0.06])
  } else if (t.kind === 'tuft') {
    for (let j = 0; j < 3; j++) m.part(soft, j % 2 ? leaf : lime, [x + j * 0.05, 0.08, z], [0.04, 0.12, 0.03], [0, 0, (j - 1) * 0.47])
  } else {
    const c = FLOWERS[Math.floor(v * FLOWERS.length)]
    for (let i = 0; i < 4; i++) {
      const a = v * 7 + i * 1.6
      const fx = x + Math.cos(a) * 0.16,
        fz = z + Math.sin(a) * 0.16
      m.part(stick, leaf, [fx, 0.08, fz], [0.012, 0.16, 0.012])
      m.part(soft, c, [fx, 0.17, fz], [0.065, 0.04, 0.065])
      m.part(soft, '#eab654', [fx, 0.19, fz], [0.025, 0.02, 0.025])
    }
  }
}

const LOW: Thing['kind'][] = ['tuft', 'flowers', 'bush']
/** One slice of the woods and hills, carved relative to the garden's centre (the mesh is placed there). */
export function outskirts(slice: number, H: number) {
  return (m: Carving) => {
    for (const t of thingsRound(H)) if (!LOW.includes(t.kind) && sliceOf(t.x, t.z, H) === slice) carveThing(m, t, W / 2, H / 2)
    m.anchor = null
    // Every slice carries at least something so the merge never comes back empty.
    m.part(soft, leaf, [0, -1, 0], [0.01, 0.01, 0.01])
  }
}
/** Grass tufts, wild flowers and bushes in the meadow: too low to hide anything, so they always stay. */
export const wildflowers = (H: number) => (m: Carving) => {
  for (const t of thingsRound(H)) if (LOW.includes(t.kind)) carveThing(m, t, W / 2, H / 2)
  m.anchor = null
}

/** The meadow: one wide, finely divided sheet of grass, so it can curve smoothly toward the horizon. */
export function meadow(H: number) {
  const size = 90,
    steps = 180
  const geo = new T.PlaneGeometry(size, size, steps, steps)
  geo.rotateX(-Math.PI / 2)
  geo.translate(W / 2, -0.012, H / 2)
  const pos = geo.getAttribute('position')
  const colors = new Float32Array(pos.count * 3)
  const a = new T.Color('#9fb86b'),
    b = new T.Color('#8eac5e'),
    c = new T.Color('#b9c47c'),
    tmp = new T.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    // Broad soft patches of darker and sunnier grass.
    const patch = 0.5 + 0.25 * Math.sin(x * 0.31 + Math.cos(z * 0.23) * 2) + 0.25 * Math.sin(z * 0.37 - x * 0.12)
    tmp.copy(a).lerp(b, patch)
    if (Math.sin(x * 0.17 + z * 0.29) > 0.7) tmp.lerp(c, 0.35)
    tmp.toArray(colors, i * 3)
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  geo.setAttribute('sway', new T.BufferAttribute(new Float32Array(pos.count), 1))
  // The grass itself bends point by point, which is what makes the horizon.
  const feet = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) feet.set([pos.getX(i), pos.getZ(i)], i * 2)
  geo.setAttribute('anchor', new T.BufferAttribute(feet, 2))
  return geo
}
