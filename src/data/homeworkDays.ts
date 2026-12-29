// 哪天老师在哪些任务上布置了具体内容：家长统计里单独数“老师的作业交了没有”
import { ETON_HOMEWORK_TASK_ID, MATH_TASK_ID, PINYIN_TASK_ID, RECITE_TASK_ID } from './tasks'
import { mathHomeworkFor } from './mathHomework'
import { datedTaskNoteFor } from './taskNotes'
import { recitesFor } from './reciteTexts'
import { pinyinCardFor } from './pinyinCards'
import { lessonFor } from './etonLessons'

/** 当天有老师内容的任务 id（周六数学思维是家里加的，不算） */
export function homeworkTaskIds(day: string): string[] {
  const ids: string[] = []
  const math = mathHomeworkFor(day)
  if (math && math.kind !== 'thinking') ids.push(MATH_TASK_ID)
  if (datedTaskNoteFor('writing', day)) ids.push('writing')
  if (recitesFor(day).length) ids.push(RECITE_TASK_ID)
  if (pinyinCardFor(day) || datedTaskNoteFor(PINYIN_TASK_ID, day)) ids.push(PINYIN_TASK_ID)
  if (lessonFor(day)) ids.push(ETON_HOMEWORK_TASK_ID)
  return ids
}
