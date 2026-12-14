// 家长统计与全勤日历（8.2、7.1）：都是对记录的纯计算
import type { ExerciseRecord, LedgerEntry, LedgerReason, TaskDef, TaskRecord } from '../data/types'
import type { PlanOf } from './plans'
import { EXERCISE_TASK_ID, RAISE_HAND_TASK_ID } from '../data/tasks'
import { dayProgress, latestRecordByTask } from './rewards'
import { addDays, parseTaskDay, toTaskDay, weekStart, weekdayOf } from './taskDay'
import { countsByWeek, isWeekly } from './schedule'
import { countsAsDone } from './exercise'

/** 截至 today（含）的最近 n 天，从早到晚 */
export function lastNDays(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1))
}

export interface DayCompletion {
  day: string
  done: number
  total: number
  /** 0–1；当天没有安排任务或无数据时为 null */
  rate: number | null
  allDone: boolean
  /** 建园之前，没有数据 */
  noData: boolean
  /** 必做：完成几项 / 一共几项（和全勤同一个口径） */
  requiredDone: number
  requiredTotal: number
  /** 必做完成比例，给每天的格子上色；没有必做或无数据时为 null */
  requiredRate: number | null
  /** 选做（更多任务里安排了的）：做了几项 / 安排了几项 */
  optionalDone: number
  optionalTotal: number
  /** 老师当天布置了内容的任务：交了几项（待确认也算交了） / 布置了几项 */
  homeworkDone: number
  homeworkTotal: number
}

/** 不算每天完成率的任务：运动卡片单独统计；举手没记录的日子不算“没完成”；每周一次的任务不属于某一天 */
const NOT_RATED = [EXERCISE_TASK_ID, RAISE_HAND_TASK_ID]
const notRated = (t: TaskDef) => NOT_RATED.includes(t.id) || isWeekly(t)

/** 某天安排的任务（不含运动卡片和举手）完成了几项 */
export function dayCompletion(planOf: PlanOf, records: TaskRecord[], day: string, homeworkOf: (day: string) => string[] = () => []): DayCompletion {
  const { required, more, noData = false } = planOf(day)
  const list = [...required, ...more].filter((t) => !notRated(t))
  const latest = latestRecordByTask(records, day)
  const isDone = (id: string) => latest.get(id)?.status === 'done'
  const done = list.filter((t) => isDone(t.id)).length
  const prog = dayProgress(planOf, records, day)
  const optional = more.filter((t) => !notRated(t))
  // 老师的作业：只算当天确实安排了的任务（家长关掉的不算）
  const scheduled = new Set([...required, ...more].map((t) => t.id))
  const homework = noData ? [] : homeworkOf(day).filter((id) => scheduled.has(id))
  return {
    day,
    done,
    total: list.length,
    rate: list.length ? done / list.length : null,
    allDone: prog.allDone,
    noData,
    requiredDone: prog.requiredDone,
    requiredTotal: prog.requiredTotal,
    requiredRate: !noData && prog.requiredTotal ? prog.requiredDone / prog.requiredTotal : null,
    optionalDone: optional.filter((t) => isDone(t.id)).length,
    optionalTotal: optional.length,
    homeworkDone: homework.filter((id) => ['done', 'pending'].includes(latest.get(id)?.status ?? '')).length,
    homeworkTotal: homework.length,
  }
}

export interface TaskRate {
  task: TaskDef
  done: number
  scheduled: number
  rate: number | null
}

/**
 * 每个任务在这些天里的完成率（只算安排了它的日子）；每周一次的任务按周算：这几天跨了几周、做了几周。
 * 伊顿作业有课的日子按天交，就按天算（一周六课只交一次不能算满），那一周不再另外按周算
 */
export function taskRates(planOf: PlanOf, records: TaskRecord[], days: string[]): TaskRate[] {
  const out = new Map<string, TaskRate>()
  const weeksSeen = new Map<string, Set<string>>()
  const daily = new Set<string>()
  for (const day of days) {
    const { required, more } = planOf(day)
    for (const t of [...required, ...more]) if (isWeekly(t) && !countsByWeek(t, day)) daily.add(`${t.id}:${weekStart(day)}`)
  }
  for (const day of days) {
    const { required, more } = planOf(day)
    const latest = latestRecordByTask(records, day)
    for (const t of [...required, ...more]) {
      if (isWeekly(t) && !NOT_RATED.includes(t.id) && countsByWeek(t, day) && daily.has(`${t.id}:${weekStart(day)}`)) continue
      if (isWeekly(t) && !NOT_RATED.includes(t.id) && countsByWeek(t, day)) {
        const week = weekStart(day)
        const seen = weeksSeen.get(t.id) ?? new Set<string>()
        if (seen.has(week)) continue
        seen.add(week)
        weeksSeen.set(t.id, seen)
        const r = out.get(t.id) ?? { task: t, done: 0, scheduled: 0, rate: null }
        r.scheduled++
        const inRange = records.some((x) => x.taskId === t.id && x.status === 'done' && weekStart(x.date) === week && days.includes(x.date))
        if (inRange) r.done++
        out.set(t.id, r)
        continue
      }
      // 有课的伊顿作业日子按天算；其他“不算每天完成率”的任务跳过
      if (notRated(t) && !(isWeekly(t) && !NOT_RATED.includes(t.id))) continue
      const r = out.get(t.id) ?? { task: t, done: 0, scheduled: 0, rate: null }
      r.scheduled++
      if (latest.get(t.id)?.status === 'done') r.done++
      out.set(t.id, r)
    }
  }
  return [...out.values()]
    .map((r) => ({ ...r, rate: r.scheduled ? r.done / r.scheduled : null }))
    .sort((a, b) => a.task.order - b.task.order)
}

/** 运动子项每天最好成绩，没做为 null（折线图断开） */
export function exerciseSeries(records: ExerciseRecord[], exerciseId: string, days: string[]): (number | null)[] {
  const best = new Map<string, number>()
  for (const r of records) {
    if (r.exerciseId !== exerciseId || !countsAsDone(r)) continue
    best.set(r.date, Math.max(best.get(r.date) ?? -Infinity, r.value))
  }
  return days.map((d) => best.get(d) ?? null)
}

export interface LedgerSummary {
  income: number
  expense: number
  /** 按原因汇总的金币净额（收入为正、支出为负） */
  byReason: Partial<Record<LedgerReason, number>>
  /** 这段时间的金币流水，新的在前 */
  entries: LedgerEntry[]
}

/** 金币收支（按归属的任务日归入这段时间，没有任务日的按记账时刻） */
export function coinSummary(entries: LedgerEntry[], days: string[]): LedgerSummary {
  const set = new Set(days)
  const list = entries.filter((e) => e.currency === 'coin' && e.amount !== 0 && set.has(e.date ?? toTaskDay(new Date(e.at))))
  const byReason: Partial<Record<LedgerReason, number>> = {}
  let income = 0
  let expense = 0
  for (const e of list) {
    byReason[e.reason] = (byReason[e.reason] ?? 0) + e.amount
    if (e.amount > 0) income += e.amount
    else expense -= e.amount
  }
  return { income, expense, byReason, entries: [...list].sort((a, b) => (a.at < b.at ? 1 : -1)) }
}

/** 月历格子：按周排，周日开头，月前月后补 null。month 形如 '2026-10' */
export function monthGrid(month: string): (string | null)[][] {
  const first = `${month}-01`
  const start = weekdayOf(first)
  const d = parseTaskDay(first)
  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const cells: (string | null)[] = Array(start).fill(null)
  for (let i = 0; i < daysInMonth; i++) cells.push(addDays(first, i))
  while (cells.length % 7) cells.push(null)
  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** 所有全勤的日子 */
export function allDoneDays(planOf: PlanOf, records: TaskRecord[]): Set<string> {
  const out = new Set<string>()
  for (const d of new Set(records.map((r) => r.date))) if (dayProgress(planOf, records, d).allDone) out.add(d)
  return out
}
