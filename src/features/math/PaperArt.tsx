import { useState } from 'react'
import { SOLID_NAMES, SOLID_ROWS, type PaperPic, type SolidKind } from '../../data/mathPapers'

/** 卷子里的图，重新画的。所有立体图形同一个颜色：不能靠颜色分出是哪一种 */
const FRONT = '#dcefff'
const TOP = '#f2f9ff'
const SIDE = '#b5d9f5'
const line = { stroke: '#5b4366', strokeWidth: 2.5, strokeLinejoin: 'round' as const }

type Size = { w: number; h: number; d: number; rot?: number; flip?: boolean }
const SIZE: Record<SolidKind, Size> = {
  ball: { w: 60, h: 60, d: 0 },
  cylinder: { w: 40, h: 64, d: 0 },
  cube: { w: 50, h: 50, d: 18 },
  cuboid: { w: 92, h: 40, d: 18 },
}

/** 一个立体图形，中心在 (x, y) */
function Solid({ kind, x, y, size }: { kind: SolidKind; x: number; y: number; size?: Partial<Size> }) {
  const { w, h, d, rot, flip } = { ...SIZE[kind], ...size }
  const at = `translate(${x} ${y}) rotate(${rot ?? 0}) scale(${flip ? -1 : 1} 1)`
  if (kind === 'ball')
    return (
      <g transform={at} {...line}>
        <circle r={w / 2} fill={FRONT} />
        <path d={`M ${w * 0.12} ${-w * 0.34} A ${w * 0.36} ${w * 0.36} 0 0 1 ${w * 0.34} ${-w * 0.1}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </g>
    )
  if (kind === 'cylinder') {
    const ry = w * 0.17
    return (
      <g transform={at} {...line}>
        <path d={`M ${-w / 2} ${-h / 2 + ry} V ${h / 2 - ry} A ${w / 2} ${ry} 0 0 0 ${w / 2} ${h / 2 - ry} V ${-h / 2 + ry}`} fill={FRONT} />
        <ellipse cy={-h / 2 + ry} rx={w / 2} ry={ry} fill={TOP} />
      </g>
    )
  }
  const l = -(w + d) / 2
  const t = -(h + d) / 2 + d
  return (
    <g transform={at} {...line}>
      <path d={`M ${l} ${t} l ${d} ${-d} h ${w} l ${-d} ${d} z`} fill={TOP} />
      <path d={`M ${l + w} ${t} l ${d} ${-d} v ${h} l ${-d} ${d} z`} fill={SIDE} />
      <rect x={l} y={t} width={w} height={h} fill={FRONT} />
    </g>
  )
}

export function SolidIcon({ kind, size = 40 }: { kind: SolidKind; size?: number }) {
  const wide = kind === 'cuboid' ? 116 : 76
  return (
    <svg className="paper-solid-icon" viewBox={`${-wide / 2} -38 ${wide} 76`} width={(size * wide) / 76} height={size} role="img" aria-label={SOLID_NAMES[kind]}>
      <Solid kind={kind} x={0} y={0} />
    </svg>
  )
}

function Chick({ x, on }: { x: number; on: boolean }) {
  return (
    <g transform={`translate(${x} 0)`} {...line}>
      <path d="M 26 50 v 10 M 36 50 v 10" fill="none" />
      <path d="M 10 30 Q 4 24 4 18 Q 14 26 24 24 Z" fill={on ? '#ffb020' : '#fff'} />
      <ellipse cx="29" cy="36" rx="20" ry="15" fill={on ? '#ffb020' : '#fff'} />
      <circle cx="43" cy="19" r="12" fill={on ? '#ffb020' : '#fff'} />
      <path d="M 54 16 l 8 4 l -8 4 z" fill={on ? '#ff7a3d' : '#fff'} />
      <circle cx="46" cy="16" r="1.6" fill="#5b4366" />
    </g>
  )
}

/** 小人：back 是背对着我们（上车），不是就是脸朝着我们（下车） */
function Kid({ x, y, back, shirt }: { x: number; y: number; back?: boolean; shirt: string }) {
  return (
    <g transform={`translate(${x} ${y})`} {...line} strokeWidth={2}>
      <path d="M -5 34 v 13 M 5 34 v 13" fill="none" strokeWidth={4} />
      <rect x="-11" y="13" width="22" height="23" rx="7" fill={shirt} />
      <circle r="13" fill={back ? '#5b4366' : '#ffe3cc'} />
      {!back && <path d="M -13 -1 A 13 13 0 0 1 13 -1 Q 5 -7 0 -6 Q -6 -7 -13 -1 Z" fill="#5b4366" />}
      {!back && <path d="M -5 2 v 1 M 5 2 v 1 M -3 7 Q 0 9 3 7" fill="none" />}
      {back && <rect x="-8" y="15" width="16" height="15" rx="4" fill="#fff" />}
    </g>
  )
}

function Bus({ x, children }: { x: number; children: React.ReactNode }) {
  const win = (wx: number, face?: boolean) => (
    <g key={wx}>
      <rect x={wx} y={16} width={30} height={30} rx={4} fill="#e3f4ff" />
      {face && <circle cx={wx + 15} cy={35} r={10} fill="#ffe3cc" />}
      {face && <path d={`M ${wx + 5} 34 a 10 10 0 0 1 20 0 q -10 -6 -20 0`} fill="#5b4366" />}
    </g>
  )
  return (
    <g transform={`translate(${x} 0)`} {...line} strokeWidth={2}>
      <rect x={0} y={4} width={330} height={108} rx={12} fill="#ffe08a" />
      <path d="M 0 62 H 330" />
      {[10, 44].map((w) => win(w, true))}
      {[132, 166, 200].map((w) => win(w, w === 166))}
      <rect x={82} y={16} width={42} height={92} rx={4} fill="#fffaf3" />
      <rect x={242} y={16} width={42} height={92} rx={4} fill="#fffaf3" />
      <rect x={292} y={16} width={32} height={34} rx={4} fill="#e3f4ff" />
      {[50, 208].map((c) => <g key={c}><circle cx={c} cy={112} r={17} fill="#75617f" /><circle cx={c} cy={112} r={7} fill="#fff" /></g>)}
      {children}
    </g>
  )
}

/** 数图形的那幅图：大小、方向和纸上差不多。点一下打个勾，免得数重、数漏 */
const ROW_SIZE: Partial<Size>[][] = [
  [{ w: 58 }, { w: 96, h: 32, d: 14 }, { w: 32, h: 74, d: 14 }, { w: 50, h: 50, d: 16 }, { w: 46 }, { w: 98, h: 26, d: 26 }, { w: 66 }],
  [{ w: 92, h: 44, d: 16 }, { w: 44, h: 72 }, { w: 80, h: 42, d: 16 }, { w: 60, h: 60, d: 19 }, { w: 42, h: 72, d: 16 }, { w: 62 }, { w: 40, h: 70, d: 16, rot: 8 }],
  [{ w: 72 }, { w: 40 }, { w: 48, h: 48, d: 16 }, { w: 54, h: 54, d: 18, flip: true }, { w: 38, h: 76, rot: 90 }, { w: 34, h: 74, rot: 32 }, { w: 100, h: 34, d: 20 }],
]
function CountSolids() {
  const [on, setOn] = useState<string[]>([])
  return (
    <svg className="paper-pic wide" viewBox="0 0 980 320" role="group" aria-label="21 个立体图形">
      {SOLID_ROWS.flatMap((row, r) => row.map((kind, c) => {
        const id = `${r}-${c}`
        const x = 70 + c * 140
        const y = 55 + r * 105
        return (
          <g key={id} className="paper-tap" onClick={() => setOn((cur) => (cur.includes(id) ? cur.filter((k) => k !== id) : [...cur, id]))}>
            <rect x={x - 68} y={y - 52} width={136} height={104} fill="transparent" />
            <Solid kind={kind} x={x} y={y} size={ROW_SIZE[r][c]} />
            {on.includes(id) && <g transform={`translate(${x + 44} ${y + 30})`}><circle r={15} fill="#2f9a73" /><path d="M -7 0 l 5 6 l 9 -11" fill="none" stroke="#fff" strokeWidth={4} /></g>}
          </g>
        )
      }))}
    </svg>
  )
}

export function PaperArt({ pic }: { pic: PaperPic }) {
  switch (pic.kind) {
    case 'chicks':
      return <svg className="paper-pic" viewBox="0 0 400 64" role="img" aria-label="6 只小鸡">{[0, 1, 2, 3, 4, 5].map((i) => <Chick key={i} x={i * 66} on={pic.colored.includes(i)} />)}</svg>
    case 'signs':
      return (
        <div className="paper-signs">
          {[['🐼', '9'], ['🐶', '6'], ['🐵', '3'], ['🐱', '?']].map(([a, n]) => <div key={a}><span>{a}</span><b className="num">{n}</b></div>)}
        </div>
      )
    case 'circles':
      return <div className="paper-circles">{([['👦', 6], ['👧', 2]] as const).map(([a, n]) => <div key={a}><span>{a}</span>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>)}</div>
    case 'seesaw':
      return (
        <svg className="paper-pic" viewBox="0 0 400 190" role="img" aria-label="跷跷板：小兔翘起来，小狗沉下去，小狗的算式是 6 + 2">
          <path d="M 200 118 l -26 62 h 52 z" fill="#f0cfa4" {...line} />
          <g transform="rotate(9 200 114)"><rect x="30" y="107" width="340" height="14" rx="7" fill="#ff9ec0" {...line} /></g>
          <text x="75" y="84" fontSize="56" textAnchor="middle">🐰</text>
          <text x="325" y="124" fontSize="56" textAnchor="middle">🐶</text>
          <text x="75" y="30" className="paper-svg-num" textAnchor="middle">?</text>
          <text x="325" y="66" className="paper-svg-num" textAnchor="middle">6 + 2</text>
        </svg>
      )
    case 'blocks':
      return (
        <svg className="paper-pic" viewBox="0 0 190 140" role="img" aria-label={`摆法 ${pic.which}`}>
          {pic.which === 1 ? (
            <><Solid kind="cube" x={146} y={104} /><Solid kind="cuboid" x={68} y={104} size={{ h: 50 }} /><Solid kind="cylinder" x={66} y={46} size={{ h: 56 }} /></>
          ) : (
            <>
              <Solid kind={pic.which === 2 ? 'cube' : 'cylinder'} x={pic.which === 2 ? 70 : 62} y={pic.which === 2 ? 101 : 106} size={pic.which === 2 ? {} : { h: 54 }} />
              <Solid kind={pic.which === 2 ? 'cylinder' : 'cube'} x={pic.which === 2 ? 124 : 126} y={pic.which === 2 ? 106 : 101} size={pic.which === 2 ? { h: 54 } : {}} />
              <Solid kind="cuboid" x={98} y={46} size={{ w: 108, h: 48 }} />
            </>
          )}
        </svg>
      )
    case 'seq':
      return <div className="paper-seq">{pic.solids.map((s, i) => <SolidIcon key={i} kind={s} size={64} />)}<b className="num">?</b></div>
    case 'solid':
      return <SolidIcon kind={pic.solid} size={76} />
    case 'books':
      return <div className="paper-say"><span className="paper-who">👧<small>文文</small></span><p>我有 10 本故事书，还剩 4 本。</p></div>
    case 'bus':
      return (
        <svg className="paper-pic wide" viewBox="0 0 740 200" role="img" aria-label="车上原来有 7 人，前门 2 人上车，后门 3 人下车">
          <rect x="60" y="2" width="210" height="38" rx="12" fill="#fff" {...line} />
          <text x="165" y="29" fontSize="22" textAnchor="middle" fill="#4f3b5a">车上原来有 7 人。</text>
          <g transform="translate(0 46)">
            <Bus x={4}><Kid x={252} y={88} back shirt="#7cc8f8" /><Kid x={286} y={94} back shirt="#ff9ec0" /></Bus>
            <path d="M 346 60 h 40 m -12 -10 l 12 10 l -12 10" fill="none" {...line} strokeWidth={4} />
            <Bus x={400}><Kid x={96} y={84} shirt="#ff9ec0" /><Kid x={130} y={90} shirt="#7ed7b5" /><Kid x={166} y={96} shirt="#7cc8f8" /></Bus>
          </g>
        </svg>
      )
    case 'solids':
      return <CountSolids />
  }
}
