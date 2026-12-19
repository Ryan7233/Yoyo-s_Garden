import { Carving, dark, honey, oak, tint } from '../../garden/woodland/carving'
import { harvestTint } from '../../garden/woodland/models'

/**
 * 娃娃屋卧室的木作家具：奶油白木头、草莓粉布料、蜂蜜色原木，和室外花园同一套做法（圆角小方块、小球拼起来）。
 * 每件都以自己占的格子中心为原点，站在 y = 0 上，正面朝 +z（朝着她）。墙上的挂件贴在后墙上，也朝 +z。
 */
const cream = '#fbf0df',
  creamDark = '#ead8bf',
  berry = '#f3a2b6',
  berryLight = '#fbd3dc',
  white = '#fffaf2',
  ink = '#5b4366'

function legs(m: Carving, w: number, d: number, h: number, c = oak, r = 0.035) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.beam(c, [(sx * w) / 2, 0, (sz * d) / 2], [(sx * w) / 2, h, (sz * d) / 2], r)
}

/** 床（2 × 1）：奶白床架，床头在左；草莓粉格子被子，蓬松白枕头 */
function bed(m: Carving) {
  legs(m, 1.78, 0.78, 0.2, honey, 0.05)
  m.box(cream, [0, 0.26, 0], [1.9, 0.16, 0.92])
  // 床头板：高的一块，上面圆圆的，两颗粉色小圆钮
  m.box(cream, [-0.93, 0.62, 0], [0.12, 0.9, 0.94])
  m.ball(cream, [-0.93, 1.06, 0], [0.07, 0.16, 0.47])
  for (const z of [-0.4, 0.4]) m.ball(berry, [-0.93, 1.1, z], [0.07, 0.07, 0.07])
  m.box(cream, [0.93, 0.46, 0], [0.1, 0.52, 0.94])
  m.ball(cream, [0.93, 0.73, 0], [0.06, 0.08, 0.47])
  m.box(white, [0, 0.4, 0], [1.76, 0.14, 0.86])
  // 被子：粉色一大块，横竖浅粉条纹是格子
  m.box(berry, [0.22, 0.5, 0.01], [1.36, 0.11, 0.9])
  for (let i = 0; i < 5; i++) m.box(berryLight, [-0.3 + i * 0.26, 0.557, 0.01], [0.07, 0.01, 0.9])
  for (let i = 0; i < 3; i++) m.box(berryLight, [0.22, 0.557, -0.3 + i * 0.3], [1.36, 0.01, 0.07])
  m.box(white, [-0.42, 0.53, 0.01], [0.14, 0.1, 0.91])
  m.ball(white, [-0.68, 0.56, 0], [0.2, 0.1, 0.33])
  m.ball('#f7e8ee', [-0.66, 0.6, 0], [0.12, 0.06, 0.22])
}

/** 椅子：蜂蜜色木头，粉色坐垫，靠背在后 */
function chair(m: Carving) {
  legs(m, 0.42, 0.42, 0.46, honey)
  m.box(honey, [0, 0.47, 0], [0.52, 0.06, 0.5])
  m.box(berry, [0, 0.52, 0.02], [0.44, 0.06, 0.42])
  for (const x of [-0.22, 0.22]) m.beam(honey, [x, 0.46, -0.22], [x, 1.05, -0.22], 0.035)
  m.box(honey, [0, 0.98, -0.22], [0.56, 0.16, 0.06])
  m.box(honey, [0, 0.75, -0.22], [0.44, 0.05, 0.04])
}

/** 书桌（2 × 1）：原木桌面，右边一摞抽屉，桌上一个笔筒 */
function desk(m: Carving) {
  m.box(honey, [0, 0.74, 0], [1.86, 0.07, 0.84])
  legs(m, 1.7, 0.7, 0.72, oak, 0.04)
  m.box(cream, [0.58, 0.45, 0], [0.62, 0.5, 0.74])
  for (const y of [0.33, 0.57]) {
    m.box(creamDark, [0.58, y, 0.375], [0.54, 0.2, 0.02])
    m.ball(berry, [0.58, y, 0.39], [0.035, 0.035, 0.03])
  }
  m.box(oak, [0, 0.66, -0.36], [1.7, 0.1, 0.04])
  // 笔筒和几支彩色铅笔
  m.beam('#8fc9d6', [-0.68, 0.77, -0.15], [-0.68, 0.93, -0.15], 0.07)
  ;['#f08a8a', '#ffd66b', '#7ed7b5'].forEach((c, i) => m.beam(c, [-0.7 + i * 0.02, 0.85, -0.15], [-0.74 + i * 0.04, 1.02, -0.17 + i * 0.02], 0.012))
}

/** 花瓶：浅蓝玻璃；插了花就冒出几朵那种颜色的花 */
function vase(m: Carving, flower?: string) {
  m.ball('#a9d9e8', [0, 0.2, 0], [0.19, 0.21, 0.19])
  m.beam('#a9d9e8', [0, 0.3, 0], [0, 0.46, 0], 0.08)
  m.ring('#8cc6d8', [0, 0.46, 0], [0.09, 0.09, 0.09], [Math.PI / 2, 0, 0])
  m.ball(white, [-0.08, 0.27, 0.13], [0.04, 0.07, 0.02])
  if (!flower) return
  const c = harvestTint(flower)
  ;[
    [-0.14, 0.82, 0.02],
    [0.13, 0.86, -0.03],
    [0, 0.96, 0.05],
    [0.06, 0.74, 0.12],
  ].forEach(([x, y, z], i) => {
    m.beam('#6c9e52', [0, 0.45, 0], [x, y, z], 0.016)
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5 + i
      m.ball(c, [x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, z + 0.02], [0.045, 0.045, 0.03])
    }
    m.ball(i % 2 ? '#ffd66b' : tint(c, 0.4), [x, y, z + 0.04], [0.03, 0.03, 0.03])
  })
  m.ball('#7cae5c', [-0.1, 0.6, 0.06], [0.08, 0.03, 0.04], [0, 0, 0.6])
}

/** 地毯（2 × 2）：粉色圆地毯，一圈小花边 */
function rug(m: Carving) {
  m.ball('#f6c1cf', [0, 0.012, 0], [0.96, 0.012, 0.86])
  m.ball('#fbd9e2', [0, 0.02, 0], [0.74, 0.012, 0.65])
  m.ball('#fff3f6', [0, 0.026, 0], [0.42, 0.01, 0.36])
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12
    m.ball(i % 2 ? '#ffd66b' : white, [Math.cos(a) * 0.86, 0.03, Math.sin(a) * 0.77], [0.06, 0.012, 0.06])
  }
}

/** 台灯：粉色灯罩，弯弯的细脖子 */
function deskLamp(m: Carving) {
  m.ball(cream, [0, 0.04, 0], [0.18, 0.05, 0.18])
  m.beam(honey, [0, 0.05, 0], [0, 0.62, 0], 0.03)
  m.cone(berry, [0, 0.74, 0], [0.24, 0.26, 0.24])
  m.ball(berryLight, [0, 0.62, 0], [0.24, 0.03, 0.24])
}

/** 玩具熊：坐着，脖子上一个粉色蝴蝶结 */
function teddy(m: Carving) {
  const fur = '#d59a62',
    light = '#f0c99a'
  m.ball(fur, [0, 0.22, 0], [0.22, 0.24, 0.19])
  m.ball(light, [0, 0.2, 0.13], [0.13, 0.15, 0.08])
  for (const s of [-1, 1]) {
    m.ball(fur, [s * 0.13, 0.07, 0.12], [0.08, 0.07, 0.11])
    m.ball(fur, [s * 0.21, 0.27, 0.05], [0.07, 0.12, 0.07], [0, 0, s * 0.5])
    m.ball(fur, [s * 0.13, 0.66, 0], [0.07, 0.07, 0.05])
    m.ball(light, [s * 0.13, 0.66, 0.03], [0.04, 0.04, 0.03])
    m.ball(ink, [s * 0.065, 0.55, 0.15], [0.022, 0.026, 0.015])
  }
  m.ball(fur, [0, 0.52, 0], [0.18, 0.17, 0.16])
  m.ball(light, [0, 0.49, 0.13], [0.08, 0.06, 0.05])
  m.ball(ink, [0, 0.51, 0.18], [0.03, 0.022, 0.015])
  m.ball(berry, [-0.06, 0.37, 0.13], [0.06, 0.04, 0.03], [0, 0, 0.4])
  m.ball(berry, [0.06, 0.37, 0.13], [0.06, 0.04, 0.03], [0, 0, -0.4])
}

/** 书架：三层，彩色的书立着、斜着 */
function bookshelf(m: Carving) {
  m.box(cream, [0, 0.72, -0.12], [0.86, 1.44, 0.06])
  for (const x of [-0.42, 0.42]) m.box(cream, [x, 0.72, 0.02], [0.06, 1.44, 0.34])
  for (const y of [0.04, 0.5, 0.96, 1.42]) m.box(creamDark, [0, y, 0.02], [0.84, 0.05, 0.34])
  const colors = ['#f08a8a', '#7ed7b5', '#ffd66b', '#b79ced', '#8fc9d6', '#f3a2b6']
  for (const [row, y] of [0.07, 0.53, 0.99].entries())
    for (let i = 0; i < 6 - row; i++) {
      const h = 0.3 + ((i * 7 + row * 3) % 4) * 0.04
      m.box(colors[(i + row * 2) % colors.length], [-0.3 + i * 0.12, y + h / 2, 0.03], [0.09, h, 0.24], [0, 0, i === 5 - row ? 0.3 : 0])
    }
}

/** 挂钟：真实时间。h、m 是现在的时分 */
function clock(m: Carving, h: number, min: number) {
  m.ball(honey, [0, 0, 0], [0.36, 0.36, 0.06])
  m.ball(white, [0, 0, 0.04], [0.3, 0.3, 0.04])
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    m.ball(i % 3 ? creamDark : ink, [Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.08], [0.022, 0.022, 0.01])
  }
  const ha = (((h % 12) + min / 60) * Math.PI) / 6,
    ma = (min * Math.PI) / 30
  m.beam(ink, [0, 0, 0.09], [Math.sin(ha) * 0.14, Math.cos(ha) * 0.14, 0.09], 0.018)
  m.beam('#e85a8f', [0, 0, 0.1], [Math.sin(ma) * 0.22, Math.cos(ma) * 0.22, 0.1], 0.012)
  m.ball(ink, [0, 0, 0.11], [0.03, 0.03, 0.01])
}

/** 挂画：一幅小山小太阳的画 */
function painting(m: Carving) {
  m.box(honey, [0, 0, 0], [0.8, 0.62, 0.05])
  m.box('#cfeaf8', [0, 0.04, 0.03], [0.66, 0.4, 0.02])
  m.ball('#9fd18a', [-0.12, -0.17, 0.04], [0.3, 0.16, 0.02])
  m.ball('#7fbf73', [0.18, -0.19, 0.045], [0.24, 0.12, 0.02])
  m.ball('#ffd66b', [0.2, 0.14, 0.045], [0.07, 0.07, 0.01])
  m.box(creamDark, [0, -0.26, 0.03], [0.66, 0.06, 0.02])
}

/** 镜子：椭圆，奶白边框 */
function mirror(m: Carving) {
  m.ball(cream, [0, 0, 0], [0.3, 0.4, 0.04])
  m.ball('#d9eef6', [0, 0, 0.025], [0.24, 0.33, 0.03])
  m.ball(white, [-0.08, 0.12, 0.05], [0.04, 0.1, 0.01], [0, 0, 0.4])
  m.ball(berry, [0, 0.42, 0.02], [0.05, 0.05, 0.03])
}

/** 墙上的小窗户（挂件）：玻璃另外画（会跟着时间变颜色） */
function smallWindow(m: Carving) {
  m.box(cream, [0, 0, 0], [0.76, 0.72, 0.06])
  m.box(cream, [0, 0, 0.05], [0.05, 0.62, 0.04])
  m.box(cream, [0, 0, 0.05], [0.66, 0.05, 0.04])
  m.box(creamDark, [0, -0.39, 0.06], [0.86, 0.06, 0.14])
}
/** 小窗户的玻璃：天空的颜色（自己发光，不受屋里灯光影响） */
export function windowGlass(m: Carving, sky: string) {
  m.box(sky, [0, 0, 0.035], [0.64, 0.6, 0.01])
}

/** 来做客的小猫：橘色，蜷成一团睡觉，尾巴绕到前面 */
export function cat(m: Carving) {
  const fur = '#f1b06a',
    stripe = '#d98b45',
    belly = '#fff1df'
  m.ball(fur, [0, 0.14, 0], [0.3, 0.15, 0.22])
  for (let i = 0; i < 3; i++) m.ball(stripe, [-0.12 + i * 0.1, 0.27, -0.02], [0.03, 0.02, 0.15])
  m.ball(fur, [0.24, 0.16, 0.1], [0.15, 0.13, 0.13])
  m.ball(belly, [0.3, 0.13, 0.18], [0.07, 0.05, 0.05])
  for (const s of [-1, 1]) {
    m.cone(fur, [0.24 + s * 0.08, 0.3, 0.08], [0.05, 0.08, 0.04], [0, 0, -s * 0.25])
    m.box(ink, [0.24 + s * 0.055, 0.18, 0.22], [0.05, 0.012, 0.01])
  }
  m.ball('#f59bb3', [0.3, 0.155, 0.23], [0.015, 0.012, 0.01])
  m.beam(fur, [-0.26, 0.06, 0.05], [-0.05, 0.05, 0.22], 0.045)
  m.beam(fur, [-0.05, 0.05, 0.22], [0.14, 0.05, 0.24], 0.04)
  m.ball(stripe, [0.15, 0.05, 0.24], [0.045, 0.04, 0.04])
}

const mint = '#9fd8c3',
  mintDark = '#7fc2ab'

/** 沙发（2 × 1）：薄荷绿，奶白坐垫，一个粉色爱心抱枕 */
function sofa(m: Carving) {
  for (const x of [-0.8, 0.8]) for (const z of [-0.3, 0.3]) m.ball(oak, [x, 0.05, z], [0.05, 0.06, 0.05])
  m.box(mint, [0, 0.27, 0.02], [1.92, 0.3, 0.84])
  m.box(mint, [0, 0.66, -0.31], [1.92, 0.62, 0.24])
  for (const x of [-0.88, 0.88]) {
    m.box(mintDark, [x, 0.48, 0.02], [0.2, 0.46, 0.86])
    m.ball(mintDark, [x, 0.72, 0.02], [0.11, 0.08, 0.43])
  }
  for (const x of [-0.39, 0.39]) {
    m.box(white, [x, 0.47, 0.06], [0.74, 0.13, 0.66])
    m.box(cream, [x, 0.72, -0.17], [0.72, 0.42, 0.12], [-0.12, 0, 0])
  }
  // 爱心抱枕：两个小球加一个倒着的尖
  const hx = 0.55,
    hy = 0.72,
    hz = -0.06
  m.ball(berry, [hx - 0.07, hy + 0.04, hz], [0.1, 0.1, 0.06])
  m.ball(berry, [hx + 0.07, hy + 0.04, hz], [0.1, 0.1, 0.06])
  m.cone(berry, [hx, hy - 0.08, hz], [0.15, 0.16, 0.06], [Math.PI, 0, 0])
}

/** 钢琴（2 × 1）：奶白立式钢琴，黑白琴键，琴谱架，前面一张粉色小琴凳 */
function piano(m: Carving) {
  m.box(white, [0, 0.66, -0.2], [1.82, 1.22, 0.5])
  m.box(honey, [0, 1.3, -0.2], [1.9, 0.07, 0.56])
  m.box(creamDark, [0, 0.72, 0.1], [1.82, 0.1, 0.26])
  m.box(white, [0, 0.79, 0.12], [1.66, 0.04, 0.22])
  for (let i = 0; i < 11; i++) if (i % 7 !== 2 && i % 7 !== 6) m.box(ink, [-0.72 + i * 0.145, 0.83, 0.07], [0.07, 0.04, 0.12])
  m.box(honey, [0, 0.98, -0.02], [0.62, 0.3, 0.03], [-0.25, 0, 0])
  m.box(white, [0, 0.99, 0.0], [0.5, 0.22, 0.01], [-0.25, 0, 0])
  for (const x of [-0.82, 0.82]) m.box(white, [x, 0.38, 0.12], [0.1, 0.72, 0.1])
  // 琴凳
  legs(m, 0.5, 0.2, 0.4, honey, 0.03)
  m.box(berry, [0, 0.44, 0.38], [0.62, 0.08, 0.26])
}

/** 收音机：老式木头收音机，圆喇叭，小旋钮，一根天线 */
function radio(m: Carving) {
  m.box(honey, [0, 0.22, 0], [0.56, 0.38, 0.26])
  m.box(tint(honey, -0.15), [0, 0.42, 0], [0.6, 0.04, 0.3])
  m.ball('#b88a5e', [-0.1, 0.22, 0.13], [0.13, 0.13, 0.02])
  for (let i = 0; i < 4; i++) m.box(tint(honey, -0.25), [-0.1, 0.13 + i * 0.06, 0.145], [0.2, 0.012, 0.01])
  for (const y of [0.28, 0.15]) m.ball(berry, [0.17, y, 0.14], [0.045, 0.045, 0.03])
  m.box(white, [0.17, 0.35, 0.135], [0.14, 0.05, 0.01])
  m.beam('#b0b0b8', [0.18, 0.43, -0.05], [0.3, 0.85, -0.08], 0.012)
  m.ball('#d9d9e0', [0.3, 0.86, -0.08], [0.025, 0.025, 0.025])
  for (const x of [-0.22, 0.22]) m.ball(oak, [x, 0.02, 0], [0.04, 0.03, 0.08])
}

/** 吉他：靠在小木架上，葫芦一样的琴身 */
function guitar(m: Carving) {
  // 小架子
  m.beam(oak, [-0.18, 0, 0.12], [0, 0.45, -0.1], 0.02)
  m.beam(oak, [0.18, 0, 0.12], [0, 0.45, -0.1], 0.02)
  m.beam(oak, [0, 0, -0.2], [0, 0.45, -0.1], 0.02)
  const lean = -0.18
  m.ball('#e8a05d', [0, 0.3, 0.02], [0.26, 0.26, 0.09], [lean, 0, 0])
  m.ball('#e8a05d', [0, 0.58, -0.03], [0.19, 0.19, 0.08], [lean, 0, 0])
  m.ball('#5b3d28', [0, 0.47, 0.06], [0.07, 0.07, 0.02], [lean, 0, 0])
  m.box(dark, [0, 0.27, 0.1], [0.16, 0.03, 0.02], [lean, 0, 0])
  m.box(dark, [0, 0.98, -0.11], [0.07, 0.62, 0.03], [lean, 0, 0])
  m.box(dark, [0, 1.33, -0.17], [0.12, 0.16, 0.04], [lean, 0, 0])
  for (let i = 0; i < 3; i++) m.ball(white, [-0.07 + i * 0.07, 1.36, -0.15], [0.015, 0.015, 0.015])
}

/** 画架：三条腿，一张画了一半的画，旁边挂着调色板 */
function easel(m: Carving) {
  m.beam(honey, [-0.32, 0, 0.12], [-0.06, 1.45, -0.02], 0.03)
  m.beam(honey, [0.32, 0, 0.12], [0.06, 1.45, -0.02], 0.03)
  m.beam(honey, [0, 0, -0.35], [0, 1.4, -0.06], 0.03)
  m.box(honey, [0, 0.55, 0.1], [0.66, 0.05, 0.1])
  m.box(white, [0, 0.92, 0.08], [0.6, 0.72, 0.03], [-0.12, 0, 0])
  // 画上的彩虹和太阳
  ;['#f08a8a', '#ffd66b', '#7ed7b5', '#8fc9d6'].forEach((c, i) => m.box(c, [-0.02, 0.98 - i * 0.07, 0.105], [0.42 - i * 0.04, 0.05, 0.01], [-0.12, 0, 0]))
  m.ball('#ffd66b', [0.18, 1.14, 0.12], [0.06, 0.06, 0.01])
  m.ball('#f0d2a4', [0.36, 0.6, 0.12], [0.14, 0.02, 0.1], [0, 0, 1.2])
  ;['#f08a8a', '#7ed7b5', '#b79ced'].forEach((c, i) => m.ball(c, [0.38, 0.54 + i * 0.06, 0.15], [0.025, 0.025, 0.015]))
}

/** 唱歌角：一个粉色小圆台，上面立着话筒 */
function singCorner(m: Carving) {
  m.ball(berry, [0, 0.04, 0], [0.44, 0.05, 0.4])
  m.ball(berryLight, [0, 0.08, 0], [0.38, 0.03, 0.34])
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    m.ball(i % 2 ? '#ffd66b' : white, [Math.cos(a) * 0.4, 0.09, Math.sin(a) * 0.36], [0.03, 0.03, 0.03])
  }
  m.ball('#8f8f9e', [0, 0.11, 0], [0.12, 0.03, 0.12])
  m.beam('#a7a7b4', [0, 0.11, 0], [0, 0.95, 0], 0.02)
  m.beam('#a7a7b4', [0, 0.95, 0], [0, 1.05, 0.12], 0.018)
  m.beam('#ef8fb0', [0, 1.02, 0.1], [0, 1.12, 0.18], 0.04)
  m.ball('#d9d9e0', [0, 1.15, 0.2], [0.07, 0.07, 0.07])
}

/** 鱼缸：奶白小柜子上一个圆角鱼缸，水草、两条小金鱼、几颗泡泡 */
function fishTank(m: Carving) {
  m.box(cream, [0, 0.25, 0], [0.84, 0.5, 0.56])
  m.box(creamDark, [0, 0.25, 0.285], [0.7, 0.34, 0.02])
  m.ball(berry, [0, 0.25, 0.3], [0.035, 0.035, 0.03])
  m.box('#bfe6f2', [0, 0.82, 0], [0.8, 0.6, 0.48])
  m.box('#9fd6e8', [0, 0.82, 0.235], [0.72, 0.52, 0.02])
  m.box('#e8d6b0', [0, 0.55, 0], [0.76, 0.06, 0.44])
  m.box(honey, [0, 1.14, 0], [0.84, 0.05, 0.52])
  for (const [x, h] of [[-0.25, 0.4], [-0.15, 0.3], [0.27, 0.35]] as const) m.ball('#6fb36a', [x, 0.58 + h / 2, 0.05], [0.04, h / 2, 0.03])
  for (const [x, y] of [[-0.12, 0.98], [-0.1, 1.05], [-0.08, 1.1]] as const) m.ball(white, [x, y, 0.25], [0.022, 0.022, 0.015])
}

/** 鱼缸里的小金鱼（单独一块，好让它游来游去）：头朝左 */
export function fish(m: Carving) {
  m.ball('#ff9a4a', [0, 0, 0], [0.08, 0.055, 0.03])
  m.cone('#ffb877', [0.09, 0, 0], [0.05, 0.07, 0.02], [0, 0, -Math.PI / 2])
  m.ball(ink, [-0.045, 0.01, 0.02], [0.01, 0.01, 0.01])
}

/** 旋转木马音乐盒：圆木底座，粉色尖顶，三匹小马（点一下会转） */
function carousel(m: Carving) {
  m.beam(honey, [0, 0, 0], [0, 0.16, 0], 0.38)
  m.beam(cream, [0, 0.16, 0], [0, 0.2, 0], 0.4)
  m.beam('#d9b46b', [0, 0.2, 0], [0, 0.95, 0], 0.035)
  m.cone(berry, [0, 1.07, 0], [0.45, 0.28, 0.45])
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    m.ball(i % 2 ? '#ffd66b' : white, [Math.cos(a) * 0.43, 0.92, Math.sin(a) * 0.43], [0.04, 0.04, 0.04])
  }
  m.ball('#ffd66b', [0, 1.24, 0], [0.05, 0.05, 0.05])
  ;[white, berryLight, mint].forEach((c, i) => {
    const a = (i * Math.PI * 2) / 3 + 0.5,
      x = Math.cos(a) * 0.26,
      z = Math.sin(a) * 0.26,
      y = 0.5 + (i % 2) * 0.08
    m.beam('#d9b46b', [x, 0.2, z], [x, 0.93, z], 0.012)
    m.ball(c, [x, y, z], [0.07, 0.06, 0.13], [0, -a, 0])
    m.ball(c, [x + Math.cos(a + 1.57) * 0.0, y + 0.08, z], [0.04, 0.06, 0.04])
  })
}

/**
 * 我的画框：蜂蜜色木框、奶白卡纸，fw × fh 是画的大小（画本身另外贴上去）。
 * 还没挂画时卡纸中间是一个小相机，告诉她点这里拍画
 */
export function artFrame(m: Carving, fw: number, fh: number, empty: boolean) {
  m.box(honey, [0, 0, 0], [fw + 0.16, fh + 0.16, 0.05])
  m.box(white, [0, 0, 0.02], [fw + 0.06, fh + 0.06, 0.03])
  if (!empty) return
  m.box('#8fc9d6', [0, -0.02, 0.05], [0.26, 0.18, 0.05])
  m.box('#8fc9d6', [-0.06, 0.09, 0.05], [0.08, 0.05, 0.04])
  m.ball(ink, [0, -0.02, 0.08], [0.06, 0.06, 0.02])
  m.ball(white, [0, -0.02, 0.09], [0.03, 0.03, 0.01])
}

/** 做好了木作模型的家具；别的先用立牌（图案印在小木牌上） */
export const MODELED = new Set([
  'in-bed', 'in-chair', 'in-desk', 'in-vase', 'in-rug', 'in-desk-lamp', 'in-teddy', 'in-bookshelf', 'in-clock', 'in-painting', 'in-mirror', 'in-window',
  'in-sofa', 'in-piano', 'in-radio', 'in-guitar', 'in-easel', 'in-sing-corner', 'in-fish-tank', 'in-carousel',
])

/** 一件家具的木作模型；now 给挂钟用，content 是花瓶里的花 */
export function furniture(m: Carving, catalogId: string, opts: { now?: Date; content?: string } = {}) {
  switch (catalogId) {
    case 'in-bed': return bed(m)
    case 'in-chair': return chair(m)
    case 'in-desk': return desk(m)
    case 'in-vase': return vase(m, opts.content)
    case 'in-rug': return rug(m)
    case 'in-desk-lamp': return deskLamp(m)
    case 'in-teddy': return teddy(m)
    case 'in-bookshelf': return bookshelf(m)
    case 'in-clock': {
      const now = opts.now ?? new Date()
      return clock(m, now.getHours(), now.getMinutes())
    }
    case 'in-painting': return painting(m)
    case 'in-mirror': return mirror(m)
    case 'in-window': return smallWindow(m)
    case 'in-sofa': return sofa(m)
    case 'in-piano': return piano(m)
    case 'in-radio': return radio(m)
    case 'in-guitar': return guitar(m)
    case 'in-easel': return easel(m)
    case 'in-sing-corner': return singCorner(m)
    case 'in-fish-tank': return fishTank(m)
    case 'in-carousel': return carousel(m)
  }
}

/** 立牌的小木座 */
export function standBase(m: Carving) {
  m.box(honey, [0, 0.035, 0], [0.62, 0.07, 0.22])
  m.box(tint(honey, -0.15), [0, 0.075, 0], [0.5, 0.02, 0.06])
}

export { dark, oak, honey, cream, creamDark, berry, berryLight, white, ink }
