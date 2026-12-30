import type { PaperAnswer } from '../data/types'
import { db, uid } from './schema'

/** 卷子每答一次记一条 */
export const savePaperAnswer = (a: Omit<PaperAnswer, 'id' | 'at'>, now = new Date()) =>
  db.paperAnswers.add({ ...a, id: uid(), at: now.toISOString() })

export const paperAnswersOf = async (childId: string): Promise<PaperAnswer[]> =>
  (await db.paperAnswers.where('childId').equals(childId).toArray()).sort((a, b) => a.at.localeCompare(b.at))
