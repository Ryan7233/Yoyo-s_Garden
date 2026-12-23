import { Carving, dark, honey, oak, type Point } from './carving'
import { face } from './models'

const red = '#d8484a',
  green = '#4f9162',
  gold = '#f2c04c',
  cream = '#fff4e2',
  white = '#f7fbff'
const BULBS = ['#ff6b5e', '#ffd34d', '#6fc3f0', '#ff9ec0', '#a5e07a']

/** Tiers of the Christmas tree: height of the skirt, its radius, and how tall the cone is. */
const TIERS = [
  [0.72, 0.86, 0.86],
  [1.2, 0.68, 0.76],
  [1.64, 0.49, 0.66],
] as const

/** The bulbs wound round the tree. By day they are painted beads; `lit` makes them a touch bigger, to shine over those. */
export function xmasLights(m: Carving, lit = false) {
  const r = lit ? 0.078 : 0.06
  TIERS.forEach(([y, wide], t) => {
    const n = 10 - t * 2
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * 0.5
      m.ball(BULBS[(i + t) % BULBS.length], [Math.cos(a) * wide * 0.93, y - 0.33 + (i % 2) * 0.05, Math.sin(a) * wide * 0.93], [r, r, r])
    }
  })
  star(m, lit ? '#fff0a0' : gold, lit ? 1.08 : 1)
}
function star(m: Carving, color: string, k: number) {
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 5
    m.cone(color, [Math.cos(a) * 0.12 * k, 2.12 + Math.sin(a) * 0.12 * k, 0], [0.075 * k, 0.2 * k, 0.05 * k], [0, 0, a - Math.PI / 2])
  }
  m.ball(color, [0, 2.12, 0], [0.1 * k, 0.1 * k, 0.055 * k])
}
/** 福 in little gold strokes, on the front (z = 1) or back (z = -1) of its red diamond. */
function fu(m: Carving, y: number, z: 1 | -1) {
  const stroke = (x: number, dy: number, w: number, h: number, turn = 0) => m.box(gold, [x * z, y + dy, z * 0.058], [w, h, 0.02], [0, 0, turn * z])
  const t = 0.026
  // Left side: a dot, a bar with its hook, the upright and a dot.
  stroke(-0.13, 0.16, 0.055, t, -0.7)
  stroke(-0.13, 0.095, 0.13, t)
  stroke(-0.15, 0.03, 0.12, t, 0.8)
  stroke(-0.125, -0.07, t, 0.24)
  stroke(-0.08, 0.005, 0.06, t, -0.7)
  // Right side: a bar, a small box, and a field below.
  stroke(0.08, 0.15, 0.2, t)
  for (const dy of [0.105, 0.03]) stroke(0.08, dy, 0.14, t)
  for (const x of [0.02, 0.14]) stroke(x, 0.068, t, 0.09)
  for (const dy of [-0.025, -0.1, -0.175]) stroke(0.08, dy, 0.2, t)
  for (const x of [-0.015, 0.08, 0.175]) stroke(x, -0.1, t, 0.17)
}
function gift(m: Carving, wrap: string, ribbon: string, [x, z]: [number, number], y: number, s: number, turn = 0) {
  m.box(wrap, [x, y + s / 2, z], [s, s, s], [0, turn, 0])
  m.box(ribbon, [x, y + s / 2, z], [s * 0.2, s * 1.03, s * 1.03], [0, turn, 0])
  m.box(ribbon, [x, y + s / 2, z], [s * 1.03, s * 1.03, s * 0.2], [0, turn, 0])
  for (const e of [-1, 1]) m.ball(ribbon, [x + Math.cos(turn) * e * s * 0.17, y + s * 1.1, z - Math.sin(turn) * e * s * 0.17], [s * 0.19, s * 0.12, s * 0.1], [0, turn, e * 0.4])
}

/** The candle inside the ice lantern, and the cut edges that catch its light. */
export function iceGlow(m: Carving) {
  m.ball('#fff0b8', [0, 0.42, 0], [0.2, 0.24, 0.2])
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    m.beam('#d8f6ff', [Math.cos(a) * 0.27, 0.12, Math.sin(a) * 0.27], [Math.cos(a) * 0.33, 0.72, Math.sin(a) * 0.33], 0.026)
  }
}
export function lanternGlow(m: Carving) {
  m.ball('#ff7a4d', [0.27, 0.93, 0], [0.245, 0.215, 0.245])
}

/** Holiday and winter things for the garden. Says whether it knew the id. */
export function festive(m: Carving, id: string): boolean {
  switch (id) {
    case 'out-xmas-tree': {
      m.box(red, [0, 0.13, 0], [0.5, 0.26, 0.5])
      m.box(gold, [0, 0.24, 0], [0.54, 0.06, 0.54])
      m.beam(oak, [0, 0.2, 0], [0, 0.6, 0], 0.1)
      TIERS.forEach(([y, wide, tall], t) => m.cone(['#417d54', green, '#5fa370'][t], [0, y, 0], [wide, tall, wide]))
      xmasLights(m)
      gift(m, '#7fbde0', cream, [0.55, 0.62], 0, 0.27, 0.3)
      gift(m, '#e98fa6', gold, [-0.52, 0.66], 0, 0.22, -0.3)
      return true
    }
    case 'out-plum-pot': {
      m.beam('#7fb6d2', [0, 0, 0], [0, 0.34, 0], 0.23)
      m.box('#a4cfe4', [0, 0.35, 0], [0.5, 0.09, 0.5])
      m.box('#7a5540', [0, 0.39, 0], [0.4, 0.03, 0.4])
      face(m, [0, 0.21, 0.225], 0.13)
      const twigs: [Point, Point, number][] = [
        [[0, 0.38, 0], [-0.08, 0.66, 0.02], 0.05],
        [[-0.08, 0.66, 0.02], [-0.3, 0.9, -0.03], 0.035],
        [[-0.3, 0.9, -0.03], [-0.34, 1.15, 0.02], 0.025],
        [[-0.08, 0.66, 0.02], [0.12, 0.92, 0.05], 0.038],
        [[0.12, 0.92, 0.05], [0.36, 1.04, 0], 0.026],
        [[0.12, 0.92, 0.05], [0.06, 1.24, -0.04], 0.026],
        [[-0.04, 0.55, 0], [0.24, 0.68, 0.1], 0.026],
      ]
      twigs.forEach(([a, b, r], i) => {
        m.beam('#7d5641', a, b, r)
        for (let j = 0; j < 3; j++) {
          const p = 0.45 + j * 0.27,
            side = (i + j) % 2 ? 0.05 : -0.05
          if (i === 0) continue
          const at: Point = [a[0] + (b[0] - a[0]) * p + side, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p + 0.045]
          m.ball((i + j) % 3 ? '#f2779a' : '#ffb3c8', at, [0.072, 0.066, 0.05])
          m.ball('#ffd66b', [at[0], at[1], at[2] + 0.045], [0.02, 0.02, 0.014])
        }
      })
      return true
    }
    case 'out-snowman':
      m.ball(white, [0, 0.27, 0], [0.33, 0.29, 0.32])
      m.ball(white, [0, 0.72, 0], [0.24, 0.23, 0.23])
      m.ring(red, [0, 0.53, 0], [0.19, 0.19, 0.42], [Math.PI / 2, 0, 0])
      m.box(red, [0.13, 0.42, 0.24], [0.09, 0.22, 0.06], [-0.25, 0, 0.1])
      for (const y of [0.24, 0.36]) m.ball(dark, [0, y, 0.31], [0.03, 0.03, 0.02])
      for (const s of [-1, 1]) {
        m.ball('#3e2b25', [s * 0.085, 0.77, 0.21], [0.028, 0.034, 0.02])
        m.ball('#f79bb0', [s * 0.15, 0.69, 0.185], [0.036, 0.022, 0.015])
        m.beam(oak, [s * 0.27, 0.36, 0], [s * 0.5, 0.56, 0.05], 0.022)
        m.beam(oak, [s * 0.42, 0.49, 0.03], [s * 0.52, 0.46, 0.06], 0.016)
      }
      m.cone('#f0913d', [0, 0.72, 0.31], [0.038, 0.2, 0.038], [Math.PI / 2, 0, 0])
      m.ball('#4d5a78', [0, 0.9, 0], [0.25, 0.03, 0.25])
      m.box('#4d5a78', [0, 1.02, 0], [0.29, 0.24, 0.29])
      m.box(red, [0, 0.94, 0], [0.305, 0.06, 0.305])
      return true
    case 'out-sled':
      for (const s of [-1, 1]) {
        m.beam(red, [-0.72, 0.06, s * 0.24], [0.55, 0.06, s * 0.24], 0.035)
        m.beam(red, [0.55, 0.06, s * 0.24], [0.76, 0.2, s * 0.24], 0.035)
        m.beam(red, [0.76, 0.2, s * 0.24], [0.72, 0.38, s * 0.24], 0.035)
        for (const x of [-0.5, 0.35]) m.beam(oak, [x, 0.06, s * 0.24], [x, 0.28, s * 0.2], 0.03)
      }
      for (let i = 0; i < 4; i++) m.box(i % 2 ? '#dba56a' : honey, [-0.08, 0.3, -0.225 + i * 0.15], [1.36, 0.06, 0.135])
      m.beam(oak, [0.72, 0.38, -0.26], [0.72, 0.38, 0.26], 0.032)
      m.beam(cream, [0.72, 0.38, 0], [0.95, 0.1, 0.12], 0.016)
      m.box('#7fbde0', [-0.32, 0.36, 0], [0.55, 0.07, 0.46])
      m.box(cream, [-0.32, 0.4, 0], [0.12, 0.02, 0.47])
      return true
    case 'out-ice-lantern':
      m.ball(white, [0, 0.05, 0], [0.4, 0.07, 0.4])
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        m.box(i % 2 ? '#b5e2f5' : '#cdeefa', [Math.cos(a) * 0.28, 0.42, Math.sin(a) * 0.28], [0.07, 0.64, 0.26], [0, -a, 0])
      }
      m.ball('#ffd98a', [0, 0.42, 0], [0.18, 0.22, 0.18])
      m.box('#e4f7fd', [0, 0.76, 0], [0.66, 0.08, 0.66])
      m.cone('#b5e2f5', [0, 0.96, 0], [0.34, 0.34, 0.34], [0, Math.PI / 12, 0])
      m.ball(white, [0, 1.15, 0], [0.07, 0.07, 0.07])
      return true
    case 'out-igloo': {
      // Courses of snow blocks, each ring smaller than the one below.
      for (let row = 0; row < 5; row++) {
        const up = ((row + 0.5) / 5.4) * (Math.PI / 2),
          r = Math.cos(up) * 0.84,
          n = 14 - row * 2
        for (let i = 0; i < n; i++) {
          const a = ((i + (row % 2) / 2) / n) * Math.PI * 2
          if (row < 2 && Math.abs(Math.atan2(Math.cos(a), Math.sin(a))) < 0.36) continue
          m.box(['#eef7fc', '#dcedf6', '#e6f3fa'][(i + row) % 3], [Math.cos(a) * r, 0.02 + Math.sin(up) * 0.92, Math.sin(a) * r], [0.17, 0.225, (2 * Math.PI * r) / n - 0.015], [0, -a, up * 0.75])
        }
      }
      m.ball('#e6f3fa', [0, 0.05, 0], [0.76, 0.84, 0.76])
      m.ball('#5d7596', [0, 0.2, 0.82], [0.24, 0.3, 0.2])
      m.box('#cfe5f1', [0, 0.02, 0.86], [0.44, 0.05, 0.3])
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI
        m.box(i % 2 ? '#dcedf6' : '#f4fafd', [Math.cos(a) * 0.32, 0.12 + Math.sin(a) * 0.38, 0.9], [0.16, 0.17, 0.24], [0, 0, a])
      }
      return true
    }
    case 'out-fu':
      m.beam(oak, [0, 0, 0], [0, 0.5, 0], 0.045)
      m.box(gold, [0, 0.78, 0], [0.66, 0.66, 0.07], [0, 0, Math.PI / 4])
      for (const z of [-1, 1] as const) {
        m.box(red, [0, 0.78, z * 0.022], [0.57, 0.57, 0.06], [0, 0, Math.PI / 4])
        fu(m, 0.78, z)
      }
      return true
    case 'out-couplets':
      for (const s of [-1, 1]) {
        m.beam(oak, [s * 0.68, 0, 0], [s * 0.68, 1.42, 0], 0.05)
        m.box(gold, [s * 0.68, 0.72, 0.05], [0.32, 1.0, 0.05])
        m.box(red, [s * 0.68, 0.72, 0.065], [0.26, 0.94, 0.05])
        // Three gold flower-knots where the characters would be.
        for (let i = 0; i < 3; i++) {
          const y = 1.02 - i * 0.3
          for (let j = 0; j < 5; j++) {
            const a = Math.PI / 2 + (j * Math.PI * 2) / 5
            m.ball(gold, [s * 0.68 + Math.cos(a) * 0.052, y + Math.sin(a) * 0.052, 0.094], [0.038, 0.038, 0.014])
          }
          m.ball(red, [s * 0.68, y, 0.104], [0.024, 0.024, 0.012])
        }
      }
      m.beam(oak, [-0.86, 1.42, 0], [0.86, 1.42, 0], 0.055)
      m.box(gold, [0, 1.36, 0.06], [0.92, 0.28, 0.05])
      m.box(red, [0, 1.36, 0.075], [0.86, 0.22, 0.05])
      for (let i = 0; i < 4; i++) m.box(gold, [-0.3 + i * 0.2, 1.36, 0.103], [0.1, 0.1, 0.012], [0, 0, (i % 2) * 0.78])
      return true
    case 'out-red-lantern':
      m.beam(oak, [-0.22, 0, 0], [-0.22, 1.42, 0], 0.05)
      m.beam(oak, [-0.28, 1.36, 0], [0.32, 1.36, 0], 0.036)
      m.beam(gold, [0.27, 1.34, 0], [0.27, 1.14, 0], 0.014)
      m.ball(red, [0.27, 0.93, 0], [0.24, 0.21, 0.24])
      for (let i = 0; i < 4; i++) m.ring('#b93236', [0.27, 0.93, 0], [0.225, 0.195, 0.06], [0, (i * Math.PI) / 4, 0])
      for (const y of [0.735, 1.125]) m.box(gold, [0.27, y, 0], [0.22, 0.055, 0.22])
      for (let i = 0; i < 5; i++) m.beam(gold, [0.21 + i * 0.03, 0.71, 0], [0.2 + i * 0.035, 0.5, 0], 0.012)
      return true
    case 'out-fireworks':
      m.box(red, [0, 0.2, 0], [0.58, 0.4, 0.58])
      m.box(gold, [0, 0.4, 0], [0.62, 0.06, 0.62])
      m.box(gold, [0, 0.05, 0], [0.6, 0.05, 0.6])
      for (let x = -1; x <= 1; x++)
        for (let z = -1; z <= 1; z++) {
          m.beam(['#7fbde0', '#ff9ec0', '#a5e07a'][(x + z + 2) % 3], [x * 0.17, 0.4, z * 0.17], [x * 0.17, 0.52, z * 0.17], 0.065)
          m.ball(dark, [x * 0.17, 0.523, z * 0.17], [0.045, 0.008, 0.045])
        }
      face(m, [0, 0.23, 0.3], 0.17)
      return true
    case 'out-lion-dance': {
      const coat = '#f3b23c'
      // The body: a fringed yellow cloth over two pairs of legs.
      for (const x of [-0.55, -0.12, 0.3])
        for (const z of [-0.13, 0.13]) {
          m.beam(red, [x, 0.08, z], [x, 0.4, z], 0.065)
          m.ball(gold, [x + 0.03, 0.06, z], [0.1, 0.06, 0.08])
        }
      m.ball(coat, [-0.22, 0.52, 0], [0.62, 0.25, 0.27])
      for (let i = 0; i < 4; i++) {
        const x = -0.66 + i * 0.27,
          r = Math.sqrt(1 - ((x + 0.22) / 0.62) ** 2)
        m.ring(i % 2 ? cream : red, [x, 0.52, 0], [0.27 * r, 0.25 * r, 0.28], [0, Math.PI / 2, 0])
      }
      m.beam(cream, [-0.78, 0.6, 0], [-0.93, 0.86, 0], 0.05)
      m.ball(red, [-0.94, 0.9, 0], [0.09, 0.09, 0.09])
      // The big head looks out toward the child, with a woolly mane, round eyes and a wide mouth.
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        m.ball(i % 2 ? cream : coat, [0.5 + Math.cos(a) * 0.33, 0.72 + Math.sin(a) * 0.31, 0.12], [0.11, 0.11, 0.09])
      }
      m.ball(red, [0.5, 0.72, 0.17], [0.32, 0.3, 0.25])
      m.ball(gold, [0.5, 1.03, 0.2], [0.075, 0.075, 0.07])
      for (const s of [-1, 1]) {
        m.ball(cream, [0.5 + s * 0.135, 0.8, 0.375], [0.09, 0.095, 0.05])
        m.ball('#3e2b25', [0.5 + s * 0.13, 0.795, 0.42], [0.045, 0.05, 0.02])
        m.ball(white, [0.5 + s * 0.12, 0.815, 0.437], [0.015, 0.016, 0.008])
        m.ball(coat, [0.5 + s * 0.29, 1.0, 0.13], [0.09, 0.1, 0.05])
        m.box(gold, [0.5 + s * 0.14, 0.92, 0.37], [0.16, 0.035, 0.03], [0, 0, s * 0.25])
      }
      m.ball(gold, [0.5, 0.71, 0.425], [0.06, 0.045, 0.04])
      m.ball(cream, [0.5, 0.58, 0.36], [0.21, 0.085, 0.1])
      m.ball('#8a3b3b', [0.5, 0.59, 0.435], [0.13, 0.035, 0.035])
      for (let i = 0; i < 5; i++) m.ball(cream, [0.4 + i * 0.05, 0.47, 0.35], [0.028, 0.075, 0.025])
      return true
    }
    case 'out-xmas-gifts':
      gift(m, red, gold, [-0.13, -0.06], 0, 0.42, 0.15)
      gift(m, green, cream, [0.24, 0.12], 0, 0.29, -0.35)
      gift(m, '#7fbde0', red, [-0.16, -0.08], 0.46, 0.25, 0.6)
      return true
    case 'out-candy-cane': {
      // Short lengths, red and white in turn, up the stick and round the hook.
      const path: [number, number][] = Array.from({ length: 7 }, (_, i) => [-0.12, i * 0.13])
      for (let i = 1; i <= 7; i++) path.push([0.04 - Math.cos((i * Math.PI) / 7) * 0.16, 0.78 + Math.sin((i * Math.PI) / 7) * 0.17])
      path.push([0.2, 0.68])
      path.slice(1).forEach(([x, y], i) => {
        m.beam(i % 2 ? cream : red, [path[i][0], path[i][1], 0], [x, y, 0], 0.068)
        m.ball(i % 2 ? cream : red, [x, y, 0], [0.068, 0.068, 0.068])
      })
      for (const s of [-1, 1]) m.ball(green, [-0.12 + s * 0.11, 0.37, 0.07], [0.11, 0.07, 0.045], [0, 0, s * 0.4])
      m.ball(gold, [-0.12, 0.36, 0.09], [0.05, 0.05, 0.045])
      return true
    }
    case 'out-gingerbread': {
      const dough = '#c98448'
      for (const s of [-1, 1]) {
        m.beam(dough, [s * 0.08, 0.32, 0], [s * 0.15, 0.09, 0], 0.095)
        m.ball(dough, [s * 0.16, 0.09, 0.02], [0.115, 0.09, 0.1])
        m.beam(dough, [s * 0.12, 0.46, 0], [s * 0.3, 0.55, 0], 0.075)
        m.ball(dough, [s * 0.31, 0.555, 0], [0.09, 0.09, 0.08])
        m.box(cream, [s * 0.27, 0.54, 0.075], [0.03, 0.13, 0.03], [0, 0, s * 0.45])
        m.box(cream, [s * 0.135, 0.17, 0.09], [0.15, 0.03, 0.03])
      }
      m.ball(dough, [0, 0.4, 0], [0.19, 0.19, 0.11])
      m.ball(dough, [0, 0.76, 0], [0.24, 0.23, 0.13])
      m.ball(red, [0, 0.46, 0.105], [0.032, 0.032, 0.022])
      m.ball(green, [0, 0.36, 0.108], [0.032, 0.032, 0.022])
      face(m, [0, 0.77, 0.125], 0.21)
      return true
    }
    case 'out-reindeer': {
      const coat = '#b57d4f'
      for (const x of [-0.12, 0.12])
        for (const z of [-0.17, 0.15]) {
          m.beam(coat, [x, 0.08, z], [x, 0.36, z], 0.05)
          m.ball(dark, [x, 0.045, z], [0.056, 0.045, 0.062])
        }
      m.ball(coat, [0, 0.46, -0.02], [0.2, 0.18, 0.29])
      m.ball(cream, [0, 0.5, -0.31], [0.06, 0.075, 0.06])
      m.beam(coat, [0, 0.52, 0.17], [0, 0.76, 0.25], 0.09)
      m.ring(red, [0, 0.62, 0.2], [0.105, 0.105, 0.2], [Math.PI / 2 + 0.3, 0, 0])
      m.ball(gold, [0, 0.55, 0.31], [0.042, 0.046, 0.042])
      m.ball(coat, [0, 0.85, 0.27], [0.16, 0.15, 0.17])
      m.ball('#dcae84', [0, 0.8, 0.41], [0.095, 0.08, 0.08])
      m.ball('#e5484d', [0, 0.835, 0.485], [0.048, 0.045, 0.04])
      for (const s of [-1, 1]) {
        m.ball(dark, [s * 0.09, 0.895, 0.405], [0.026, 0.032, 0.02])
        m.ball(cream, [s * 0.084, 0.907, 0.422], [0.009, 0.01, 0.007])
        m.ball(coat, [s * 0.19, 0.9, 0.22], [0.08, 0.04, 0.045], [0, 0, s * 0.35])
        m.beam(honey, [s * 0.07, 0.97, 0.24], [s * 0.17, 1.2, 0.2], 0.025)
        m.beam(honey, [s * 0.17, 1.2, 0.2], [s * 0.13, 1.35, 0.2], 0.022)
        m.beam(honey, [s * 0.13, 1.1, 0.215], [s * 0.27, 1.21, 0.22], 0.021)
      }
      return true
    }
  }
  return false
}
