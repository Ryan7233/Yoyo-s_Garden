import { create } from 'zustand'
import { db } from '../db/schema'
import type { ExerciseConfig } from '../db/schema'
import { syncProgress } from '../db/progress'
import { syncFavors } from '../db/favors'
import { storeMisplaced } from '../db/decorate'
import { ensureDayPlans } from '../db/plans'
import { topUpSpellWords } from '../db/spelling'
import type {
  RoomId,
  Child, DayPlan, Drawing, ExerciseRecord, HandRaise, InventoryItem, LedgerEntry, PlacedItem, PlantInstance, Plot, Settings, SpellSession, SpellWord, TaskDef, TaskRecord, Unlock, Wish,
} from '../data/types'
import { balanceOf, type Balance } from '../engine/ledger'
import { toTaskDay } from '../engine/taskDay'
import { DEFAULT_EXERCISES } from '../data/exercises'

export type Page = 'tasks' | 'shop' | 'bag' | 'codex'
export type SceneName = 'garden' | 'house'

interface State {
  loaded: boolean
  child: Child | null
  settings: Settings | null
  tasks: TaskDef[]
  /** 过去每天的任务配置快照（今天用 tasks） */
  dayPlans: DayPlan[]
  records: TaskRecord[]
  exercises: ExerciseConfig[]
  exerciseRecords: ExerciseRecord[]
  ledger: LedgerEntry[]
  plots: Plot[]
  plants: PlantInstance[]
  placed: PlacedItem[]
  inventory: InventoryItem[]
  unlocks: Unlock[]
  wish: Wish | null
  spellWords: SpellWord[]
  spellSessions: SpellSession[]
  handRaises: HandRaise[]
  /** 她拍下来的画（我的画框） */
  drawings: Drawing[]
  balance: Balance
  today: string

  /** 打开的面板（null 表示只看场景） */
  page: Page | null
  scene: SceneName
  /** 小屋里正在看的房间 */
  room: RoomId
  decorating: boolean
  parentOpen: boolean
  /** 打开的小动物心愿卡片（心愿 id） */
  favorId: string | null

  load: () => Promise<void>
  go: (page: Page | null) => void
  setScene: (scene: SceneName) => void
  setRoom: (room: RoomId) => void
  setDecorating: (on: boolean) => void
  setParentOpen: (open: boolean) => void
  openFavor: (id: string | null) => void
  tick: () => void
}

export const useStore = create<State>((set, get) => ({
  loaded: false,
  child: null,
  settings: null,
  tasks: [],
  dayPlans: [],
  records: [],
  exercises: [],
  exerciseRecords: [],
  ledger: [],
  plots: [],
  plants: [],
  placed: [],
  inventory: [],
  unlocks: [],
  wish: null,
  spellWords: [],
  spellSessions: [],
  handRaises: [],
  drawings: [],
  balance: { coin: 0, drop: 0 },
  today: toTaskDay(new Date()),
  page: null,
  scene: 'garden',
  room: 'bedroom',
  decorating: false,
  parentOpen: false,
  favorId: null,

  async load() {
    const child = (await db.children.toCollection().first()) ?? null
    if (!child) {
      set({ loaded: true, child: null, settings: (await db.settings.get('settings')) ?? null })
      return
    }
    const id = child.id
    // 解锁、访客首次来访、徽章、图鉴：每次读数据前先同步（幂等）
    try {
      await ensureDayPlans(id)
      await storeMisplaced(id)
      await syncProgress(id)
      await syncFavors(id)
      // 上学日自动补够今天的 3 个拼写新词
      await topUpSpellWords(id, toTaskDay(new Date()))
    } catch (e) {
      console.error(e)
    }
    // 同步会更新 settings.favors，所以在同步之后读
    const settings = (await db.settings.get('settings')) ?? null
    const [tasks, dayPlans, records, exercises, exerciseRecords, ledger, plots, plants, placed, inventory, unlocks, wish, spellWords, spellSessions, handRaises, drawings] = await Promise.all([
      db.tasks.where('childId').equals(id).sortBy('order'),
      db.dayPlans.where('childId').equals(id).toArray(),
      db.taskRecords.where('childId').equals(id).sortBy('createdAt'),
      db.exercises.where('childId').equals(id).toArray().then(sortExercises),
      db.exerciseRecords.where('childId').equals(id).sortBy('createdAt'),
      db.ledger.where('childId').equals(id).sortBy('at'),
      db.plots.where('childId').equals(id).toArray(),
      db.plants.where('childId').equals(id).toArray(),
      db.placed.where('childId').equals(id).toArray(),
      db.inventory.where('childId').equals(id).toArray(),
      db.unlocks.where('childId').equals(id).sortBy('at'),
      db.wishes.get(id),
      db.spellWords.where('childId').equals(id).sortBy('addedAt'),
      db.spellSessions.where('childId').equals(id).sortBy('at'),
      db.handRaises.where('childId').equals(id).sortBy('at'),
      db.drawings.where('childId').equals(id).sortBy('createdAt'),
    ])
    set({
      loaded: true, child, settings, tasks, dayPlans, records, exercises, exerciseRecords, ledger, plots, plants, placed, inventory, unlocks, wish: wish ?? null, spellWords, spellSessions, handRaises, drawings,
      balance: balanceOf(ledger),
      today: toTaskDay(new Date()),
    })
  },

  go(page) {
    set({ page })
  },
  setScene(scene) {
    set({ scene })
  },
  setRoom(room) {
    set({ room })
  },
  setDecorating(on) {
    set({ decorating: on, page: null })
  },
  setParentOpen(open) {
    set({ parentOpen: open })
  },
  openFavor(id) {
    set({ favorId: id })
  },
  /** 跨过 00:00 时刷新“今天” */
  tick() {
    const today = toTaskDay(new Date())
    if (today !== get().today) set({ today })
  },
}))

const EXERCISE_ORDER = DEFAULT_EXERCISES.map((e) => e.id)
function sortExercises(list: ExerciseConfig[]): ExerciseConfig[] {
  return list.sort((a, b) => EXERCISE_ORDER.indexOf(a.id) - EXERCISE_ORDER.indexOf(b.id))
}

/** 执行一个写操作后重新加载 */
export async function act<T>(fn: () => Promise<T>): Promise<T> {
  const r = await fn()
  await useStore.getState().load()
  return r
}
