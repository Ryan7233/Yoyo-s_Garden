import type { CSSProperties, ReactNode } from 'react'

// 自绘图标：粗圆描边、圆润造型，带豆豆眼和粉色腮红
const STROKE = '#5B4366'

function Face({ cx, cy, s = 1 }: { cx: number; cy: number; s?: number }) {
  return (
    <g>
      <circle cx={cx - 6 * s} cy={cy} r={2.2 * s} fill={STROKE} />
      <circle cx={cx + 6 * s} cy={cy} r={2.2 * s} fill={STROKE} />
      <ellipse cx={cx - 10 * s} cy={cy + 5 * s} rx={3 * s} ry={2 * s} fill="#FF9EC0" opacity={0.7} />
      <ellipse cx={cx + 10 * s} cy={cy + 5 * s} rx={3 * s} ry={2 * s} fill="#FF9EC0" opacity={0.7} />
    </g>
  )
}

/** 顶部高光（左上来光） */
const HL = '#FFFFFF'

const ART: Record<string, ReactNode> = {
  // ---- 生长阶段 ----
  mound: (
    <g>
      <path d="M8 56 Q32 30 56 56 Z" fill="#C28C5A" stroke={STROKE} strokeWidth={3} strokeLinejoin="round" />
      <path d="M16 50 Q26 38 36 38" fill="none" stroke={HL} strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
      <path d="M40 56 Q46 46 52 52" fill="#9A6A40" opacity={0.5} />
      <ellipse cx={32} cy={41} rx={4} ry={3} fill="#F7E3B8" stroke={STROKE} strokeWidth={2} />
      <Face cx={32} cy={49} s={0.55} />
    </g>
  ),
  sprout: (
    <g>
      <ellipse cx={32} cy={58} rx={12} ry={4} fill="#7A5233" opacity={0.45} />
      <path d="M32 58 V30" stroke="#4F9146" strokeWidth={4} strokeLinecap="round" />
      <path d="M32 34 Q18 34 14 22 Q28 18 32 34 Z" fill="#A9DC83" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M32 30 Q44 28 50 16 Q36 14 32 30 Z" fill="#8FCD6B" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M18 24 Q24 23 27 28" fill="none" stroke={HL} strokeOpacity={0.6} strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  sapling: (
    <g>
      <ellipse cx={32} cy={60} rx={13} ry={4} fill="#7A5233" opacity={0.45} />
      <path d="M32 60 V18" stroke="#4F9146" strokeWidth={4} strokeLinecap="round" />
      <path d="M32 46 Q16 48 10 36 Q24 30 32 46 Z" fill="#A9DC83" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M32 38 Q48 40 54 28 Q40 22 32 38 Z" fill="#8FCD6B" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M32 26 Q20 24 18 12 Q30 10 32 26 Z" fill="#A9DC83" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={33} cy={14} r={6} fill="var(--primary, #FF9EC0)" stroke={STROKE} strokeWidth={2.5} />
      <circle cx={31} cy={12} r={2} fill={HL} opacity={0.7} />
    </g>
  ),
  'young-tree': (
    <g>
      <ellipse cx={32} cy={61} rx={14} ry={4} fill="#7A5233" opacity={0.45} />
      <path d="M29 61 L30 36 H35 L36 61 Z" fill="#B4824F" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={32} cy={26} r={16} fill="#8FCD6B" stroke={STROKE} strokeWidth={2.5} />
      <path d="M40 38 Q48 30 44 20" fill="none" stroke="#6CAE53" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      <circle cx={26} cy={20} r={5} fill="#C9EC9F" />
    </g>
  ),
  // ---- 花园主要物件 ----
  tree: (
    <g>
      <path d="M27 62 L28 36 H37 L38 62 Z" fill="#B4824F" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M34 40 V60" stroke="#8D5F36" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      <circle cx={20} cy={30} r={14} fill="#8FCD6B" stroke={STROKE} strokeWidth={2.5} />
      <circle cx={44} cy={30} r={14} fill="#7CC160" stroke={STROKE} strokeWidth={2.5} />
      <circle cx={32} cy={18} r={16} fill="#9AD776" stroke={STROKE} strokeWidth={2.5} />
      <path d="M50 38 Q56 30 52 22" fill="none" stroke="#5E9F4B" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
      <ellipse cx={25} cy={12} rx={7} ry={4.5} fill="#D6F3B5" transform="rotate(-25 25 12)" />
      <circle cx={13} cy={28} r={3} fill="#D6F3B5" />
      <circle cx={42} cy={28} r={2.6} fill="#FF9EC0" stroke={STROKE} strokeWidth={1.5} />
      <circle cx={22} cy={36} r={2.6} fill="#FF9EC0" stroke={STROKE} strokeWidth={1.5} />
    </g>
  ),
  // ---- 室内主要家具 ----
  chair: (
    <g>
      <path d="M18 28 V8 Q18 4 22 4 H42 Q46 4 46 8 V28" fill="#DDAA74" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M22 10 H42 M22 18 H42" stroke="#B4824F" strokeWidth={2.5} />
      <path d="M22 7 H34" stroke={HL} strokeOpacity={0.6} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M18 40 V60 M46 40 V60" stroke="#B4824F" strokeWidth={5} strokeLinecap="round" />
      <path d="M18 40 V60 M46 40 V60" stroke={STROKE} strokeWidth={1.5} strokeLinecap="round" opacity={0.5} />
      <path d="M12 30 Q12 26 16 26 H48 Q52 26 52 30 V36 Q52 40 48 40 H16 Q12 40 12 36 Z" fill="#F0CFA4" stroke={STROKE} strokeWidth={2.5} />
      <path d="M12 34 H52 V36 Q52 40 48 40 H16 Q12 40 12 36 Z" fill="#B4824F" opacity={0.45} />
      <rect x={20} y={27} width={24} height={6} rx={3} fill="var(--primary, #FF9EC0)" opacity={0.85} />
    </g>
  ),
  vase: (
    <g>
      <path d="M24 10 H40 V18 Q50 24 50 40 Q50 58 32 58 Q14 58 14 40 Q14 24 24 18 Z" fill="#9FC9F0" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M42 26 Q50 36 46 50 Q42 56 34 57 Q46 50 44 34 Z" fill="#5E8FC4" opacity={0.45} />
      <path d="M20 30 Q22 24 27 21" fill="none" stroke={HL} strokeOpacity={0.75} strokeWidth={3} strokeLinecap="round" />
      <rect x={22} y={6} width={20} height={6} rx={3} fill="#C2DDF6" stroke={STROKE} strokeWidth={2.5} />
      <path d="M17 40 Q32 46 47 40" fill="none" stroke="#FFF" strokeOpacity={0.7} strokeWidth={2.5} strokeDasharray="1 5" strokeLinecap="round" />
    </g>
  ),
  // ---- 余额小徽章 ----
  coin: (
    <g>
      <circle cx={32} cy={34} r={26} fill="#D99A1C" stroke={STROKE} strokeWidth={2.5} />
      <circle cx={32} cy={30} r={26} fill="#FFD66B" stroke={STROKE} strokeWidth={2.5} />
      <circle cx={32} cy={30} r={18} fill="none" stroke="#E8B238" strokeWidth={3} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={32} cy={23} rx={4} ry={6} fill="#F2B83A" transform={`rotate(${a} 32 30)`} />
      ))}
      <circle cx={32} cy={30} r={4} fill="#FFF3C4" />
      <path d="M14 22 Q20 10 32 8" fill="none" stroke={HL} strokeOpacity={0.8} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  ),
  drop: (
    <g>
      <path d="M32 4 Q52 28 52 40 Q52 60 32 60 Q12 60 12 40 Q12 28 32 4 Z" fill="#7CC8F8" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M44 34 Q48 48 38 56 Q50 52 50 40 Z" fill="#3D9FDC" opacity={0.5} />
      <path d="M22 38 Q22 28 30 18" fill="none" stroke={HL} strokeOpacity={0.85} strokeWidth={4} strokeLinecap="round" />
      <circle cx={24} cy={46} r={2.5} fill={HL} opacity={0.8} />
    </g>
  ),
  'rainbow-flower': (
    <g>
      <path d="M32 60 V36" stroke="#3FAE86" strokeWidth={4} strokeLinecap="round" />
      {['#FF7A7A', '#FFB86B', '#FFE16B', '#7ED7B5', '#7CC8F8', '#B79CED'].map((c, i) => (
        <ellipse key={c} cx={32} cy={14} rx={7} ry={13} fill={c} stroke={STROKE} strokeWidth={2} transform={`rotate(${i * 60} 32 26)`} />
      ))}
      <circle cx={32} cy={26} r={10} fill="#FFF3C4" stroke={STROKE} strokeWidth={2.5} />
      <Face cx={32} cy={25} s={0.55} />
    </g>
  ),
  'book-flower': (
    <g>
      <path d="M32 60 V38" stroke="#3FAE86" strokeWidth={4} strokeLinecap="round" />
      <path d="M8 18 Q20 12 32 20 Q44 12 56 18 V40 Q44 34 32 42 Q20 34 8 40 Z" fill="#FFF" stroke={STROKE} strokeWidth={3} strokeLinejoin="round" />
      <path d="M32 20 V42" stroke={STROKE} strokeWidth={2.5} />
      <Face cx={32} cy={30} s={0.6} />
    </g>
  ),
  'note-flower': (
    <g>
      <path d="M32 60 V36" stroke="#3FAE86" strokeWidth={4} strokeLinecap="round" />
      <circle cx={32} cy={26} r={18} fill="#B79CED" stroke={STROKE} strokeWidth={3} />
      <path d="M28 34 V16 L40 13 V30" fill="none" stroke="#FFF" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={25} cy={34} r={4} fill="#FFF" />
      <circle cx={37} cy={30} r={4} fill="#FFF" />
    </g>
  ),
  'star-tree': (
    <g>
      <rect x={28} y={40} width={8} height={20} rx={3} fill="#C99A6B" stroke={STROKE} strokeWidth={2.5} />
      <path d="M32 4 L40 20 L58 22 L44 34 L48 52 L32 43 L16 52 L20 34 L6 22 L24 20 Z" fill="#FFD66B" stroke={STROKE} strokeWidth={3} strokeLinejoin="round" />
      <Face cx={32} cy={28} s={0.7} />
    </g>
  ),
  'crystal-lotus': (
    <g>
      <ellipse cx={32} cy={52} rx={24} ry={7} fill="#7CC8F8" stroke={STROKE} strokeWidth={2.5} />
      <path d="M32 14 L40 34 L32 48 L24 34 Z" fill="#E6F6FF" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M18 26 L32 48 L14 42 Z M46 26 L32 48 L50 42 Z" fill="#CDEBFF" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <Face cx={32} cy={34} s={0.5} />
    </g>
  ),
  path: (
    <g>
      <rect x={2} y={4} width={60} height={56} rx={16} fill="#D9C3A4" opacity={0.75} />
      {[[18, 18, 12, 9], [44, 16, 11, 8], [30, 36, 13, 9], [14, 50, 10, 7], [48, 46, 11, 8]].map(([cx, cy, rx, ry]) => (
        <g key={`${cx}-${cy}`}>
          <ellipse cx={cx} cy={cy + 2.5} rx={rx} ry={ry} fill="#BFAE9F" />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#EFE7DC" stroke="#A8957F" strokeWidth={1.5} />
          <ellipse cx={cx - rx * 0.35} cy={cy - ry * 0.35} rx={rx * 0.35} ry={ry * 0.25} fill="#FFF" opacity={0.7} />
        </g>
      ))}
    </g>
  ),
  scarecrow: (
    <g>
      <path d="M32 26 V60 M12 34 H52" stroke="#A0703F" strokeWidth={5} strokeLinecap="round" />
      <circle cx={32} cy={20} r={11} fill="#FFE2A8" stroke={STROKE} strokeWidth={2.5} />
      <path d="M16 12 H48 L40 4 H24 Z" fill="#E85A8F" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <Face cx={32} cy={20} s={0.55} />
    </g>
  ),
  arch: (
    <g>
      <path d="M8 60 V30 A24 24 0 0 1 56 30 V60" fill="none" stroke="#7ED7B5" strokeWidth={7} strokeLinecap="round" />
      {[[10, 34], [18, 16], [32, 8], [46, 16], [54, 34]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill="#FF9EC0" stroke={STROKE} strokeWidth={2} />
      ))}
    </g>
  ),
  pond: (
    <g>
      <ellipse cx={32} cy={34} rx={28} ry={20} fill="#7CC8F8" stroke={STROKE} strokeWidth={3} />
      <ellipse cx={24} cy={30} rx={8} ry={3} fill="#CDEBFF" />
    </g>
  ),
  swing: (
    <g>
      <path d="M8 60 L16 6 H48 L56 60" fill="none" stroke="#A0703F" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 8 V44 M40 8 V44" stroke={STROKE} strokeWidth={2} />
      <rect x={20} y={42} width={24} height={6} rx={3} fill="#FF9EC0" stroke={STROKE} strokeWidth={2.5} />
    </g>
  ),
  'golden-swing': (
    <g>
      <path d="M8 60 L16 6 H48 L56 60" fill="none" stroke="#E0A92A" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 8 V44 M40 8 V44" stroke={STROKE} strokeWidth={2} />
      <rect x={20} y={42} width={24} height={6} rx={3} fill="#FFD66B" stroke={STROKE} strokeWidth={2.5} />
    </g>
  ),
  'plum-pot': (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 44 Q30 32 22 26 Q16 22 14 12 M29 34 Q38 30 42 20 Q44 14 52 10 M24 28 Q26 18 32 12" fill="none" stroke={STROKE} strokeWidth={6.5} />
      <path d="M32 44 Q30 32 22 26 Q16 22 14 12 M29 34 Q38 30 42 20 Q44 14 52 10 M24 28 Q26 18 32 12" fill="none" stroke="#8A5F45" strokeWidth={3} />
      {[[14, 12], [32, 11], [52, 11], [42, 22], [21, 25], [35, 31]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={5.6} fill={i % 2 ? '#FF9EC0' : '#F0688E'} stroke={STROKE} strokeWidth={1.8} />
          <circle cx={x} cy={y} r={1.8} fill="#FFD66B" />
        </g>
      ))}
      <path d="M16 42 H48 L44 60 H20 Z" fill="#7CB8D8" stroke={STROKE} strokeWidth={2.5} />
      <path d="M13 40 H51 V46 H13 Z" fill="#9FD0E8" stroke={STROKE} strokeWidth={2.5} />
      <Face cx={32} cy={52} s={0.55} />
    </g>
  ),
  'ice-lantern': (
    <g strokeLinejoin="round">
      <path d="M18 56 L14 24 L32 8 L50 24 L46 56 Z" fill="#BFE9FA" stroke={STROKE} strokeWidth={2.8} />
      <path d="M14 24 H50 M32 8 L26 24 L28 56 M32 8 L38 24 L36 56" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeOpacity={0.9} />
      <circle cx={32} cy={38} r={11} fill="#FFE9A6" opacity={0.75} />
      <path d="M32 30 Q39 38 36 43 Q32 47 28 43 Q25 38 32 30 Z" fill="#FFB84D" stroke={STROKE} strokeWidth={2} />
      <rect x={13} y={55} width={38} height={6} rx={3} fill="#E9F7FD" stroke={STROKE} strokeWidth={2.5} />
    </g>
  ),
  igloo: (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M4 56 A28 34 0 0 1 60 56 Z" fill="#EAF6FC" stroke={STROKE} strokeWidth={3} />
      <path d="M8 42 H56 M15 30 H49 M32 22 V30 M20 30 V42 M44 30 V42 M12 42 V56 M52 42 V56" fill="none" stroke="#A9CFE2" strokeWidth={2.4} />
      <path d="M19 57 V46 A13 13 0 0 1 45 46 V57 Z" fill="#CFE8F4" stroke={STROKE} strokeWidth={2.8} />
      <path d="M25 57 V48 A7 7 0 0 1 39 48 V57 Z" fill="#6E86A8" stroke={STROKE} strokeWidth={2.2} />
      <path d="M14 34 Q18 27 25 24" fill="none" stroke="#FFF" strokeWidth={3.5} />
    </g>
  ),
  fu: (
    <g>
      <path d="M32 50 V62" stroke="#A0703F" strokeWidth={5} strokeLinecap="round" />
      <path d="M32 4 L58 30 L32 56 L6 30 Z" fill="#D9383A" stroke={STROKE} strokeWidth={3} strokeLinejoin="round" />
      <path d="M32 11 L51 30 L32 49 L13 30 Z" fill="none" stroke="#FFD66B" strokeWidth={2} strokeLinejoin="round" />
      <text x={32} y={38.5} textAnchor="middle" fontSize={23} fontWeight={700} fill="#FFD66B" fontFamily="'ZCOOL KuaiLe','PingFang SC',sans-serif">福</text>
    </g>
  ),
  couplets: (
    <g strokeLinejoin="round" fontFamily="'ZCOOL KuaiLe','PingFang SC',sans-serif" fontWeight={700} fill="#FFD66B" textAnchor="middle">
      <path d="M12 18 V61 M52 18 V61" stroke="#A0703F" strokeWidth={5} strokeLinecap="round" />
      <rect x={10} y={4} width={44} height={13} rx={2.5} fill="#D9383A" stroke={STROKE} strokeWidth={2.5} />
      <rect x={4} y={20} width={16} height={36} rx={2.5} fill="#D9383A" stroke={STROKE} strokeWidth={2.5} />
      <rect x={44} y={20} width={16} height={36} rx={2.5} fill="#D9383A" stroke={STROKE} strokeWidth={2.5} />
      <text x={32} y={14} fontSize={9.5}>新年快乐</text>
      {['春', '风', '到'].map((c, i) => <text key={c} x={52} y={30.5 + i * 11} fontSize={10}>{c}</text>)}
      {['百', '花', '开'].map((c, i) => <text key={c} x={12} y={30.5 + i * 11} fontSize={10}>{c}</text>)}
    </g>
  ),
  fireworks: (
    <g strokeLinecap="round" strokeLinejoin="round">
      {[[32, 16, '#FFD66B'], [14, 22, '#FF9EC0'], [50, 22, '#7CC8F8']].map(([x, y, c], i) => (
        <g key={i} stroke={c as string} strokeWidth={3}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d={i ? 'M0 -4 V-8' : 'M0 -6 V-12'} transform={`translate(${x} ${y}) rotate(${a})`} />
          ))}
        </g>
      ))}
      <path d="M32 40 V24" stroke="#FFB84D" strokeWidth={2.5} strokeDasharray="1 5" />
      <path d="M12 40 H52 V60 H12 Z" fill="#D9383A" stroke={STROKE} strokeWidth={3} />
      <path d="M10 38 H54 V44 H10 Z" fill="#FFD66B" stroke={STROKE} strokeWidth={2.5} />
      <Face cx={32} cy={51} s={0.65} />
    </g>
  ),
  'lion-dance': (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M36 26 Q58 22 59 42 L58 54 H36 Z" fill="#F7B733" stroke={STROKE} strokeWidth={2.8} />
      <path d="M40 34 Q50 30 57 36 M40 43 Q50 39 58 45" fill="none" stroke="#E5484D" strokeWidth={3.5} />
      <path d="M41 54 V60 M53 54 V60 M16 54 V60 M28 54 V60" stroke={STROKE} strokeWidth={6.5} />
      <path d="M41 54 V59 M53 54 V59 M16 54 V59 M28 54 V59" stroke="#E5484D" strokeWidth={3} />
      <circle cx={23} cy={35} r={20} fill="#FFF3DC" stroke={STROKE} strokeWidth={2.5} strokeDasharray="7 4" />
      <circle cx={23} cy={35} r={16} fill="#E5484D" stroke={STROKE} strokeWidth={2.8} />
      <circle cx={23} cy={18} r={4.5} fill="#FFD66B" stroke={STROKE} strokeWidth={2.2} />
      {[16, 30].map((x) => (
        <g key={x}>
          <circle cx={x} cy={31} r={5.4} fill="#FFF" stroke={STROKE} strokeWidth={2} />
          <circle cx={x} cy={32} r={2.4} fill={STROKE} />
        </g>
      ))}
      <path d="M13 41 Q23 52 33 41 Z" fill="#FFF3DC" stroke={STROKE} strokeWidth={2.4} />
      <circle cx={23} cy={38} r={2.6} fill="#FFD66B" stroke={STROKE} strokeWidth={1.8} />
    </g>
  ),
  'candy-cane': (
    <g fill="none" strokeLinecap="round">
      <path d="M26 58 V22 A11 11 0 0 1 48 22 V26" stroke={STROKE} strokeWidth={15} />
      <path d="M26 58 V22 A11 11 0 0 1 48 22 V26" stroke="#FFF8F0" strokeWidth={10} />
      <path d="M26 58 V22 A11 11 0 0 1 48 22 V26" stroke="#E5484D" strokeWidth={10} strokeDasharray="7 8" strokeLinecap="butt" />
      <path d="M26 44 L14 38 M26 44 L16 52" stroke={STROKE} strokeWidth={10} />
      <path d="M26 44 L14 38 M26 44 L16 52" stroke="#5DB075" strokeWidth={5.5} />
      <circle cx={26} cy={44} r={5} fill="#FFD66B" stroke={STROKE} strokeWidth={2.5} />
    </g>
  ),
  gingerbread: (
    <g>
      <path d="M22 40 L18 56 M42 40 L46 56 M20 36 L8 30 M44 36 L56 30" stroke={STROKE} strokeWidth={15} strokeLinecap="round" />
      <ellipse cx={32} cy={40} rx={14} ry={13} fill="#D08A4E" stroke={STROKE} strokeWidth={2.5} />
      <path d="M22 40 L18 56 M42 40 L46 56 M20 36 L8 30 M44 36 L56 30" stroke="#D08A4E" strokeWidth={10} strokeLinecap="round" />
      <circle cx={32} cy={17} r={14} fill="#D08A4E" stroke={STROKE} strokeWidth={2.5} />
      <path d="M22 10 Q26 6 31 6" fill="none" stroke="#FFF" strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" />
      <Face cx={32} cy={17} s={0.8} />
      <path d="M28 22 Q32 26 36 22" fill="none" stroke={STROKE} strokeWidth={2} strokeLinecap="round" />
      <path d="M10 27 L7 34 M54 27 L57 34 M14 53 L22 55 M50 53 L42 55" stroke="#FFF8F0" strokeWidth={3} strokeLinecap="round" />
      <circle cx={32} cy={36} r={2.8} fill="#E5484D" />
      <circle cx={32} cy={45} r={2.8} fill="#5DB075" />
    </g>
  ),
  'star-lamp': (
    <g>
      <path d="M32 60 V24" stroke={STROKE} strokeWidth={4} strokeLinecap="round" />
      <path d="M32 4 L37 14 L48 15 L40 22 L42 33 L32 28 L22 33 L24 22 L16 15 L27 14 Z" fill="#FFD66B" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  ),
  rug: (
    <g>
      <ellipse cx={32} cy={36} rx={30} ry={22} fill="#D86E98" />
      <ellipse cx={32} cy={33} rx={30} ry={22} fill="#FFB5CF" stroke={STROKE} strokeWidth={2} />
      <ellipse cx={32} cy={33} rx={23} ry={16} fill="none" stroke="#FFF" strokeWidth={2.5} strokeDasharray="4 4" />
      <ellipse cx={32} cy={33} rx={12} ry={8} fill="#FFE6EF" />
      <path d="M12 24 Q20 14 32 12" fill="none" stroke="#FFF" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
    </g>
  ),
  desk: (
    <g>
      <rect x={4} y={20} width={56} height={10} rx={4} fill="#D9A877" stroke={STROKE} strokeWidth={2.5} />
      <path d="M10 30 V56 M54 30 V56" stroke={STROKE} strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  'floor-wood': <rect x={4} y={4} width={56} height={56} rx={12} fill="#E3B98C" stroke="#B98A5E" strokeWidth={3} />,
  'floor-tile': <rect x={4} y={4} width={56} height={56} rx={12} fill="#F5F1EC" stroke="#D9D3DC" strokeWidth={3} />,
  'wall-default': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#FFE6EF" stroke="#FF9EC0" strokeWidth={3} />
      <path d="M20 8 V56 M32 8 V56 M44 8 V56" stroke="#FFC4D8" strokeWidth={3} />
    </g>
  ),
  'wall-pink': <rect x={4} y={4} width={56} height={56} rx={12} fill="#FFE6EF" stroke="#FF9EC0" strokeWidth={3} />,
  'wall-green': <rect x={4} y={4} width={56} height={56} rx={12} fill="#E3F7EF" stroke="#7ED7B5" strokeWidth={3} />,
  'wall-stars': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#4B3D7A" stroke="#B79CED" strokeWidth={3} />
      <circle cx={18} cy={20} r={2.5} fill="#FFD66B" />
      <circle cx={42} cy={16} r={2} fill="#FFF" />
      <circle cx={34} cy={40} r={2.5} fill="#FFD66B" />
    </g>
  ),
  // ---- 新房间的墙地小样 ----
  'wall-kitchen': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#FFF8EC" stroke="#DECEBE" strokeWidth={3} />
      <path d="M6 20 H58 M6 34 H58 M6 48 H58 M22 6 V20 M42 20 V34 M22 34 V48 M42 48 V58" stroke="#DECEBE" strokeWidth={2} />
    </g>
  ),
  'floor-checker': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#FFFAF3" stroke="#E58C8C" strokeWidth={3} />
      <path d="M6 6 H32 V32 H6 Z M32 32 H58 V58 H32 Z" fill="#F2A3A3" />
    </g>
  ),
  'wall-bath': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#CFEAF8" stroke="#8FC6E6" strokeWidth={3} />
      <path d="M6 22 H58 M6 40 H58 M22 6 V58 M42 6 V58" stroke="#FFF" strokeWidth={2.5} />
    </g>
  ),
  'floor-bath': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#BFECCF" stroke="#7ED7B5" strokeWidth={3} />
      <path d="M6 18 H58 M6 32 H58 M6 46 H58 M18 6 V58 M32 6 V58 M46 6 V58" stroke="#FFF" strokeWidth={2} />
    </g>
  ),
  'wall-attic': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#E7C39A" stroke="#B4824F" strokeWidth={3} />
      <path d="M20 6 V58 M34 6 V58 M48 6 V58" stroke="#B4824F" strokeWidth={2.5} opacity={0.6} />
    </g>
  ),
  'wall-cloud': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#BFE3FB" stroke="#8FC6E6" strokeWidth={3} />
      <path d="M14 30 Q14 22 22 23 Q25 16 33 19 Q41 17 42 25 Q50 26 48 32 Z" fill="#FFF" />
      <path d="M30 48 Q30 43 36 44 Q39 39 45 42 Q51 42 50 48 Z" fill="#FFF" />
    </g>
  ),
  'floor-carpet': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#C9B4EF" stroke="#9F86D8" strokeWidth={3} />
      {[14, 28, 42].flatMap((x) => [16, 30, 44].map((y) => <circle key={`${x}-${y}`} cx={x + 4} cy={y} r={2.5} fill="#FFF" opacity={0.5} />))}
    </g>
  ),
  'wall-rainbow': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#E6DBFF" stroke="#B79CED" strokeWidth={3} />
      {['#FFD6E4', '#FFE8C7', '#FFF6BF', '#D9F5D6', '#D4ECFF'].map((c, i) => <rect key={c} x={6} y={6 + i * 9} width={52} height={9} fill={c} />)}
    </g>
  ),
  'floor-night': (
    <g>
      <rect x={4} y={4} width={56} height={56} rx={12} fill="#3B3168" stroke="#B79CED" strokeWidth={3} />
      <circle cx={18} cy={18} r={2.5} fill="#FFD66B" />
      <circle cx={44} cy={30} r={2} fill="#FFF" />
      <circle cx={26} cy={46} r={2.5} fill="#FFD66B" />
    </g>
  ),
  // ---- 厨房 ----
  fridge: (
    <g>
      <rect x={14} y={4} width={36} height={56} rx={8} fill="#E8F6FF" stroke={STROKE} strokeWidth={2.5} />
      <path d="M14 24 H50" stroke={STROKE} strokeWidth={2.5} />
      <rect x={42} y={10} width={3.5} height={9} rx={1.75} fill={STROKE} />
      <rect x={42} y={30} width={3.5} height={12} rx={1.75} fill={STROKE} />
      <path d="M19 9 Q19 7 22 7" fill="none" stroke={HL} strokeWidth={3} strokeLinecap="round" />
      <circle cx={24} cy={14} r={3} fill="#FF9EC0" />
      <rect x={20} y={34} width={9} height={7} rx={2} fill="#FFD66B" transform="rotate(-8 24 37)" />
      <Face cx={32} cy={50} s={0.5} />
    </g>
  ),
  oven: (
    <g>
      <rect x={8} y={10} width={48} height={48} rx={8} fill="#FFB5CF" stroke={STROKE} strokeWidth={2.5} />
      <rect x={8} y={10} width={48} height={11} rx={6} fill="#FFE6EF" stroke={STROKE} strokeWidth={2.5} />
      {[18, 30, 42].map((x) => <circle key={x} cx={x} cy={15.5} r={2.6} fill="#FFF" stroke={STROKE} strokeWidth={1.5} />)}
      <rect x={14} y={27} width={36} height={24} rx={5} fill="#FFC56B" stroke={STROKE} strokeWidth={2.5} />
      <rect x={14} y={27} width={36} height={24} rx={5} fill="url(#oven-glow)" />
      <path d="M20 31 Q26 29 30 30" fill="none" stroke={HL} strokeOpacity={0.7} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M22 45 H42" stroke="#B4824F" strokeWidth={2} />
      <defs>
        <radialGradient id="oven-glow"><stop offset="0" stopColor="#FFF3C4" stopOpacity={0.9} /><stop offset="1" stopColor="#FF9E5A" stopOpacity={0.2} /></radialGradient>
      </defs>
    </g>
  ),
}

/** 宽物件（2 × 1）用 128 × 64 的画布 */
const WIDE: Record<string, ReactNode> = {
  dining: (
    <g>
      <path d="M22 34 V58 M106 34 V58" stroke={STROKE} strokeWidth={4.5} strokeLinecap="round" />
      <rect x={8} y={24} width={112} height={12} rx={5} fill="#D9A877" stroke={STROKE} strokeWidth={2.5} />
      <path d="M14 24 H114 V40 Q104 46 94 40 Q84 46 74 40 Q64 46 54 40 Q44 46 34 40 Q24 46 14 40 Z" fill="#FFF" stroke={STROKE} strokeWidth={2} strokeLinejoin="round" />
      <path d="M14 30 H114" stroke="#FF9EC0" strokeWidth={3} strokeDasharray="6 6" />
      <ellipse cx={44} cy={21} rx={12} ry={4} fill="#FFF" stroke={STROKE} strokeWidth={2} />
      <ellipse cx={84} cy={21} rx={12} ry={4} fill="#FFF" stroke={STROKE} strokeWidth={2} />
      <circle cx={84} cy={17} r={4} fill="#FF6B6B" stroke={STROKE} strokeWidth={1.5} />
      <path d="M40 17 Q44 13 48 17" fill="#FFD66B" stroke={STROKE} strokeWidth={1.5} />
    </g>
  ),
  bathtub: (
    <g>
      <path d="M22 50 L18 60 M106 50 L110 60" stroke={STROKE} strokeWidth={4} strokeLinecap="round" />
      <path d="M8 26 H120 V36 Q120 54 98 54 H30 Q8 54 8 36 Z" fill="#FFFFFF" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M16 34 Q18 46 32 47" fill="none" stroke="#CFEAF8" strokeWidth={4} strokeLinecap="round" />
      <rect x={4} y={22} width={120} height={8} rx={4} fill="#8FD0FA" stroke={STROKE} strokeWidth={2.5} />
      {[[28, 18, 7], [42, 14, 9], [58, 18, 6], [74, 13, 9], [92, 17, 7], [104, 20, 5]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#FFF" stroke="#8FC6E6" strokeWidth={2} />
      ))}
      <path d="M112 22 V8 Q112 4 116 4 H120" fill="none" stroke={STROKE} strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  bed: (
    <g>
      {/* 床腿和侧面 */}
      <rect x={10} y={46} width={8} height={12} rx={3} fill="#B4824F" stroke={STROKE} strokeWidth={2.5} />
      <rect x={110} y={46} width={8} height={12} rx={3} fill="#B4824F" stroke={STROKE} strokeWidth={2.5} />
      {/* 床头板 */}
      <path d="M6 54 V18 Q6 8 18 8 H24 Q32 8 32 18 V54 Z" fill="#DDAA74" stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M11 20 Q11 13 18 13 H22" fill="none" stroke="#FFF" strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" />
      {/* 床垫 */}
      <rect x={28} y={30} width={94} height={20} rx={8} fill="#FFFDF8" stroke={STROKE} strokeWidth={2.5} />
      <rect x={28} y={42} width={94} height={8} rx={4} fill="#000" opacity={0.06} />
      {/* 被子（主题色） */}
      <path d="M58 28 H118 Q124 28 124 34 V44 Q124 50 118 50 H58 Z" style={{ fill: 'var(--primary)' }} stroke={STROKE} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M58 28 H118 Q124 28 124 34 V36 H58 Z" fill="#FFF" opacity={0.35} />
      <path d="M64 50 V28" stroke={STROKE} strokeWidth={2} opacity={0.5} />
      {[76, 92, 108].map((x) => <circle key={x} cx={x} cy={41} r={2.6} fill="#FFF" opacity={0.75} />)}
      {/* 枕头 */}
      <rect x={34} y={20} width={24} height={14} rx={7} fill="#FFF" stroke={STROKE} strokeWidth={2.5} />
      <path d="M38 24 Q44 22 50 23" fill="none" stroke="#E7DCEB" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  ),
}

export function SvgArt({ id, size = 40, style, fluid }: { id: string; size?: number; style?: CSSProperties; fluid?: boolean }) {
  const wide = WIDE[id]
  const w = fluid ? '100%' : wide ? size * 2 : size
  const h = fluid ? '100%' : size
  return (
    <svg width={w} height={h} viewBox={wide ? '0 0 128 64' : '0 0 64 64'} style={style} aria-hidden preserveAspectRatio="xMidYMax meet">
      {wide ?? ART[id] ?? <circle cx={32} cy={32} r={20} fill="#FFE6EF" stroke={STROKE} strokeWidth={3} />}
    </svg>
  )
}
