import Dexie, { type EntityTable, type Transaction } from 'dexie'
import type {
  Child, DayPlan, ExerciseDef, ExerciseRecord, HandRaise, InventoryItem, LedgerEntry, PlacedItem,
  PlantInstance, Plot, Settings, SpellInk, SpellSession, SpellWord, TaskDef, TaskRecord, Unlock, Wish, Drawing, PaperAnswer,
} from '../data/types'
import {
  ENGLISH_CLASS_HINT, ENGLISH_CLASS_NAME, ENGLISH_CLASS_TASK_ID, ENGLISH_CLASS_V6, PINYIN_TASK_ID, RAISE_HAND_TASK_ID, SPELLING_HINT, SPELLING_HINT_V3,
  SPELLING_TASK_ID, applyV10Tasks, pinyinTask, raiseHandTask, spellingTasks, week7Tasks, withMathDrill,
} from '../data/tasks'
import { daysToFreeze, freezePlan } from '../engine/plans'
import { toTaskDay } from '../engine/taskDay'
import { moveTreesToOrchard } from '../engine/plots'
import { dropUntouchedAuto } from '../engine/spelling'

export const SCHEMA_VERSION = 13

export interface VideoBlob { id: string; blob: Blob; createdAt: string }
export interface Snapshot { id: string; schemaVersion: number; at: string; data: string }
export type ExerciseConfig = ExerciseDef & { childId: string }

export class GardenDB extends Dexie {
  children!: EntityTable<Child, 'id'>
  tasks!: EntityTable<TaskDef, 'id'>
  exercises!: EntityTable<ExerciseConfig, 'id'>
  taskRecords!: EntityTable<TaskRecord, 'id'>
  exerciseRecords!: EntityTable<ExerciseRecord, 'id'>
  ledger!: EntityTable<LedgerEntry, 'id'>
  inventory!: EntityTable<InventoryItem, 'id'>
  placed!: EntityTable<PlacedItem, 'id'>
  plants!: EntityTable<PlantInstance, 'id'>
  plots!: Dexie.Table<Plot, [string, number, number]>
  unlocks!: EntityTable<Unlock, 'id'>
  wishes!: Dexie.Table<Wish, string>
  settings!: EntityTable<Settings, 'id'>
  videos!: EntityTable<VideoBlob, 'id'>
  snapshots!: EntityTable<Snapshot, 'id'>
  dayPlans!: Dexie.Table<DayPlan, [string, string]>
  spellWords!: EntityTable<SpellWord, 'id'>
  spellSessions!: EntityTable<SpellSession, 'id'>
  spellInks!: EntityTable<SpellInk, 'id'>
  handRaises!: EntityTable<HandRaise, 'id'>
  drawings!: EntityTable<Drawing, 'id'>
  paperAnswers!: EntityTable<PaperAnswer, 'id'>

  constructor(name = 'little-garden') {
    super(name)
    this.version(1).stores({
      children: 'id',
      tasks: 'id, childId, order',
      exercises: 'id, childId',
      taskRecords: 'id, childId, taskId, date, status, [childId+date]',
      exerciseRecords: 'id, childId, exerciseId, date, status',
      ledger: 'id, childId, at, date, refId, reason',
      inventory: 'id, childId, catalogId, [childId+catalogId]',
      placed: 'id, childId, scene',
      plants: 'id, childId, scene',
      plots: '[childId+x+y], childId',
      unlocks: 'id, childId, kind, refId, [childId+kind+refId]',
      wishes: 'childId',
      settings: 'id',
      videos: 'id',
      snapshots: 'id, at',
    })
    // 2：按日期保存任务配置，过去的全勤和统计按当天的配置计算
    this.version(2).stores({ dayPlans: '[childId+date], childId' }).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 1, V1_TABLES)
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set())
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
      }
    })
    // 3：拼写本。老档案补上“拼 3 个词”和“周末小听写”，先把过去的日子按旧配置冻结，过去的全勤不受影响
    this.version(3).stores({
      spellWords: 'id, childId, [childId+word]',
      spellSessions: 'id, childId, date',
    }).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 2, [...V1_TABLES, 'dayPlans'])
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        const frozen = await tx.table<DayPlan>('dayPlans').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set(frozen.map((p) => p.date)))
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
        const missing = spellingTasks(child.id, tasks.length).filter((t) => !tasks.some((x) => x.id === t.id))
        await tx.table<TaskDef>('tasks').bulkAdd(missing)
      }
    })
    // 4：默写笔迹（和纪录视频一样单独存，不进备份）。只加新表，原数据不变
    this.version(4).stores({ spellInks: 'id, childId, sessionId, at' })
    // 5：拼写词改成自动给，换掉“拼 3 个词”的旧说明（家长自己改过的不动）。只改这一条文字
    this.version(5).stores({}).upgrade(async (tx) => {
      await tx.table<TaskDef>('tasks').where('id').equals(SPELLING_TASK_ID).modify((t) => {
        if (t.hint === SPELLING_HINT_V3) t.hint = SPELLING_HINT
      })
    })
    // 6：向日葵举手。老档案补上“我今天举手了”，和版本 3 一样先按旧配置冻结过去的日子
    this.version(6).stores({ handRaises: 'id, childId, date' }).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 5, [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions'])
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        if (tasks.some((t) => t.id === RAISE_HAND_TASK_ID)) continue
        const frozen = await tx.table<DayPlan>('dayPlans').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set(frozen.map((p) => p.date)))
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
        await tx.table<TaskDef>('tasks').add(raiseHandTask(child.id, tasks.length))
      }
    })
    // 7：英语口语课改成每天的美森英语外教课（必做）；加周末棒球、周一伊顿英语课、伊顿作业（这周做完就行）。
    // 先按旧配置冻结过去的日子，过去的全勤不变；家长自己改过的名字和说明不动
    this.version(7).stores({}).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 6, [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions', 'handRaises'])
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        const frozen = await tx.table<DayPlan>('dayPlans').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set(frozen.map((p) => p.date)))
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
        const english = tasks.find((t) => t.id === ENGLISH_CLASS_TASK_ID)
        if (english) {
          await tx.table<TaskDef>('tasks').put({
            ...english,
            name: english.name === ENGLISH_CLASS_V6.name ? ENGLISH_CLASS_NAME : english.name,
            hint: english.hint === ENGLISH_CLASS_V6.hint ? ENGLISH_CLASS_HINT : english.hint,
            schedule: { kind: 'daily' },
            required: true,
          })
        }
        const missing = week7Tasks(child.id, tasks.length).filter((t) => !tasks.some((x) => x.id === t.id))
        await tx.table<TaskDef>('tasks').bulkAdd(missing)
      }
    })
    // 版本 8：加“每日拼读”
    this.version(8).stores({}).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 7, [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions', 'handRaises'])
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        const frozen = await tx.table<DayPlan>('dayPlans').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set(frozen.map((p) => p.date)))
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
        if (!tasks.some((t) => t.id === PINYIN_TASK_ID)) await tx.table<TaskDef>('tasks').add(pinyinTask(child.id, tasks.length))
      }
    })
    // 版本 9：花园右边加了果园。以前种在菜畦里的树搬进果园的空树坑，生长、结果进度都不变
    this.version(9).stores({}).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 8, [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions', 'handRaises'])
      const plants = await tx.table<PlantInstance>('plants').toArray()
      const moved = moveTreesToOrchard(plants).filter((p, i) => p !== plants[i])
      await tx.table<PlantInstance>('plants').bulkPut(moved)
    })
    // 版本 10：学校作业换成每日中文阅读（必做），课文背诵改名“课文朗读和背诵”，拼词减量成每天 1 个新词。先按旧配置冻结过去的日子，过去的全勤不变
    this.version(10).stores({}).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 9, [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions', 'handRaises'])
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        const frozen = await tx.table<DayPlan>('dayPlans').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set(frozen.map((p) => p.date)))
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
        await tx.table<TaskDef>('tasks').bulkPut(applyV10Tasks(tasks))
        // 拼词减量：还没开始练的自动新词拿掉，伊顿的词先上
        const words = await tx.table<SpellWord>('spellWords').where('childId').equals(child.id).toArray()
        const keep = new Set(dropUntouchedAuto(words).map((w) => w.id))
        await tx.table<SpellWord>('spellWords').bulkDelete(words.filter((w) => !keep.has(w.id)).map((w) => w.id))
      }
    })
    // 版本 11：加“每日口算题册”（必做）。先按旧配置冻结过去的日子，过去的全勤不变；今天起算
    this.version(11).stores({}).upgrade(async (tx) => {
      await snapshotBeforeMigration(tx, 10, [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions', 'handRaises'])
      const today = toTaskDay(new Date())
      for (const child of await tx.table<Child>('children').toArray()) {
        const tasks = await tx.table<TaskDef>('tasks').where('childId').equals(child.id).toArray()
        const frozen = await tx.table<DayPlan>('dayPlans').where('childId').equals(child.id).toArray()
        const days = daysToFreeze(toTaskDay(new Date(child.createdAt)), today, new Set(frozen.map((p) => p.date)))
        await tx.table<DayPlan>('dayPlans').bulkPut(days.map((d) => freezePlan(tasks, child.id, d)))
        await tx.table<TaskDef>('tasks').bulkPut(withMathDrill(tasks).slice(tasks.length))
      }
    })
    // 版本 12：加“我的画”（她拍下来挂在小屋墙上的画）。只是多一张新表，原来的数据不动
    this.version(12).stores({ drawings: 'id, childId' })
    // 版本 13：加卷子的答题记录（家长看错题）。也只是多一张新表
    this.version(13).stores({ paperAnswers: 'id, childId' })
  }
}

/** 升级结构前，把当前全部数据存一份快照，出问题时可以找回 */
async function snapshotBeforeMigration(tx: Transaction, fromVersion: number, tables: readonly string[]) {
  const data: Record<string, unknown[]> = {}
  for (const t of tables) data[t] = await tx.table(t).toArray()
  const at = new Date().toISOString()
  await tx.table<Snapshot>('snapshots').add({ id: `before-v${fromVersion + 1}-${at}`, schemaVersion: fromVersion, at, data: JSON.stringify(data) })
}

const V1_TABLES = [
  'children', 'tasks', 'exercises', 'taskRecords', 'exerciseRecords', 'ledger',
  'inventory', 'placed', 'plants', 'plots', 'unlocks', 'wishes', 'settings',
] as const

/** 进入备份的数据表（视频、默写笔迹和迁移快照不进备份） */
export const BACKUP_TABLES = [...V1_TABLES, 'dayPlans', 'spellWords', 'spellSessions', 'handRaises', 'drawings', 'paperAnswers'] as const
export type BackupTable = (typeof BACKUP_TABLES)[number]

export let db = new GardenDB()

/** 测试用：换一个独立的库 */
export function useDatabase(next: GardenDB) {
  db = next
}

export function uid(): string {
  return crypto.randomUUID()
}

/** 申请持久化存储，降低被系统清理的概率 */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}
