import type { CatalogItem, RoomId } from './types'
import { ROOM_ITEMS } from './rooms'

type Row = [id: string, icon: string, name: string, wall: boolean, w: number, h: number, price: number, note?: string, starter?: boolean, room?: RoomId]

// 第 6.3 节室内家具
const ROWS: Row[] = [
  ['bed', 'svg:bed', '床', false, 2, 1, 0, undefined, true],
  ['chair', 'svg:chair', '椅子', false, 1, 1, 0, undefined, true],
  ['vase', 'svg:vase', '花瓶', false, 1, 1, 0, '可插收获的鲜花', true],
  ['teddy', '🧸', '玩具熊', false, 1, 1, 15],
  ['desk-lamp', '💡', '台灯', false, 1, 1, 15],
  ['radio', '📻', '收音机', false, 1, 1, 30],
  ['rug', 'svg:rug', '地毯', false, 2, 2, 30, 'CSS 绘制，可选颜色'],
  ['bookshelf', '📚', '书架', false, 1, 1, 35],
  ['desk', 'svg:desk', '书桌', false, 2, 1, 40],
  ['easel', '🎨', '画架', false, 1, 1, 40],
  ['sing-corner', '🎤', '唱歌角', false, 1, 1, 40, '点一下播放一小段音效'],
  ['guitar', '🎸', '吉他', false, 1, 1, 50],
  ['sofa', '🛋️', '沙发', false, 2, 1, 60, '吸引小猫'],
  ['fish-tank', '🐠', '鱼缸', false, 1, 1, 60, '里面有金鱼游动'],
  ['piano', '🎹', '钢琴', false, 2, 1, 150],
  ['painting', '🖼️', '挂画', true, 1, 1, 20],
  ['clock', '🕰️', '挂钟', true, 1, 1, 20, '显示真实时间'],
  ['mirror', '🪞', '镜子', true, 1, 1, 20],
  ['window', '🪟', '窗户', true, 1, 1, 25, '窗外能看到花园'],
  ['my-art', '🖼️', '我的画框', true, 1, 1, 10, '把你自己画的画拍下来，挂在墙上'],
  ['carousel', '🎠', '旋转木马音乐盒', false, 1, 1, 200, '点一下转起来，还会唱歌'],
]

/** 新房间的成套家具：哪个房间解锁了才能买，买了放哪个房间都行 */
const KITCHEN: Row[] = [
  ['bread', '🍞', '面包', false, 1, 1, 15],
  ['teapot', '🫖', '茶壶', false, 1, 1, 20],
  // 平底锅放在地上（灶台边），不挂墙：Yoyo 说挂墙上位置不对
  ['pan', '🍳', '平底锅', false, 1, 1, 20],
  ['cake', '🎂', '生日蛋糕', false, 1, 1, 50],
  ['fridge', 'svg:fridge', '冰箱', false, 1, 1, 60],
  ['dining', 'svg:dining', '餐桌', false, 2, 1, 80],
  ['oven', 'svg:oven', '烤箱', false, 1, 1, 250, '点一下“叮”，烤出小蛋糕'],
]
const BATH: Row[] = [
  ['soap', '🧼', '香皂', false, 1, 1, 10],
  ['toothbrush', '🪥', '牙刷杯', false, 1, 1, 10],
  ['duck', '🐤', '小黄鸭', false, 1, 1, 15],
  ['toilet', '🚽', '马桶', false, 1, 1, 30],
  ['shower', '🚿', '花洒', true, 1, 1, 40],
  ['bathtub', 'svg:bathtub', '泡泡浴缸', false, 2, 1, 250, '点一下冒泡泡'],
]
const ATTIC: Row[] = [
  ['kite', '🪁', '风筝', true, 1, 1, 25],
  ['moon-lamp', '🌙', '月亮灯', true, 1, 1, 30],
  ['planet', '🪐', '行星挂饰', true, 1, 1, 30],
  ['globe', '🌍', '地球仪', false, 1, 1, 40],
  ['rocket', '🚀', '小火箭', false, 1, 1, 60],
  ['tent-bed', '⛺', '帐篷床', false, 2, 2, 150],
  ['telescope', '🔭', '望远镜', false, 1, 1, 300, '点一下看看天上有什么'],
  ['crystal-ball', '🔮', '星空水晶球', false, 1, 1, 400, '点一下，满屋都是星星'],
]
const inRoom = (room: RoomId) => (r: Row): Row => [r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], room]

export const INDOOR: CatalogItem[] = [...ROWS, ...KITCHEN.map(inRoom('kitchen')), ...BATH.map(inRoom('bath')), ...ATTIC.map(inRoom('attic'))].map(([id, icon, name, wall, w, h, price, note, starter, room]) => ({
  id: `in-${id}`,
  kind: wall ? 'wall' : 'indoor',
  name,
  icon,
  price,
  size: [w, h],
  note,
  starter,
  room,
}))

export { ROOM_ITEMS }

export const STYLES: CatalogItem[] = [
  { id: 'wall-default', kind: 'wallStyle', name: '浅粉条纹', icon: 'svg:wall-default', price: 0, size: [1, 1], starter: true },
  { id: 'floor-wood', kind: 'floorStyle', name: '木地板', icon: 'svg:floor-wood', price: 0, size: [1, 1], starter: true },
  { id: 'floor-tile', kind: 'floorStyle', name: '浅色瓷砖', icon: 'svg:floor-tile', price: 20, size: [1, 1] },
  { id: 'wall-pink', kind: 'wallStyle', name: '粉色墙纸', icon: 'svg:wall-pink', price: 25, size: [1, 1] },
  { id: 'wall-green', kind: 'wallStyle', name: '草绿墙纸', icon: 'svg:wall-green', price: 25, size: [1, 1] },
  { id: 'wall-stars', kind: 'wallStyle', name: '星空墙纸', icon: 'svg:wall-stars', price: 40, size: [1, 1] },
  // 新房间自带的墙地（免费，哪个房间都能换）
  { id: 'wall-kitchen', kind: 'wallStyle', name: '奶白瓷砖墙', icon: 'svg:wall-kitchen', price: 0, size: [1, 1], starter: true },
  { id: 'floor-checker', kind: 'floorStyle', name: '红白格子地砖', icon: 'svg:floor-checker', price: 0, size: [1, 1], starter: true },
  { id: 'wall-bath', kind: 'wallStyle', name: '浅蓝瓷砖墙', icon: 'svg:wall-bath', price: 0, size: [1, 1], starter: true },
  { id: 'floor-bath', kind: 'floorStyle', name: '薄荷小方砖', icon: 'svg:floor-bath', price: 0, size: [1, 1], starter: true },
  { id: 'wall-attic', kind: 'wallStyle', name: '木板墙', icon: 'svg:wall-attic', price: 0, size: [1, 1], starter: true },
  { id: 'wall-cloud', kind: 'wallStyle', name: '云朵墙纸', icon: 'svg:wall-cloud', price: 40, size: [1, 1] },
  { id: 'floor-carpet', kind: 'floorStyle', name: '软绒地毯', icon: 'svg:floor-carpet', price: 40, size: [1, 1] },
  { id: 'wall-rainbow', kind: 'wallStyle', name: '彩虹墙纸', icon: 'svg:wall-rainbow', price: 60, size: [1, 1] },
  { id: 'floor-night', kind: 'floorStyle', name: '星空地板', icon: 'svg:floor-night', price: 60, size: [1, 1] },
]

/** 地面图块：其他物品可以叠放在上面 */
export const TILE_IDS = new Set(['out-path', 'in-rug'])

/** 墙纸和地板的 CSS 背景 */
export const STYLE_CSS: Record<string, string> = {
  'wall-default': 'repeating-linear-gradient(90deg, transparent 0 38px, rgba(255, 158, 192, 0.18) 38px 42px), #ffe6ef',
  'wall-pink': 'radial-gradient(circle at 20px 20px, #ffc4d8 0 5px, transparent 6px) 0 0 / 40px 40px, #ffe6ef',
  'wall-green': 'radial-gradient(circle at 20px 20px, #bfeccf 0 5px, transparent 6px) 0 0 / 40px 40px, #e3f7ef',
  'wall-stars': 'radial-gradient(circle at 12px 14px, #ffd66b 0 2.5px, transparent 3.5px) 0 0 / 46px 38px, radial-gradient(circle at 32px 28px, #fff 0 2px, transparent 3px) 0 0 / 46px 38px, #4b3d7a',
  'floor-wood': 'repeating-linear-gradient(0deg, transparent 0 46px, rgba(185, 138, 94, 0.35) 46px 48px), #e9c49b',
  'floor-tile': 'linear-gradient(90deg, rgba(217,211,220,.7) 2px, transparent 2px) 0 0 / 56px 56px, linear-gradient(0deg, rgba(217,211,220,.7) 2px, transparent 2px) 0 0 / 56px 56px, #f8f5f1',
  'wall-kitchen': 'linear-gradient(90deg, rgba(222,206,190,.8) 2px, transparent 2px) 0 0 / 48px 24px, linear-gradient(0deg, rgba(222,206,190,.8) 2px, transparent 2px) 0 0 / 48px 24px, #fff8ec',
  'floor-checker': 'conic-gradient(#f9d0d0 25%, #fffaf3 0 50%, #f9d0d0 0 75%, #fffaf3 0) 0 0 / 48px 48px',
  'wall-bath': 'linear-gradient(90deg, rgba(255,255,255,.8) 2px, transparent 2px) 0 0 / 36px 36px, linear-gradient(0deg, rgba(255,255,255,.8) 2px, transparent 2px) 0 0 / 36px 36px, #cfeaf8',
  'floor-bath': 'linear-gradient(90deg, rgba(255,255,255,.9) 2px, transparent 2px) 0 0 / 28px 28px, linear-gradient(0deg, rgba(255,255,255,.9) 2px, transparent 2px) 0 0 / 28px 28px, #bfeccf',
  'wall-attic': 'repeating-linear-gradient(90deg, transparent 0 54px, rgba(120, 78, 44, 0.35) 54px 57px), linear-gradient(180deg, #e7c39a, #d9ad80)',
  'wall-cloud': 'radial-gradient(18px 12px at 24px 22px, #fff 98%, transparent) 0 0 / 90px 64px, radial-gradient(14px 10px at 40px 20px, #fff 98%, transparent) 0 0 / 90px 64px, radial-gradient(16px 11px at 70px 50px, #fff 98%, transparent) 0 0 / 90px 64px, #bfe3fb',
  'floor-carpet': 'radial-gradient(circle at 6px 6px, rgba(255,255,255,.35) 0 2px, transparent 3px) 0 0 / 14px 14px, #c9b4ef',
  'wall-rainbow': 'linear-gradient(180deg, #ffd6e4 0 16%, #ffe8c7 16% 32%, #fff6bf 32% 48%, #d9f5d6 48% 64%, #d4ecff 64% 80%, #e6dbff 80%)',
  'floor-night': 'radial-gradient(circle at 10px 12px, #ffd66b 0 2px, transparent 3px) 0 0 / 52px 40px, radial-gradient(circle at 34px 30px, #fff 0 1.5px, transparent 2.5px) 0 0 / 52px 40px, #3b3168',
}
