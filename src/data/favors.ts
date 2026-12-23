// 小动物的心愿：来过的小动物会请她帮个小忙。
// 只写花园和小屋里的事——不写画画、唱歌（那是她自己喜欢的，不挂奖励），也不写现实任务。
// 不过期、不发金币；完成了得一颗友情爱心。
import type { ThingMatcher } from './combos'
import { FLOWER_IDS, FRUIT_TREE_IDS, VEGGIE_IDS } from './plants'

export type FavorRule =
  /** 从背包送收获物，ids 里哪种都行 */
  | { kind: 'gift'; ids: string[]; count: number }
  /** 种出来、现在长成了的有几株 */
  | { kind: 'grow'; ids: string[]; count: number }
  /** 花园里两样东西挨着放（和相邻组合同一套规则） */
  | { kind: 'near'; a: ThingMatcher; b: ThingMatcher }
  /** 小屋里摆着某样家具 */
  | { kind: 'has'; ids: string[] }
  /** 花瓶里插着花 */
  | { kind: 'vase' }

export interface FavorDef {
  id: string
  /** 哪位小动物的心愿（data/visitors 的 id） */
  visitor: string
  icon: string
  /** 小动物说的话 */
  say: string
  /** 要做什么，一句话 */
  how: string
  thanks: string
  rule: FavorRule
}

const BLOOMING: ThingMatcher = { ids: FLOWER_IDS, mature: true, label: '开花的花' }
const VEGGIES: ThingMatcher = { ids: VEGGIE_IDS, label: '蔬菜' }
const thing = (id: string, label: string): ThingMatcher => ({ ids: [id], label })

/** 每位小动物 3 个，按顺序许 */
export const FAVORS: FavorDef[] = [
  { id: 'butterfly-daisy', visitor: 'butterfly', icon: '🌼', say: '雏菊的味道甜甜的，可以送我两朵吗？', how: '送 2 朵雏菊', thanks: '好香呀，我要带回去给朋友闻一闻！', rule: { kind: 'gift', ids: ['harvest-daisy'], count: 2 } },
  { id: 'butterfly-bench', visitor: 'butterfly', icon: '🪑', say: '我想停在长椅上看花。', how: '把长椅放到开花的花旁边', thanks: '坐在这里看花，真舒服！', rule: { kind: 'near', a: thing('out-bench', '长椅'), b: BLOOMING } },
  { id: 'butterfly-tulip', visitor: 'butterfly', icon: '🌷', say: '我想看三朵郁金香一起开！', how: '种出 3 朵开花的郁金香', thanks: '哇，三朵一起开，像在开舞会！', rule: { kind: 'grow', ids: ['seed-tulip'], count: 3 } },

  { id: 'bird-sunflower', visitor: 'bird', icon: '🌻', say: '叽叽！我想尝尝葵花籽。', how: '送 1 朵向日葵', thanks: '叽叽叽！又香又脆！', rule: { kind: 'gift', ids: ['harvest-sunflower'], count: 1 } },
  { id: 'bird-view', visitor: 'bird', icon: '🏠', say: '要是鸟屋旁边就有花，该多好呀。', how: '把鸟屋放到开花的花旁边', thanks: '一出门就能看到花啦！', rule: { kind: 'near', a: thing('out-birdhouse', '鸟屋'), b: BLOOMING } },
  { id: 'bird-strawberry', visitor: 'bird', icon: '🍓', say: '红红的草莓，我想吃两颗。', how: '送 2 颗草莓', thanks: '酸酸甜甜，我要唱一整天！', rule: { kind: 'gift', ids: ['harvest-strawberry'], count: 2 } },

  { id: 'bee-hyacinth', visitor: 'bee', icon: '🪻', say: '嗡嗡，我想采风信子的蜜。', how: '种出 2 朵开花的风信子', thanks: '紫色的花蜜，最好喝了！', rule: { kind: 'grow', ids: ['seed-hyacinth'], count: 2 } },
  { id: 'bee-hibiscus', visitor: 'bee', icon: '🌺', say: '可以送我一朵扶桑花当小伞吗？', how: '送 1 朵扶桑花', thanks: '下雨也不怕啦，嗡嗡！', rule: { kind: 'gift', ids: ['harvest-hibiscus'], count: 1 } },
  { id: 'bee-rose', visitor: 'bee', icon: '🌹', say: '我想和玫瑰做邻居。', how: '把蜂箱放到开花的玫瑰旁边', thanks: '玫瑰蜜做好了，第一个想到你！', rule: { kind: 'near', a: thing('out-beehive', '蜂箱'), b: { ids: ['seed-rose'], mature: true, label: '开花的玫瑰' } } },

  { id: 'ladybug-tomato', visitor: 'ladybug', icon: '🍅', say: '番茄和我一样红！送我一个好吗？', how: '送 1 个番茄', thanks: '看，我们俩像不像双胞胎？', rule: { kind: 'gift', ids: ['harvest-tomato'], count: 1 } },
  { id: 'ladybug-rock', visitor: 'ladybug', icon: '🪨', say: '我想在菜地旁边的石头上晒太阳。', how: '把石头放到蔬菜旁边', thanks: '石头暖暖的，好舒服。', rule: { kind: 'near', a: thing('out-rock', '石头'), b: VEGGIES } },
  { id: 'ladybug-corn', visitor: 'ladybug', icon: '🌽', say: '玉米高高的，我想爬上去看风景。', how: '种出 2 株成熟的玉米', thanks: '我看到整个花园啦！', rule: { kind: 'grow', ids: ['seed-corn'], count: 2 } },

  { id: 'rabbit-carrot', visitor: 'rabbit', icon: '🥕', say: '我想吃胡萝卜，两根就够啦！', how: '送 2 根胡萝卜', thanks: '咔嚓咔嚓，太好吃了！', rule: { kind: 'gift', ids: ['harvest-carrot'], count: 2 } },
  { id: 'rabbit-fence', visitor: 'rabbit', icon: '🪵', say: '菜地边上有木栅栏，我就知道从哪儿进门。', how: '把木栅栏放到蔬菜旁边', thanks: '我会乖乖从门口进来的！', rule: { kind: 'near', a: thing('out-fence', '木栅栏'), b: VEGGIES } },
  { id: 'rabbit-strawberry', visitor: 'rabbit', icon: '🍓', say: '我想看好多红红的草莓。', how: '种出 3 株成熟的草莓', thanks: '一颗、两颗、三颗！真好看。', rule: { kind: 'grow', ids: ['seed-strawberry'], count: 3 } },

  { id: 'frog-rock', visitor: 'frog', icon: '🪨', say: '呱！我想从石头上跳进池塘。', how: '把石头放到池塘旁边', thanks: '扑通！水花好大！', rule: { kind: 'near', a: thing('out-rock', '石头'), b: thing('out-pond', '池塘') } },
  { id: 'frog-watermelon', visitor: 'frog', icon: '🍉', say: '呱呱，好想吃一口凉凉的西瓜。', how: '送 1 个西瓜', thanks: '呱！从头凉到脚！', rule: { kind: 'gift', ids: ['harvest-watermelon'], count: 1 } },
  { id: 'frog-lotus', visitor: 'frog', icon: '🪷', say: '池塘里要是开一朵莲花就好啦。', how: '在池塘里种出莲花', thanks: '我可以坐在荷叶上啦，呱！', rule: { kind: 'grow', ids: ['seed-lotus', 'seed-crystal-lotus'], count: 1 } },

  { id: 'squirrel-corn', visitor: 'squirrel', icon: '🌽', say: '我在存好吃的，可以送我一根玉米吗？', how: '送 1 根玉米', thanks: '放进树洞里，慢慢吃！', rule: { kind: 'gift', ids: ['harvest-corn'], count: 1 } },
  { id: 'squirrel-picnic', visitor: 'squirrel', icon: '🧺', say: '我想在果树下面野餐。', how: '把野餐篮放到果树旁边', thanks: '果子掉下来，正好掉进篮子里！', rule: { kind: 'near', a: thing('out-picnic', '野餐篮'), b: { ids: FRUIT_TREE_IDS, label: '果树' } } },
  { id: 'squirrel-fruit', visitor: 'squirrel', icon: '🍎', say: '树上的果子，可以送我两个吗？', how: '送 2 个苹果、橘子或桃子', thanks: '我抱得动，两个都抱得动！', rule: { kind: 'gift', ids: FRUIT_TREE_IDS.map((id) => id.replace('seed-', 'harvest-')), count: 2 } },

  { id: 'hedgehog-lamp', visitor: 'hedgehog', icon: '💡', say: '我晚上才出来散步，长椅边有盏灯就好了。', how: '把路灯放到长椅旁边', thanks: '亮亮的，我不会撞到长椅啦。', rule: { kind: 'near', a: thing('out-street-lamp', '路灯'), b: thing('out-bench', '长椅') } },
  { id: 'hedgehog-pumpkin', visitor: 'hedgehog', icon: '🎃', say: '我想看圆圆的大南瓜。', how: '种出 1 个成熟的南瓜', thanks: '比我还圆！', rule: { kind: 'grow', ids: ['seed-pumpkin'], count: 1 } },
  { id: 'hedgehog-tomato', visitor: 'hedgehog', icon: '🍅', say: '我想背两个番茄回家。', how: '送 2 个番茄', thanks: '背好啦，一个也没掉！', rule: { kind: 'gift', ids: ['harvest-tomato'], count: 2 } },

  { id: 'cat-flower', visitor: 'cat', icon: '🏺', say: '喵～花瓶里有花，屋子就香香的。', how: '在小屋的花瓶里插一朵花', thanks: '喵，我要睡在花瓶旁边。', rule: { kind: 'vase' } },
  { id: 'cat-plant', visitor: 'cat', icon: '🪴', say: '我想要一盆绿绿的植物陪我。', how: '在小屋里种出 1 盆长大的盆栽', thanks: '喵～我保证不咬叶子。', rule: { kind: 'grow', ids: ['seed-cactus', 'seed-pothos', 'seed-bamboo', 'seed-mushroom'], count: 1 } },
  { id: 'cat-teddy', visitor: 'cat', icon: '🧸', say: '我想抱着软软的小熊打呼噜。', how: '在小屋里摆一个玩具熊', thanks: '呼噜呼噜……', rule: { kind: 'has', ids: ['in-teddy'] } },
]

export const favorById = (id: string): FavorDef | undefined => FAVORS.find((f) => f.id === id)
