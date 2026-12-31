import { useEffect, useState } from 'react'
import { useStore, act } from '../../app/store'
import { livePlan } from '../../engine/plans'
import { countsByWeek } from '../../engine/schedule'
import { cardRecords, dayProgress } from '../../engine/rewards'
import { earnedOn } from '../../engine/ledger'
import { childReportTask } from '../../db/actions'
import { CHINESE_READING_TASK_ID, ENGLISH_CLASS_TASK_ID, ETON_HOMEWORK_TASK_ID, EXERCISE_TASK_ID, MATH_TASK_ID, RECITE_TASK_ID, PINYIN_TASK_ID, RAISE_HAND_TASK_ID, SPELLING_QUIZ_TASK_ID, SPELLING_TASK_ID } from '../../data/tasks'
import { ETON_LESSONS, etonSpellWords, lessonFor, type EtonLesson } from '../../data/etonLessons'
import { PU_LESSONS, puLessonFor } from '../../data/puLessons'
import { aheadDate, recentDates } from '../../data/recent'
import { datedTaskNoteFor, splitTitle, taskNoteFor } from '../../data/taskNotes'
import { recitesFor } from '../../data/reciteTexts'
import { TaskNoteSheet } from '../school/TaskNoteSheet'
import { ReciteSheet } from '../school/ReciteSheet'
import { PINYIN_CARDS, pinyinCardFor } from '../../data/pinyinCards'
import { MATH_HOMEWORK, mathHomeworkFor } from '../../data/mathHomework'
import type { TaskDef, TaskRecord } from '../../data/types'
import { spellQueue, weekQuizWords } from '../../engine/spelling'
import { submitSpellSession, type SubmittedResult } from '../../db/spelling'
import { SpellingSheet, type DictationItem } from '../spelling/SpellingSheet'
import { RaiseHandSheet } from '../courage/RaiseHandSheet'
import { EtonLessonSheet } from '../eton/EtonLessonSheet'
import { PinyinCardSheet } from '../pinyin/PinyinCardSheet'
import { MathHomeworkSheet } from '../math/MathHomeworkSheet'
import { PuzzleSheet } from '../math/PuzzleSheet'
import { puzzlesFor, themeFor } from '../../data/mathPuzzles'
import { papersFor, type MathPaper } from '../../data/mathPapers'
import { PaperSheet } from '../math/PaperSheet'
import { TalkSheet } from '../math/TalkSheet'
import { talkList, type TalkItem } from '../math/talkRules'
import { paperAnswersOf } from '../../db/papers'
import { allItems, answered, paperDone, progressKey, type PaperDone } from '../math/paperRules'
import { readProgress } from '../../ui/sticky'
import { Celebrate } from '../../ui/Celebrate'
import { ExerciseSheet } from './Exercise'
import { bestTodayByExercise, exercisesForDay } from '../../engine/exercise'
import './tasks.css'
import { play } from '../../ui/sfx'
import { Reward } from '../../ui/Reward'

type SheetKind = 'eton' | 'pu' | 'pinyin' | 'math'
const SHEET_OF: Record<string, SheetKind> = {
  [ETON_HOMEWORK_TASK_ID]: 'eton',
  [ENGLISH_CLASS_TASK_ID]: 'pu',
  [PINYIN_TASK_ID]: 'pinyin',
  [MATH_TASK_ID]: 'math',
}

/** 有老师作业的日子，任务牌的大字换成作业名的任务 */
const NAMED_BY_HOMEWORK = ['writing', PINYIN_TASK_ID]

export function TodayTasks() {
  const { child, tasks, records, ledger, today, exercises, exerciseRecords, spellWords } = useStore()
  const [showMore, setShowMore] = useState(false)
  const [celebrate, setCelebrate] = useState(0)
  const [sportOpen, setSportOpen] = useState(false)
  const [dictation, setDictation] = useState<{ taskId: string; items: DictationItem[] } | null>(null)
  const [raising, setRaising] = useState(false)
  // 打开的课程弹窗和在看哪一天（默认今天；没有今天的课时可以回看最近几天的）
  const [sheet, setSheet] = useState<{ kind: SheetKind; date: string } | null>(null)
  const [noteOf, setNoteOf] = useState<TaskDef | null>(null)
  const [reciteOpen, setReciteOpen] = useState(false)
  const [puzzleOpen, setPuzzleOpen] = useState(false)
  const [paper, setPaper] = useState<MathPaper | null>(null)
  // 前几天卷子上的错题，今天讲给爸爸妈妈听；讲完、做完卷子都重新读一遍
  const [talks, setTalks] = useState<TalkItem[]>([])
  const [talkOpen, setTalkOpen] = useState(false)
  const childId = child?.id
  const loadTalks = () => {
    if (childId) paperAnswersOf(childId).then((rows) => setTalks(talkList(rows, today)), console.error)
  }
  useEffect(loadTalks, [childId, today])
  if (!child) return null
  // 老师发的卷子：可以分几天做，这几天一直在
  const papers = papersFor(today)
  const mainPapers = papers.filter((p) => p.main)
  const oralPapers = papers.filter((p) => !p.main)
  const lesson = lessonFor(today)
  const pu = puLessonFor(today)
  const pinyin = pinyinCardFor(today)
  const math = mathHomeworkFor(today)
  // 每日思维题（上学日 2 道、周末 3 道）：挂在“数学”上。没有老师数学作业的日子，做完就交数学
  const puzzles = puzzlesFor(today)
  const puzzleCount = puzzles.filter((p) => p.role !== 'challenge').length
  const challenge = puzzles.some((p) => p.role === 'challenge') ? ' + 🔥 挑战' : ''
  const recites = recitesFor(today)
  // 周六可以提前做周日的伊顿课
  const etonAhead = aheadDate(ETON_LESSONS, today)
  // 当天有伊顿课 / 拼读卡时，点“我完成了”先弹出来，学完再交
  const lessonOf = (task: TaskDef) => {
    if (task.id === ETON_HOMEWORK_TASK_ID && lesson) return () => setSheet({ kind: 'eton', date: today })
    if (task.id === ETON_HOMEWORK_TASK_ID && etonAhead) return () => setSheet({ kind: 'eton', date: etonAhead })
    if (task.id === ENGLISH_CLASS_TASK_ID && pu) return () => setSheet({ kind: 'pu', date: today })
    if (task.id === PINYIN_TASK_ID && pinyin) return () => setSheet({ kind: 'pinyin', date: today })
    if (task.id === MATH_TASK_ID && math) return () => setSheet({ kind: 'math', date: today })
    if (task.id === MATH_TASK_ID && puzzles.length) return () => setPuzzleOpen(true)
    if (task.id === RECITE_TASK_ID && recites.length) return () => setReciteOpen(true)
    if (taskNoteFor(task.id, today)) return () => setNoteOf(task)
    return undefined
  }
  // 最近 7 天有内容的日子：今天没有时，任务牌上可以“回看前几天”
  const recent: Record<SheetKind, string[]> = {
    eton: recentDates(ETON_LESSONS, today),
    pu: recentDates(PU_LESSONS, today),
    pinyin: recentDates(PINYIN_CARDS, today),
    math: recentDates(MATH_HOMEWORK, today),
  }
  const pastOf = (task: TaskDef) => {
    const kind = SHEET_OF[task.id]
    if (!kind || recent[kind][0] === today) return undefined
    // 今天在这张牌上留了别的作业（比如“每日拼读”上写词语）：不放回看，免得点错
    if (datedTaskNoteFor(task.id, today)) return undefined
    const last = recent[kind][0]
    return last ? () => setSheet({ kind, date: last }) : undefined
  }
  const dayPick = (kind: SheetKind, date: string) => ({ dates: kind === 'eton' && etonAhead ? [etonAhead, ...recent.eton] : recent[kind], current: date, today, onPick: (d: string) => setSheet({ kind, date: d }) })
  // 只有今天的内容能交；回看的只是看看、练练
  const finishIf = (taskId: string, date: string, fn: () => Promise<unknown>) =>
    date === today && !['done', 'pending'].includes(latest.get(taskId)?.status ?? '') ? fn : undefined
  const shown = {
    eton: sheet?.kind === 'eton' ? ETON_LESSONS.find((l) => l.date === sheet.date) : undefined,
    pu: sheet?.kind === 'pu' ? PU_LESSONS.find((l) => l.date === sheet.date) : undefined,
    pinyin: sheet?.kind === 'pinyin' ? PINYIN_CARDS.find((c) => c.date === sheet.date) : undefined,
    math: sheet?.kind === 'math' ? MATH_HOMEWORK.find((h) => h.date === sheet.date) : undefined,
  }
  const close = () => setSheet(null)

  // 老师 / 课程今天单独布置的内容（每天都有的阅读计时卡不算）：任务牌上写出来，并从“更多任务”里提到上面
  const homeworkOf = (task: TaskDef): string | undefined => {
    const first = (l: EtonLesson) => l.cards.map((c) => ('title' in c ? c.title : c.word)).find(Boolean) ?? l.title
    if (task.id === ETON_HOMEWORK_TASK_ID && lesson) return lesson.today ?? first(lesson)
    if (task.id === ENGLISH_CLASS_TASK_ID && pu) return first(pu)
    if (task.id === PINYIN_TASK_ID && pinyin) return pinyin.title
    if (task.id === MATH_TASK_ID && math) return math.title
    if (task.id === RECITE_TASK_ID && recites.length) return recites.map((t) => `《${t.title}》`).join('、')
    return datedTaskNoteFor(task.id, today)?.title
  }
  // 没有老师数学作业的日子，“数学”就是做思维题：单独一栏，不算老师的作业
  const brainOf = (task: TaskDef) => (task.id === MATH_TASK_ID && !math && puzzles.length ? `${puzzleCount} 道思维题${challenge} · 这周练「${themeFor(today).name}」` : undefined)
  // 有老师数学作业的日子，思维题是额外的：牌子上一个小按钮，做不做都不影响交作业
  const extraOf = (task: TaskDef) => (task.id === MATH_TASK_ID && math && puzzles.length ? { label: `🧠 还有 ${puzzleCount} 道思维题${challenge}`, onClick: () => setPuzzleOpen(true) } : undefined)

  // 今天始终按当前配置
  const planOf = livePlan(tasks)
  const { required, more } = planOf(today)
  const latest = cardRecords(records, tasks, today)
  const progress = dayProgress(planOf, records, today)
  const earned = earnedOn(ledger, today)
  const scheduledEx = exercisesForDay(exercises, today)
  const exBest = bestTodayByExercise(exerciseRecords, today)
  const sport = { done: scheduledEx.filter((d) => exBest.has(d.id)).length, total: scheduledEx.length }

  // 每日拼写：今天的新词 + 到期的复习词；周末小听写：本周学过的词
  const queue = spellQueue(spellWords, today)
  // 伊顿最近要默写的词带上课里的例句
  const etonSentence = new Map(etonSpellWords(today).map((w) => [w.word.toLowerCase(), w.sentence]))
  const withSentence = (word: string) => etonSentence.get(word.toLowerCase())
  const spellItems: Record<string, DictationItem[]> = {
    [SPELLING_TASK_ID]: [
      ...queue.fresh.map((w) => ({ word: w.word, kind: 'new' as const, zh: w.zh, sentence: withSentence(w.word) })),
      ...queue.review.map((w) => ({ word: w.word, kind: 'review' as const, zh: w.zh, sentence: withSentence(w.word) })),
    ],
    [SPELLING_QUIZ_TASK_ID]: weekQuizWords(spellWords, today).map((w) => ({ word: w.word, kind: 'review' as const, zh: w.zh, sentence: withSentence(w.word) })),
  }
  const spellingOf = (task: TaskDef) => {
    const items = spellItems[task.id]
    if (!items) return undefined
    const fresh = items.filter((i) => i.kind === 'new').length
    const label = task.id === SPELLING_TASK_ID
      ? [fresh && `新词 ${fresh} 个`, items.length - fresh && `复习 ${items.length - fresh} 个`].filter(Boolean).join(' · ')
      : `本周的 ${items.length} 个词`
    return { count: items.length ? label : '今天的词还没准备好', items }
  }

  const finishDictation = async (results: SubmittedResult[]) => {
    const open = dictation
    setDictation(null)
    if (!open) return
    await act(() => submitSpellSession(child.id, open.taskId === SPELLING_TASK_ID ? 'daily' : 'quiz', results, today))
    play('done')
  }

  const report = async (task: TaskDef) => {
    if (task.id === EXERCISE_TASK_ID) {
      setSportOpen(true)
      return
    }
    if (task.id === RAISE_HAND_TASK_ID) {
      setRaising(true)
      return
    }
    const spelling = spellingOf(task)
    if (spelling) {
      if (spelling.items.length) setDictation({ taskId: task.id, items: spelling.items })
      return
    }
    const r = await act(() => childReportTask(child.id, task.id, today))
    if (r.status === 'done') {
      play('done')
      setCelebrate((n) => n + 1)
    }
  }

  const pct = progress.requiredTotal ? progress.requiredDone / progress.requiredTotal : 0
  // 交了、等爸妈确认的必做：进度条上先亮半颗星，奖励还是确认后才发
  const waiting = required.filter((t) => latest.get(t.id)?.status === 'pending').length
  const handedIn = progress.requiredDone + waiting
  const pctIn = progress.requiredTotal ? handedIn / progress.requiredTotal : 0
  const homeworkMore = more.filter((t) => homeworkOf(t))
  const brainMore = more.filter((t) => brainOf(t))
  const restMore = more.filter((t) => !homeworkOf(t) && !brainOf(t))
  const card = (t: TaskDef) => <TaskCard key={t.id} task={t} record={latest.get(t.id)} sport={sport} spelling={spellingOf(t)} homework={homeworkOf(t) ?? brainOf(t)} brain={!!brainOf(t)} extra={extraOf(t)} onLesson={lessonOf(t)} onPast={pastOf(t)} onReport={() => report(t)} />

  return (
    <div className="today">
      <h2 className="sheet-title">📋 今日任务</h2>
      <div className="today-summary card">
        <div className="today-progress">
          <div className="today-progress-label">
            <span className="title">浇水进度</span>
            <span className="num today-count">{progress.requiredDone} / {progress.requiredTotal}</span>
          </div>
          <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={progress.requiredTotal} aria-valuenow={progress.requiredDone}>
            {waiting > 0 && <span className="meter-fill waiting" style={{ width: `${pctIn * 100}%` }} />}
            <span className="meter-fill" style={{ width: `${pct * 100}%` }} />
            {Array.from({ length: progress.requiredTotal }, (_, i) => (
              <span key={i} className={`meter-star${i < progress.requiredDone ? ' on' : i < handedIn ? ' half' : ''}`} style={{ left: `${((i + 1) / progress.requiredTotal) * 100}%` }}>★</span>
            ))}
          </div>
          {waiting > 0 && <div className="today-waiting hint">{waiting} 项已经交了，等爸爸妈妈盖章</div>}
        </div>
        <div className="today-earned">
          <span className="hint">今天得到</span>
          <Reward coins={earned.coin || 0} drops={earned.drop || 0} size="l" />
          {!earned.coin && !earned.drop && <span className="num today-zero">0</span>}
        </div>
      </div>

      {progress.allDone && <div className="all-done pop">🌟 “今天来浇水”的任务都完成啦！</div>}
      {!progress.allDone && waiting > 0 && handedIn === progress.requiredTotal && (
        <div className="all-done waiting pop">🎉 都交齐啦！等爸爸妈妈盖章，就是今天的全勤</div>
      )}

      {/* 老师的作业放最上面：以前排在六张必做下面，要往下滑才看得到 */}
      {/* 老师今天发的卷子最突出；口算另放一栏，不和它混在一起（Ryan 2026-12-30） */}
      {talks.length > 0 && (
        <>
          <h3 className="section-title">🎤 当小老师</h3>
          <TalkCard talks={talks} onOpen={() => setTalkOpen(true)} />
        </>
      )}

      {mainPapers.length > 0 && (
        <>
          <h3 className="section-title">⭐ {mainPapers.some((p) => p.from === today) ? '今天的数学作业' : '老师发的数学卷子'}</h3>
          {mainPapers.map((p) => <PaperCard key={p.id} paper={p} onOpen={() => setPaper(p)} />)}
        </>
      )}

      {homeworkMore.length > 0 && (
        <>
          <h3 className="section-title">📌 今天老师的作业</h3>
          <div className="task-grid">{homeworkMore.map(card)}</div>
        </>
      )}

      {oralPapers.length > 0 && (
        <>
          <h3 className="section-title">🧮 口算练习</h3>
          <div className="task-grid">{oralPapers.map((p) => <PaperCard key={p.id} paper={p} onOpen={() => setPaper(p)} />)}</div>
        </>
      )}

      {/* 不叫“必做”：家里不强迫，能多做就多做（Ryan 2026-12-29）。小字说明这是学习任务，做完得水滴 */}
      <h3 className="section-title with-note">💧 今天来浇水</h3>
      <p className="section-note hint">完成一个小任务，就能得到水滴。做一个，算一个，慢慢来</p>
      <div className="task-grid">{required.map(card)}</div>

      {brainMore.length > 0 && (
        <>
          <h3 className="section-title">🧠 每日思维题</h3>
          <div className="task-grid">{brainMore.map(card)}</div>
        </>
      )}

      <button className="more-toggle btn btn-ghost" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
        {showMore ? '收起更多任务 ▲' : `更多任务（${restMore.length}）▼`}
      </button>
      {showMore && <div className="task-grid">{restMore.map(card)}</div>}

      {celebrate > 0 && <Celebrate key={celebrate} />}
      {sportOpen && <ExerciseSheet onClose={() => setSportOpen(false)} />}
      {raising && <RaiseHandSheet onClose={() => setRaising(false)} />}
      {sheet && shown.eton && (
        <EtonLessonSheet
          key={`eton-${sheet.date}`}
          lesson={shown.eton}
          days={dayPick('eton', sheet.date)}
          // 这周的作业还没打卡时，看完今天的最后一张就算交作业（等家长确认）
          // 周六提前做周日的课：记在周日那天
          onFinish={sheet.date === etonAhead
            ? ['done', 'pending'].includes(cardRecords(records, tasks, etonAhead).get(ETON_HOMEWORK_TASK_ID)?.status ?? '') ? undefined : () => act(() => childReportTask(child.id, ETON_HOMEWORK_TASK_ID, etonAhead))
            : finishIf(ETON_HOMEWORK_TASK_ID, sheet.date, () => act(() => childReportTask(child.id, ETON_HOMEWORK_TASK_ID, today)))}
          onClose={close}
        />
      )}
      {sheet && shown.pu && (
        <EtonLessonSheet
          key={`pu-${sheet.date}`}
          lesson={shown.pu}
          heading="🗣️ 美森 PU"
          days={dayPick('pu', sheet.date)}
          // 上完课复习完就交“美森英语外教课”（等家长确认）；交过再打开只是再看一遍
          onFinish={finishIf(ENGLISH_CLASS_TASK_ID, sheet.date, () => act(() => childReportTask(child.id, ENGLISH_CLASS_TASK_ID, today)))}
          onClose={close}
        />
      )}
      {sheet && shown.pinyin && (
        <PinyinCardSheet
          key={`pinyin-${sheet.date}`}
          card={shown.pinyin}
          days={dayPick('pinyin', sheet.date)}
          onFinish={sheet.date === today ? (r) => act(() => childReportTask(child.id, PINYIN_TASK_ID, today, new Date(), r)) : undefined}
          onClose={close}
        />
      )}
      {sheet && shown.math && (
        <MathHomeworkSheet
          key={`math-${sheet.date}`}
          homework={shown.math}
          days={dayPick('math', sheet.date)}
          // 交过以后再打开只是再看一遍，不会重复交
          onFinish={finishIf(MATH_TASK_ID, sheet.date, () => act(() => childReportTask(child.id, MATH_TASK_ID, today)))}
          onClose={close}
        />
      )}
      {puzzleOpen && puzzles.length > 0 && (
        <PuzzleSheet
          date={today}
          puzzles={puzzles}
          // 有老师数学作业的日子只是加练，不交；交过以后再打开只是再做一遍
          onFinish={math ? undefined : finishIf(MATH_TASK_ID, today, () => act(() => childReportTask(child.id, MATH_TASK_ID, today)))}
          onClose={() => setPuzzleOpen(false)}
        />
      )}
      {talkOpen && childId && (
        <TalkSheet
          childId={childId}
          today={today}
          talks={talks}
          onChange={loadTalks}
          // 讲完错题算今天的“数学”；今天有老师另外布置的数学作业，或者已经交过，就不交
          onFinish={math ? undefined : finishIf(MATH_TASK_ID, today, () => act(() => childReportTask(childId, MATH_TASK_ID, today)))}
          onClose={() => setTalkOpen(false)}
        />
      )}
      {paper && (
        <PaperSheet
          childId={child.id}
          today={today}
          paper={paper}
          // 综合练习算今天的“数学”，口算闯关算今天的“每日口算题册”；今天已经交过就不再交
          onFinish={tasks.some((t) => t.id === paper.taskId) ? finishIf(paper.taskId, today, () => act(() => childReportTask(child.id, paper.taskId, today))) : undefined}
          onClose={() => setPaper(null)}
        />
      )}
      {noteOf && taskNoteFor(noteOf.id, today) && (
        <TaskNoteSheet
          icon={noteOf.icon}
          name={datedTaskNoteFor(noteOf.id, today) && NAMED_BY_HOMEWORK.includes(noteOf.id) ? undefined : noteOf.name}
          note={taskNoteFor(noteOf.id, today)!}
          onFinish={['done', 'pending'].includes(latest.get(noteOf.id)?.status ?? '') ? undefined : () => act(() => childReportTask(child.id, noteOf.id, today))}
          onClose={() => setNoteOf(null)}
        />
      )}
      {reciteOpen && recites.length > 0 && (
        <ReciteSheet
          texts={recites}
          today={today}
          onFinish={['done', 'pending'].includes(latest.get(RECITE_TASK_ID)?.status ?? '') ? undefined : () => act(() => childReportTask(child.id, RECITE_TASK_ID, today))}
          onClose={() => setReciteOpen(false)}
        />
      )}
      {dictation && (
        <SpellingSheet
          items={dictation.items}
          selfCheck={dictation.taskId === SPELLING_TASK_ID}
          finishLabel={dictation.taskId === SPELLING_TASK_ID ? '🌷 回花园' : '✋ 交给爸爸妈妈'}
          onResult={finishDictation}
          onClose={() => setDictation(null)}
        />
      )}
    </div>
  )
}

interface SportProgress { done: number; total: number }

const STATUS_TEXT = { done: '✓ 已完成', pending: '⏳ 等爸爸妈妈确认', rejected: '↺ 可以再试一次' } as const

/** 任务牌：图标、名字、奖励、状态、按钮。状态都有图标和文字，不只靠颜色 */
function TaskCard({ task, record, sport, spelling, homework, brain, extra, onLesson, onPast, onReport }: {
  task: TaskDef
  record?: TaskRecord
  sport: SportProgress
  spelling?: { count: string; items: DictationItem[] }
  /** 伊顿英语作业、每日拼读：当天有课 / 有卡片时，点“我完成了”先弹出来，学完再交 */
  onLesson?: () => void
  /** 今天单独布置的内容（课题 / 卡片标题），写在任务牌上 */
  homework?: string
  /** 今天没有课 / 卡，但最近几天有：回看 */
  onPast?: () => void
  /** “数学”今天是做思维题（没有老师的数学作业） */
  brain?: boolean
  /** 牌子中间的另一个小按钮（有老师数学作业的日子：还有几道思维题） */
  extra?: { label: string; onClick: () => void }
  onReport: () => void
}) {
  if (task.id === EXERCISE_TASK_ID) return <SportCard task={task} sport={sport} onOpen={onReport} />
  if (task.id === RAISE_HAND_TASK_ID) return <RaiseCard task={task} onOpen={onReport} />
  const { today } = useStore()
  const status = record?.status === 'revoked' ? undefined : record?.status
  // 伊顿作业有课的日子按天算，显示“今天”
  const weekly = countsByWeek(task, today)
  // “写字”“每日拼读”看不出今天做什么：有作业的日子，大字直接写作业，小字写范围
  const clear = homework && NAMED_BY_HOMEWORK.includes(task.id) ? splitTitle(homework) : undefined
  return (
    <div className={`task-card ${status ?? 'todo'}`}>
      <span className="task-icon" aria-hidden>{task.icon}</span>
      <div className="task-body">
        <div className="task-name">{clear?.main ?? task.name}</div>
        <div className="task-meta">
          <Reward coins={task.coins} drops={task.drops} size="s" />
          {status && <span className={`badge ${status}`}>{weekly && status === 'done' ? '✓ 这周完成了' : STATUS_TEXT[status]}</span>}
          {weekly && !status && <span className="hint">这周哪天做都行</span>}
        </div>
        {clear ? clear.range && <div className="task-today">📌 {clear.range}</div> : homework && <div className="task-today">📌 今天：{homework}</div>}
        {spelling && !status && <div className="spell-count">{spelling.count}</div>}
        {status === 'rejected' && record?.note && <div className="task-note">💬 {record.note}</div>}
        {/* 放在牌子中间的小按钮：右边已经有一个大按钮，两个并排在横屏双列时会挤 */}
        {onPast && <button className="task-past" onClick={onPast}>↺ 回看前几天</button>}
        {extra && <button className="task-past" onClick={extra.onClick}>{extra.label}</button>}
      </div>
      {(!status || status === 'rejected') && (
        <button className="btn btn-primary btn-big task-btn" disabled={spelling && !spelling.items.length} onClick={onLesson ?? onReport}>
          {spelling ? (status === 'rejected' ? '再写一次' : '去默写 ✍️')
            : status === 'rejected' ? '再试一次'
            : onLesson && brain ? '去做题 🧠'
            : onLesson && homework ? '去看作业 📖'
            : onLesson && task.id === CHINESE_READING_TASK_ID ? '开始阅读 ⏱️'
            : '我完成了'}
        </button>
      )}
      {/* 当天的课 / 拼读卡交过以后，同一个位置换成“再做一遍”：小游戏重新开始，不会再交一次、不会重复发奖励 */}
      {onLesson && (status === 'done' || status === 'pending') && (
        <button className="btn btn-ghost btn-big task-btn" onClick={onLesson}>{task.id === PINYIN_TASK_ID && pinyinCardFor(today) ? '↺ 再读一遍' : task.id === RECITE_TASK_ID ? '↺ 再读再背' : task.id === MATH_TASK_ID ? (brain ? '↺ 再做一遍' : '↺ 再看一遍') : task.id === ENGLISH_CLASS_TASK_ID ? '↺ 再听一遍' : '↺ 再做一遍'}</button>
      )}
    </div>
  )
}

/** 讲错题牌：前几天做错的题，今天讲给爸爸妈妈听 */
function TalkCard({ talks, onOpen }: { talks: TalkItem[]; onOpen: () => void }) {
  const n = talks.filter((t) => t.clear).length
  const all = n === talks.length
  return (
    <div className={`task-card ${all ? 'done' : 'todo paper-main'}`}>
      <span className="task-icon" aria-hidden>🎤</span>
      <div className="task-body">
        <div className="task-name">讲错题给爸爸妈妈听</div>
        <div className="task-meta">
          {all ? <span className="badge done">✓ 都讲清楚了</span> : <span className="hint">{n ? `讲清楚了 ${n} / ${talks.length} 题` : `${talks.length} 题，不用写，用嘴巴讲。能讲几题讲几题`}</span>}
        </div>
      </div>
      <button className={`btn btn-big task-btn ${all ? 'btn-ghost' : 'btn-primary'}`} onClick={onOpen}>{all ? '再讲一讲' : '去当老师 🎤'}</button>
    </div>
  )
}

/** 卷子牌：做了几题写几题，没做完一直可以接着做 */
function PaperCard({ paper, onOpen }: { paper: MathPaper; onOpen: () => void }) {
  const done = readProgress<PaperDone>(progressKey(paper)) ?? {}
  const items = allItems(paper)
  const n = answered(items, done)
  const all = paperDone(paper, done)
  return (
    <div className={`task-card ${all ? 'done' : 'todo'}${paper.main && !all ? ' paper-main' : ''}`}>
      <span className="task-icon" aria-hidden>{paper.icon}</span>
      <div className="task-body">
        <div className="task-name">{paper.title}</div>
        <div className="task-meta">
          {all ? <span className="badge done">✓ 做完了</span> : <span className="hint">{n ? `做了 ${n} / ${items.length} 题` : `${items.length} 题，分 ${paper.stages.length} 关，可以分几次做`}</span>}
        </div>
      </div>
      <button className={`btn btn-big task-btn ${all ? 'btn-ghost' : 'btn-primary'}`} onClick={onOpen}>{all ? '看看成绩' : n ? '接着做 ✏️' : '去闯关 ✏️'}</button>
    </div>
  )
}

/** 运动牌：做了几项记几项，点开进入运动打卡 */
function SportCard({ task, sport, onOpen }: { task: TaskDef; sport: SportProgress; onOpen: () => void }) {
  const all = sport.total > 0 && sport.done === sport.total
  return (
    <div className={`task-card sport ${sport.done > 0 ? 'done' : 'todo'}`}>
      <span className="task-icon" aria-hidden>{task.icon}</span>
      <div className="task-body">
        <div className="task-name">{task.name}</div>
        <div className="task-meta">
          {sport.done > 0
            ? <span className="badge done">✓ 做了 <span className="num">{sport.done} / {sport.total}</span> 项</span>
            : <span className="hint">每做一项</span>}
          {sport.done === 0 && <Reward coins={2} size="s" />}
        </div>
      </div>
      <button className={`btn btn-big task-btn ${all ? 'btn-ghost' : 'btn-primary'}`} onClick={onOpen}>
        {all ? '看看成绩' : sport.done > 0 ? '继续运动' : '去运动'}
      </button>
    </div>
  )
}

/** 举手牌：一天可以记好几次，没记的日子什么都不提示 */
function RaiseCard({ task, onOpen }: { task: TaskDef; onOpen: () => void }) {
  const { handRaises, today } = useStore()
  const times = handRaises.filter((r) => r.date === today).length
  return (
    <div className={`task-card ${times ? 'done' : 'todo'}`}>
      <span className="task-icon" aria-hidden>{task.icon}</span>
      <div className="task-body">
        <div className="task-name">{task.name}</div>
        <div className="task-meta">
          {times
            ? <span className="badge done">✓ 今天记了 <span className="num">{times}</span> 次 · 🌻 +1</span>
            : <span className="hint">举手一次，得 🌻 勇气种子</span>}
        </div>
      </div>
      <button className="btn btn-primary btn-big task-btn" onClick={onOpen}>{times ? '又举手了' : '我举手了'}</button>
    </div>
  )
}
