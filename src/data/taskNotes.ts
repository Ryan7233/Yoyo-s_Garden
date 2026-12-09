/**
 * 老师当天留在某个已有任务上的作业（写字、语文阅读……）：按日期放，只在那一天显示。
 * 在那个任务上点“我完成了”先弹出这张卡，几个步骤都打勾再交。
 * 拼读、数学、背课文、伊顿英语各有自己的卡，不放这里。
 */
export interface TaskNote {
  date: string
  /** 挂在哪个任务上（data/tasks.ts 里的 id） */
  taskId: string
  title: string
  /** 老师的原话 */
  teacher: string
  /** timer：这一步带一个几分钟的计时器，时间到自动打勾 */
  steps: { icon: string; text: string; tip?: string; timer?: number; head?: string; copy?: CopyText }[]
}

/** 要照着抄的一段话：标题居中，每段首行空两格 */
export interface CopyText {
  title?: string
  paragraphs: string[]
}

export const TASK_NOTES: TaskNote[] = [
  {
    // 12/9：升国旗字词明天听写。会写字按 2024 新版教案：中五风立正，新笔画横斜钩（风）
    date: '2026-12-09',
    taskId: 'writing',
    title: '《升国旗》字词，明天听写',
    teacher: '自主复习《升国旗》字词，明日听写。',
    steps: [
      { icon: '👀', text: '翻到《升国旗》后面的田字格：中、五、风、立、正', tip: '和课本对一下，看清每一笔从哪里起笔' },
      { icon: '✍️', text: '新笔画“横斜钩”：“风”字的第二笔', tip: '“风”的笔顺：撇、横斜钩、撇、点' },
      { icon: '✏️', text: '每个字写两遍，再组一个词', tip: '中国、五星、大风、立正、正好' },
      { icon: '🇨🇳', text: '课文里的词读一读、写一写：中国、国旗、五星红旗、国歌、升起、立正', tip: '“国”是国字框，先写外面再写里面，最后封口' },
      { icon: '👂', text: '请爸爸妈妈报，盖住课本写一遍', tip: '错的再写三遍，明天早上再看一眼' },
    ],
  },
  {
    // 周五公开课：老师中午已带着整体读过，今晚读通读顺，明天还要带书
    date: '2026-12-09',
    taskId: 'chinese-reading',
    title: '《田鼠阿佛》读通读顺',
    teacher: '周五进行整本书阅读《田鼠阿佛》的展示课，今天中午已经带着孩子们整体读过。在家需要读一读，争取能够读通读顺。',
    steps: [
      { icon: '📚', text: '读《田鼠阿佛》15 分钟', tip: '点「开始计时」，时间到会响', timer: 15 },
      { icon: '🔁', text: '读得磕磕绊绊的句子，用手指着再读两遍', tip: '读通：不认错字、不加字、不漏字' },
      { icon: '🎤', text: '挑最喜欢的一页，读给爸爸妈妈听', tip: '读顺：一句话连着读，不一个字一个字地蹦' },
      { icon: '🏦', text: '在阅读银行里记下今天读的书' },
    ],
  },
  {
    date: '2026-12-09',
    taskId: 'pack-bag',
    title: '明天还要带《田鼠阿佛》',
    teacher: '孩子们明日还需要带上书。',
    steps: [
      { icon: '📖', text: '读完把《田鼠阿佛》放回书包', tip: '周五公开课要用' },
      { icon: '🎒', text: '书包按明天的课整理好' },
    ],
  },
  {
    // 12/8：小书包字词明天听写。新版会写 5 个字，教案只确定有“尺、本”，其余照课本田字格写，不列
    date: '2026-12-08',
    taskId: 'writing',
    title: '《小书包》字词，明天听写',
    teacher: '自主复习小书包字词，明日听写。',
    steps: [
      { icon: '👀', text: '翻到《小书包》后面的田字格，看要写的 5 个字（有“尺”和“本”）', tip: '看清每一笔从哪里起笔' },
      { icon: '✏️', text: '每个字写两遍，再组一个词', tip: '比如：尺子、本子' },
      { icon: '🎒', text: '文具词语读一读、写一写：书包、课本、作业本、铅笔、转笔刀、尺子', tip: '“铅、笔”都是竹字头，“作”是单人旁' },
      { icon: '👂', text: '请爸爸妈妈报，盖住课本写一遍', tip: '错的再写三遍，明天早上再看一眼' },
    ],
  },
  {
    // 周五班里公开课：整本书阅读《田鼠阿佛》展示课。有书的明天带去，今晚读一读、认认字
    date: '2026-12-08',
    taskId: 'chinese-reading',
    title: '读《田鼠阿佛》，准备周五公开课',
    teacher: '本周五有整本书阅读《田鼠阿佛》的展示课。有书的孩子明日把书带来，晚上可以读一读，认认字，做好准备。',
    steps: [
      { icon: '📚', text: '读《田鼠阿佛》15 分钟', tip: '点「开始计时」，时间到会响', timer: 15 },
      { icon: '🔍', text: '不认识的字圈出来，问问爸爸妈妈，再读一遍那一句', tip: '公开课上可能要读给大家听' },
      { icon: '💬', text: '说一说：阿佛采集了什么？冬天他给大家带来了什么？', tip: '昨天的读后感里就有，再讲一遍' },
      { icon: '🏦', text: '在阅读银行里记下今天读的书' },
    ],
  },
  {
    date: '2026-12-08',
    taskId: 'pack-bag',
    title: '带《田鼠阿佛》和立体图形学具',
    teacher: '有书的孩子明日把《田鼠阿佛》带来；如果有立体图形的学具可以带来，明天要进行搭一搭。',
    steps: [
      { icon: '📖', text: '把《田鼠阿佛》放进书包', tip: '周五公开课要用' },
      { icon: '🧊', text: '带上立体图形学具，没有的话带一两个积木或小盒子', tip: '明天数学课要搭一搭' },
      { icon: '🎒', text: '书包按明天的课整理好' },
    ],
  },
  {
    // 周四晚上提醒：周五公开课要带胶棒
    date: '2026-12-10',
    taskId: 'pack-bag',
    title: '明天公开课：带胶棒',
    teacher: '准备胶棒一只，周五带来。',
    steps: [
      { icon: '🧴', text: '胶棒放进书包', tip: '周五《田鼠阿佛》公开课要用' },
      { icon: '📖', text: '看看《田鼠阿佛》还在不在书包里（如果没留在学校）' },
      { icon: '🎒', text: '书包按明天的课整理好' },
    ],
  },
  {
    // 12/7 她请假，课上写的《日月明》课后生字在家补。会写字按家长核对的 2024 修订版课本田字格：
    // 《日月明》p.75 力男土木心，《对韵歌》p.73 云雨虫山水；组词是参考，老师指定了词就用老师的
    date: '2026-12-07',
    taskId: 'writing',
    title: '补写《日月明》生字，《对韵歌》《日月明》字词明天听写',
    teacher: '书写了《日月明》的课后生字；自主复习对韵歌和日月明字词明日听写。',
    steps: [
      { icon: '👀', text: '翻到课本第 75 页《日月明》的田字格：力、男、土、木、心', tip: '今天请假了，看清每一笔从哪里起笔' },
      { icon: '✍️', text: '新笔画“卧钩”：像躺着的钩子，“心”字的第二笔就是', tip: '“心”的笔顺：点、卧钩、点、点。先在本子上练三个卧钩' },
      { icon: '✏️', text: '力、男、土、木、心，每个字写两遍，再组一个词', tip: '力气、男生、泥土、木头、开心（老师给了词就用老师的）' },
      { icon: '📖', text: '第 73 页《对韵歌》的字写一遍：云、雨、虫、山、水', tip: '白云、下雨、小虫、高山、山水' },
      { icon: '👂', text: '请爸爸妈妈报，盖住课本写一遍', tip: '错的再写三遍，明天早上再看一眼' },
    ],
  },
  {
    // 12/7 和听写同一天，放在写字上。Yoyo 自己说的两句，只做了一点点润色，留她自己的话
    date: '2026-12-07',
    taskId: 'writing',
    title: '《阿佛》读后感',
    teacher: '写一写《阿佛》的读后感。',
    steps: [
      { icon: '🗣️', text: '先说给爸爸妈妈听：阿佛和别的小老鼠哪里不一样？', tip: '别的小老鼠采集玉米、坚果、小麦和稻草；阿佛采集的是阳光、颜色和词语' },
      {
        icon: '✏️',
        text: '照着下面抄：题目写在第一行中间，正文开头空两格',
        tip: '一笔一画写工整；不会写的字先写拼音',
        copy: { title: '《阿佛》读后感', paragraphs: ['阿佛和别的小老鼠不一样，他采集的东西也不一样。最后，他把采集的东西都分享给了伙伴们。'] },
      },
      { icon: '💭', text: '再加一句你自己的想法：我觉得阿佛……', tip: '接在上面那段话后面写，不用另起一段。用你自己的话，一句就够' },
    ],
  },
  {
    // 具体字词没有照片，不列，照课本课后的字词练
    date: '2026-11-30',
    taskId: 'writing',
    title: '《雨点儿》《四季》词语听写（明天听）',
    teacher: '练习《雨点儿》《四季》的词语听写，明日听。',
    steps: [
      { icon: '👀', text: '翻到《雨点儿》《四季》，把课后要写的字和词语读两遍', tip: '不会读的看拼音' },
      { icon: '✏️', text: '每个词写两遍', tip: '照着课本，一笔一画' },
      { icon: '👂', text: '请爸爸妈妈报，盖住课本写一遍', tip: '错的再写三遍，明天早上再看一眼' },
    ],
  },
  {
    // 周一有《雨点儿》录像课，要穿整套秋季校服；周日晚上整理书包时提醒
    date: '2026-11-29',
    taskId: 'pack-bag',
    title: '明天穿整套秋季校服',
    teacher: '下周有一节录像课讲授《雨点儿》，需要周一穿整套秋季校服。',
    steps: [
      { icon: '👕', text: '把整套秋季校服找出来，放在床头', tip: '上衣、裤子都要' },
      { icon: '🎒', text: '书包按明天的课整理好' },
      { icon: '📖', text: '睡前再读一遍《雨点儿》', tip: '录像课要用' },
    ],
  },
  {
    date: '2026-11-24',
    taskId: 'writing',
    title: '《江南》听写',
    teacher: '背诵江南，练习江南听写。',
    steps: [
      { icon: '👀', text: '翻到《江南》，把课后要写的字读两遍', tip: '不会读的看拼音' },
      { icon: '✏️', text: '每个字写两遍', tip: '照着课本，一笔一画' },
      { icon: '👂', text: '请爸爸妈妈报，盖住课本写一遍', tip: '错的再写三遍' },
    ],
  },
  {
    date: '2026-11-17',
    taskId: 'writing',
    title: '课后字词，准备听写',
    teacher: '自主练习本课课后字词，准备听写。',
    steps: [
      { icon: '👀', text: '翻到这一课后面的生字词，一个一个读两遍', tip: '不会读的看拼音' },
      { icon: '✏️', text: '每个字词写两遍', tip: '照着课本，一笔一画' },
      { icon: '👂', text: '请爸爸妈妈报，盖住课本写一遍', tip: '错的再写三遍' },
    ],
  },
]

/** 每天都有的卡：每日中文阅读，读满 15 分钟（可以用计时器），再记到阅读银行 */
const DAILY_NOTES: Omit<TaskNote, 'date'>[] = [
  {
    taskId: 'chinese-reading',
    title: '读书 15 分钟',
    teacher: '每日读书 15 分钟并记录在阅读银行。',
    steps: [
      { icon: '📚', text: '读书 15 分钟', tip: '点「开始计时」，时间到会响；不用计时器读够了也可以直接打勾', timer: 15 },
      { icon: '🏦', text: '在阅读银行里记下今天读的书' },
    ],
  },
]

/** 老师当天在这个任务上留的作业；同一天有好几份时合成一张卡，每份前面带个小标题 */
export function datedTaskNoteFor(taskId: string, today: string): TaskNote | undefined {
  const notes = TASK_NOTES.filter((n) => n.taskId === taskId && n.date === today)
  if (notes.length < 2) return notes[0]
  return {
    date: today,
    taskId,
    title: notes.map((n) => n.title).join('；'),
    teacher: notes.map((n) => n.teacher).join(' '),
    steps: notes.flatMap((n) => n.steps.map((s, i) => (i === 0 ? { ...s, head: n.title } : s))),
  }
}

/** 老师当天留的优先，没有就用每天都有的卡 */
export function taskNoteFor(taskId: string, today: string): TaskNote | undefined {
  const daily = DAILY_NOTES.find((n) => n.taskId === taskId)
  return datedTaskNoteFor(taskId, today) ?? (daily && { ...daily, date: today })
}
