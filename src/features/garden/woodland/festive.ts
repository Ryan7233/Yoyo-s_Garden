import { Carving, dark, honey, oak } from './carving'
import { face } from './models'

const red = '#d8484a',
  green = '#4f9162',
  gold = '#f2c04c',
  cream = '#fff4e2'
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
function gift(m: Carving, wrap: string, ribbon: string, [x, z]: [number, number], y: number, s: number, turn = 0) {
  m.box(wrap, [x, y + s / 2, z], [s, s, s], [0, turn, 0])
  m.box(ribbon, [x, y + s / 2, z], [s * 0.2, s * 1.03, s * 1.03], [0, turn, 0])
  m.box(ribbon, [x, y + s / 2, z], [s * 1.03, s * 1.03, s * 0.2], [0, turn, 0])
  for (const e of [-1, 1]) m.ball(ribbon, [x + Math.cos(turn) * e * s * 0.17, y + s * 1.1, z - Math.sin(turn) * e * s * 0.17], [s * 0.19, s * 0.12, s * 0.1], [0, turn, e * 0.4])
}

/** Holiday things for the garden. Says whether it knew the id. */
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
