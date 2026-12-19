import * as T from 'three'

/**
 * 墙纸和地板：2D 小屋里是 CSS 渐变，这里照着同样的颜色和花样画到一小块画布上，在墙上一块块铺开。
 * size：这一小块在房间里有多大（格），越小花样越密。
 */
type Pattern =
  | { kind: 'stripes'; bg: string; line: string; every: number; width: number }
  | { kind: 'dots'; bg: string; dots: { color: string; r: number; x: number; y: number }[]; tileW: number; tileH: number }
  | { kind: 'grid'; bg: string; line: string; w: number; h: number }
  | { kind: 'checker'; a: string; b: string; size: number }
  | { kind: 'planks'; bg: string; line: string; every: number; across?: boolean }
  | { kind: 'bands'; colors: string[] }
  | { kind: 'clouds'; bg: string }

const STYLE_PATTERN: Record<string, { p: Pattern; size: number }> = {
  'wall-default': { p: { kind: 'stripes', bg: '#ffe6ef', line: 'rgba(255,158,192,0.28)', every: 42, width: 5 }, size: 0.9 },
  'wall-pink': { p: { kind: 'dots', bg: '#ffe6ef', dots: [{ color: '#ffc4d8', r: 6, x: 20, y: 20 }], tileW: 40, tileH: 40 }, size: 0.45 },
  'wall-green': { p: { kind: 'dots', bg: '#e3f7ef', dots: [{ color: '#bfeccf', r: 6, x: 20, y: 20 }], tileW: 40, tileH: 40 }, size: 0.45 },
  'wall-stars': { p: { kind: 'dots', bg: '#4b3d7a', dots: [{ color: '#ffd66b', r: 3, x: 12, y: 14 }, { color: '#ffffff', r: 2.4, x: 32, y: 28 }], tileW: 46, tileH: 38 }, size: 0.5 },
  'floor-wood': { p: { kind: 'planks', bg: '#e9c49b', line: 'rgba(160,110,70,0.45)', every: 48 }, size: 1.6 },
  'floor-tile': { p: { kind: 'grid', bg: '#f8f5f1', line: 'rgba(205,198,210,0.9)', w: 56, h: 56 }, size: 0.9 },
  'wall-kitchen': { p: { kind: 'grid', bg: '#fff8ec', line: 'rgba(222,206,190,0.9)', w: 48, h: 24 }, size: 0.7 },
  'floor-checker': { p: { kind: 'checker', a: '#f9d0d0', b: '#fffaf3', size: 48 }, size: 1.2 },
  'wall-bath': { p: { kind: 'grid', bg: '#cfeaf8', line: 'rgba(255,255,255,0.95)', w: 36, h: 36 }, size: 0.5 },
  'floor-bath': { p: { kind: 'grid', bg: '#bfeccf', line: 'rgba(255,255,255,0.95)', w: 28, h: 28 }, size: 0.5 },
  'wall-attic': { p: { kind: 'planks', bg: '#e3bd93', line: 'rgba(120,78,44,0.4)', every: 56, across: true }, size: 1.4 },
  'wall-cloud': { p: { kind: 'clouds', bg: '#bfe3fb' }, size: 1.2 },
  'floor-carpet': { p: { kind: 'dots', bg: '#c9b4ef', dots: [{ color: 'rgba(255,255,255,0.4)', r: 2.5, x: 7, y: 7 }], tileW: 14, tileH: 14 }, size: 0.18 },
  'wall-rainbow': { p: { kind: 'bands', colors: ['#e6dbff', '#d4ecff', '#d9f5d6', '#fff6bf', '#ffe8c7', '#ffd6e4'] }, size: 0 },
  'floor-night': { p: { kind: 'dots', bg: '#3b3168', dots: [{ color: '#ffd66b', r: 2.5, x: 10, y: 12 }, { color: '#ffffff', r: 2, x: 34, y: 30 }], tileW: 52, tileH: 40 }, size: 0.55 },
}

function paint(p: Pattern, pen: CanvasRenderingContext2D, w: number, h: number) {
  switch (p.kind) {
    case 'stripes':
      pen.fillStyle = p.bg
      pen.fillRect(0, 0, w, h)
      pen.fillStyle = p.line
      for (let x = p.every - p.width; x < w; x += p.every) pen.fillRect(x, 0, p.width, h)
      return
    case 'dots':
      pen.fillStyle = p.bg
      pen.fillRect(0, 0, w, h)
      for (let ty = 0; ty < h; ty += p.tileH)
        for (let tx = 0; tx < w; tx += p.tileW)
          for (const d of p.dots) {
            pen.fillStyle = d.color
            pen.beginPath()
            pen.arc(tx + d.x, ty + d.y, d.r, 0, Math.PI * 2)
            pen.fill()
          }
      return
    case 'grid':
      pen.fillStyle = p.bg
      pen.fillRect(0, 0, w, h)
      pen.fillStyle = p.line
      for (let x = 0; x < w; x += p.w) pen.fillRect(x, 0, 2, h)
      for (let y = 0; y < h; y += p.h) pen.fillRect(0, y, w, 2)
      return
    case 'checker':
      for (let y = 0; y < h; y += p.size)
        for (let x = 0; x < w; x += p.size) {
          pen.fillStyle = (x / p.size + y / p.size) % 2 ? p.b : p.a
          pen.fillRect(x, y, p.size, p.size)
        }
      return
    case 'planks': {
      pen.fillStyle = p.bg
      pen.fillRect(0, 0, w, h)
      // 每块木板颜色略有深浅，接缝错开
      let seed = 7
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
      for (let i = 0; i * p.every < (p.across ? w : h); i++) {
        pen.fillStyle = `rgba(${rand() > 0.5 ? '255,240,220' : '150,100,60'},${0.06 + rand() * 0.08})`
        if (p.across) pen.fillRect(i * p.every, 0, p.every, h)
        else pen.fillRect(0, i * p.every, w, p.every)
        pen.fillStyle = p.line
        if (p.across) pen.fillRect(i * p.every, 0, 3, h)
        else {
          pen.fillRect(0, i * p.every, w, 3)
          const joint = ((i * 97) % 5) * (w / 5)
          pen.fillRect(joint, i * p.every, 3, p.every)
        }
      }
      return
    }
    case 'bands':
      p.colors.forEach((c, i) => {
        pen.fillStyle = c
        pen.fillRect(0, (i * h) / p.colors.length, w, h / p.colors.length + 1)
      })
      return
    case 'clouds':
      pen.fillStyle = p.bg
      pen.fillRect(0, 0, w, h)
      pen.fillStyle = '#ffffff'
      for (const [x, y, r] of [[40, 40, 26], [70, 34, 20], [180, 110, 24], [205, 104, 18], [100, 190, 22], [124, 184, 16]] as const) {
        pen.beginPath()
        pen.ellipse(x, y, r * 1.4, r, 0, 0, Math.PI * 2)
        pen.fill()
      }
  }
}

/** 一种墙纸 / 地板的贴图。repeat 由用的地方按墙的大小设 */
export function styleTexture(id: string): { map: T.CanvasTexture; size: number } {
  const spec = STYLE_PATTERN[id] ?? STYLE_PATTERN['wall-default']
  const board = document.createElement('canvas')
  board.width = board.height = 256
  paint(spec.p, board.getContext('2d')!, 256, 256)
  const map = new T.CanvasTexture(board)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return { map, size: spec.size }
}

/**
 * 立牌：还没做木作模型的家具，把它在 2D 小屋里的图案印在一张白边小卡片上，插在小木座上。
 * emoji 直接写上去；自绘图标先把 SVG 画成图片再贴（异步，画好了 onReady）。
 * svg：自绘图标的 SVG 源码（页面上藏着画好的那一份）。
 */
export function cardTexture(icon: string, svg: string | undefined, onReady: () => void): T.CanvasTexture {
  const board = document.createElement('canvas')
  board.width = board.height = 256
  const pen = board.getContext('2d')!
  const map = new T.CanvasTexture(board)
  map.colorSpace = T.SRGBColorSpace
  const backing = () => {
    pen.clearRect(0, 0, 256, 256)
    pen.fillStyle = '#ffffff'
    pen.strokeStyle = 'rgba(91,67,102,0.25)'
    pen.lineWidth = 6
    pen.beginPath()
    pen.roundRect(10, 10, 236, 236, 48)
    pen.fill()
    pen.stroke()
  }
  backing()
  if (icon.startsWith('svg:')) {
    if (!svg) return map
    const img = new Image()
    img.onload = () => {
      backing()
      const wide = img.width > img.height
      const w = 200,
        h = wide ? 100 : 200
      pen.drawImage(img, 128 - w / 2, 128 - h / 2, w, h)
      map.needsUpdate = true
      onReady()
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.includes('xmlns=') ? svg : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))
  } else {
    pen.font = '170px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText(icon, 128, 140)
  }
  return map
}
