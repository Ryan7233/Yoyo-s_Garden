/**
 * 伊顿英语课的课后内容：孩子看的单词卡和课本要点（家长的台词不放进来）。
 * 按日期放，只在那一天显示（周二的课周三就不显示了）。
 */
export interface WordCard {
  kind: 'word'
  word: string
  tag: string
  meaning: string
  spell: string[]
  tip: string
  family?: { head: string; tail: string }[]
  places?: string[]
  sentences: string[]
  remember?: { say: string; not: string }
}

export interface TopicCard {
  kind: 'topic'
  title: string
  tag: string
  weather: { word: string; icon: string; sentence: string }[]
  seasons: { word: string; sentence: string }[]
  talk: { q: string; a: string }[]
}

/** 课本里的动作词：边做动作边说整句，再和四季连起来 */
export interface VerbsCard {
  kind: 'verbs'
  title: string
  tag: string
  verbs: { word: string; icon: string; meaning: string; sentence: string }[]
  /** 问答那一栏的标题，默认 Which season? */
  talkTitle?: string
  talk: { q: string; a: string }[]
  remember?: { say: string; not: string }
}

/** 小书跟读：每两页一问一答 */
export interface BookCard {
  kind: 'book'
  title: string
  tag: string
  pages: { pages: string; icon: string; lead: string; q: string; a: string }[]
  words: string[]
}

/** 比较级：比两个用 -er + than，三个以上里“最……”用 the + -est */
export interface CompareCard {
  kind: 'compare'
  title: string
  tag: string
  rows: { icon: string; forms: [string, string, string]; two: string; most: string }[]
  talk?: { q: string; a: string }[]
  remember?: { say: string; not: string }
}

/** 问答练习：this / that 游戏、口头彩排 */
export interface TalkCard {
  kind: 'talk'
  title: string
  tag: string
  tip?: string
  /** 两三句话的小短文，放在问题上面：先自己读，再回答（练 there、it、but 这些词指什么） */
  story?: string[]
  /** 书末题对着看的书页（家长放过书页图才显示，见 db/books.ts） */
  book?: { id: string; pages: number[] }
  talk: { q: string; a: string }[]
}

/** 复习这周的词：点词听发音，每个词一句；zh 是词义（主教材的新词要记意思） */
export interface ReviewCard {
  kind: 'review'
  title: string
  tag: string
  tip?: string
  words: { word: string; sentence: string; zh?: string }[]
  /** 遮住词：听音 → 写在纸上 → 点开自己对 */
  cover?: boolean
}

/** 一组新词带图：点一下听“词 + 句子”，按组分（陆地 / 天空 / 水；植物的种类 / 部位；吃的是哪个部位；动物的家） */
export interface LandWord {
  word: string
  icon: string
  sentence: string
  group: (typeof PLACE_GROUPS)[number]['id']
}

const PLACE_GROUPS = [
  { id: 'land', en: 'Land', icon: '⛰️', zh: '陆地' },
  { id: 'air', en: 'Air', icon: '☁️', zh: '天空' },
  { id: 'water', en: 'Water', icon: '💧', zh: '水' },
  // Unit 5 A World of Plants
  { id: 'kinds', en: 'Kinds of Plants', icon: '🌱', zh: '植物的种类' },
  { id: 'parts', en: 'Parts of a Plant', icon: '🌿', zh: '植物的部位' },
  { id: 'root', en: 'Roots', icon: '🥕', zh: '根' },
  { id: 'leaf', en: 'Leaves', icon: '🍃', zh: '叶' },
  { id: 'flower', en: 'Flowers', icon: '🌼', zh: '花' },
  { id: 'fruit', en: 'Fruits', icon: '🍎', zh: '果实' },
  { id: 'seed', en: 'Seeds', icon: '🌰', zh: '种子' },
  // Unit 6 A World of Animals
  { id: 'forest', en: 'Forest', icon: '🌲', zh: '森林' },
  { id: 'grassland', en: 'Grassland', icon: '🌾', zh: '草原' },
  { id: 'desert', en: 'Desert', icon: '🏜️', zh: '沙漠' },
  { id: 'cold', en: 'Cold Places', icon: '🧊', zh: '很冷的地方' },
  { id: 'ocean', en: 'Ocean', icon: '🌊', zh: '海洋' },
] as const

/** 这组词用到的分组，按上面的顺序 */
export function groupsOf(words: LandWord[]) {
  return PLACE_GROUPS.filter((g) => words.some((w) => w.group === g.id))
}

export interface VocabCard {
  kind: 'vocab'
  title: string
  tag: string
  tip?: string
  words: LandWord[]
}

/** 拖拽分类：把卡片拖进 Land / Water 框，放错弹回，全对算完成 */
export interface SortCard {
  kind: 'sort'
  title: string
  tag: string
  words: LandWord[]
}

/** 看完视频的勾选题（可多选），点“对答案”显示对错 */
export interface PickCard {
  kind: 'pick'
  title: string
  tag: string
  tip?: string
  question: string
  options: { word: string; icon: string }[]
  answers: string[]
}

/** 课文跟读：分几段，每段几句；words 是每段下面的 Words to Know */
export interface ReadCard {
  kind: 'read'
  title: string
  tag: string
  tip?: string
  /** 课外书编号：家长放过书页图（db/books.ts）时，封面和每段的 pages 显示在文字上面 */
  book?: string
  sections: { label?: string; pages?: number[]; lines: string[]; words?: { word: string; note: string }[] }[]
}

/** 纸面作业的看图提示：App 里不答题，只给图、选项点读、词库 */
export interface PaperCard {
  kind: 'paper'
  title: string
  tag: string
  tip?: string
  bank?: string[]
  /** abc：选项前标 a. b. c.（和课本一样） */
  items: { n: string; icon?: string; text: string; options?: string[]; abc?: boolean; tip?: string }[]
  /** 选项是造句的例句：先盖住，自己说、自己写完再点开看 */
  cover?: boolean
  /** 参考答案：只给家长看（输家长密码才显示），孩子先自己做 */
  answers?: string[]
}

/** 老师发的海报：整张图，点开能看清 */
export interface PosterCard {
  kind: 'poster'
  title: string
  tag: string
  tip?: string
  image: string
  /** 海报上的句子，点读用 */
  lines?: string[]
}

/** am / are / is 配对：出一个代词，选对的那个词，读出整句 */
export interface MatchCard {
  kind: 'match'
  title: string
  tag: string
  tip?: string
  choices: string[]
  /** 每个代词两句：第一轮用第一句，第二轮用第二句 */
  items: { who: string; answer: string; sentences: [string, string] }[]
}

/** 英语认时间：一排钟面，每个配一句，点了听（钟面画到分钟） */
export interface ClocksCard {
  kind: 'clocks'
  title: string
  tag: string
  tip?: string
  times: { time: string; say: string; also?: string }[]
}

/** part：从这张起是“第几次做”（一天分几次，中间可以歇）；optional：选读，不翻也能交作业 */
export type LessonCard = (WordCard | TopicCard | VerbsCard | BookCard | CompareCard | TalkCard | ReviewCard | VocabCard | SortCard | PickCard | ReadCard | PaperCard | PosterCard | MatchCard | ClocksCard) & { part?: string; optional?: boolean }

export interface EtonLesson {
  date: string
  title: string
  /** 任务牌上写的“今天：……”，让孩子一看就知道做什么；不写就用第一张卡的名字 */
  today?: string
  cards: LessonCard[]
}

/** 小书 What Season Is It?（Level C）：周三跟读，周五自己读，周日读给家人听 */
const SEASON_BOOK: Omit<BookCard, 'tag'> = {
  kind: 'book',
  title: 'What Season Is It?',
  pages: [
    { pages: '3–4', icon: '🍂', lead: 'The leaves change color.', q: 'When do leaves change color?', a: 'Leaves change color in fall.' },
    { pages: '5–6', icon: '❄️', lead: 'The snow falls.', q: 'When does snow fall?', a: 'Snow falls in winter.' },
    { pages: '7–8', icon: '🌷', lead: 'The flowers grow.', q: 'When do flowers grow?', a: 'Flowers grow in spring.' },
    { pages: '9–10', icon: '☀️', lead: 'The days become hot.', q: 'When do days become hot?', a: 'Days become hot in summer.' },
  ],
  words: ['change', 'fall', 'grow', 'spring', 'summer', 'winter'],
}

/** 比较级三组（教案“比较级造句”），周四、周五、周六用 */
const HOT = { icon: '☀️', forms: ['hot', 'hotter', 'the hottest'], two: 'Summer is hotter than spring.', most: 'Summer is the hottest season.' } as CompareCard['rows'][number]
const COLD = { icon: '❄️', forms: ['cold', 'colder', 'the coldest'], two: 'Winter is colder than fall.', most: 'Winter is the coldest season.' } as CompareCard['rows'][number]
const SMALL = { icon: '🥤', forms: ['small', 'smaller', 'the smallest'], two: 'My brother is smaller than me.', most: 'The blue cup is the smallest.' } as CompareCard['rows'][number]

/** 周六的三张卡：周日补作业时也放进周日的课里 */
const THAT_CARD: WordCard = {
  kind: 'word',
  word: 'that',
  tag: 'Sight Words 14',
  meaning: '那个',
  spell: ['T', 'H', 'A', 'T'],
  tip: 'that = over there 👉',
  sentences: ['That is a bird.', 'Look at that!', 'What is that?'],
  remember: { say: 'What is that?', not: 'What that?' },
}

const THIS_THAT_GAME: TalkCard = {
  kind: 'talk',
  title: 'This or That?',
  tag: 'Sight Words · Game',
  tip: 'Near me: this 👇 Over there: that 👉',
  talk: [
    { q: 'What is this?', a: 'This is my pencil.' },
    { q: 'What is that?', a: 'That is the door.' },
    { q: 'Is this your cup?', a: 'Yes, this is my cup.' },
    { q: 'Is that a bird?', a: 'Yes, that is a bird.' },
  ],
}

const SIX_SENTENCES: CompareCard = {
  kind: 'compare',
  title: 'Write 6 Sentences',
  tag: 'Reading Key K1 · Notebook',
  rows: [HOT, COLD, SMALL],
  remember: { say: 'than', not: 'then' },
}

// ---- Unit 2 Our Land and Water（11/12–11/15）----

/** 课本第 10 页 / 老师词汇海报的 9 个词 */
const LAND_WATER: LandWord[] = [
  { word: 'mountain', icon: '🏔️', sentence: 'The mountain is high.', group: 'land' },
  { word: 'hill', icon: '⛰️', sentence: 'The hill is low.', group: 'land' },
  { word: 'valley', icon: '🏞️', sentence: 'The valley is between two mountains.', group: 'land' },
  { word: 'plain', icon: '🌾', sentence: 'The plain is flat.', group: 'land' },
  { word: 'desert', icon: '🏜️', sentence: 'The desert is dry.', group: 'land' },
  { word: 'island', icon: '🏝️', sentence: 'Water is all around the island.', group: 'land' },
  { word: 'ocean', icon: '🌊', sentence: 'The ocean is very big.', group: 'water' },
  { word: 'lake', icon: '🦆', sentence: 'The lake has land all around it.', group: 'water' },
  { word: 'river', icon: '🛶', sentence: 'The river flows to the sea.', group: 'water' },
]

const LAND_WATER_CARD: VocabCard = {
  kind: 'vocab',
  title: 'Our Land and Water',
  tag: 'Reading Key K1 · Unit 2 · p. 10',
  tip: 'Tap a picture. Listen and say it!',
  words: LAND_WATER,
}

const BROOM_VIDEO = 'Room on the Broom · Video'

/** 老师发的简化版故事 5 段 */
const STORY: ReadCard['sections'] = [
  {
    label: '01 Meet the travellers',
    lines: ['A witch has a flying broom.', 'Her cat rides with her.', 'They fly high in the sky.', 'The witch wears a tall hat.', 'She has a bow and a wand.', 'The wind begins to blow.'],
    words: [{ word: 'witch', note: 'a woman who can do magic' }, { word: 'broom', note: 'a brush with a long handle' }, { word: 'wand', note: 'a stick used for magic' }],
  },
  {
    label: '02 Lost and found',
    lines: ['The wind blows the hat away.', 'A dog finds it and gives it back.', 'Then the witch loses her bow.', 'A bird brings the bow to her.', 'Later, her wand falls down.', 'A frog finds the missing wand.'],
    words: [{ word: 'find', note: 'to see something you were looking for' }, { word: 'bring', note: 'to carry something to someone' }, { word: 'missing', note: 'lost; not where it should be' }],
  },
  {
    label: '03 A crowded ride',
    lines: ['The witch lets her new friends ride.', 'Now five travellers share the broom.', 'There is very little space.', 'The frog jumps with excitement.', 'Suddenly, the broom breaks.', 'The animals fall into the mud.'],
    words: [{ word: 'share', note: 'to use something with other people' }, { word: 'space', note: 'an empty place for something' }, { word: 'mud', note: 'wet, soft earth' }],
  },
  {
    label: '04 Friends to the rescue',
    lines: ['A hungry dragon sees the witch.', 'She needs help from her friends.', 'The animals hide together in mud.', 'They look like one big creature.', 'The dragon is scared and leaves.', 'The friends have saved the witch.'],
    words: [{ word: 'dragon', note: 'a make-believe creature' }, { word: 'scared', note: 'afraid of something' }, { word: 'save', note: 'to help someone out of danger' }],
  },
  {
    label: '05 A better broom',
    lines: ['The witch makes a magical mixture.', 'Then she uses a spell.', 'A wonderful new broom appears.', 'It has space for every friend.', 'They can all travel together.', 'Helping and sharing make them happy.'],
    words: [{ word: 'mixture', note: 'things put together' }, { word: 'spell', note: 'words used to make magic happen' }, { word: 'together', note: 'with each other' }],
  },
]

/** 复述提示：每段一两句，用自己的话说 */
const RETELL: ReadCard = {
  kind: 'read',
  title: 'Tell the Story',
  tag: 'Retell · Next class',
  tip: 'Say one or two sentences for each part. Your own words are OK!',
  sections: [
    { label: '01 Meet the travellers', lines: ['A witch and her cat fly on a broom.'] },
    { label: '02 Lost and found', lines: ['The wind blows away her hat, her bow and her wand.', 'A dog, a bird and a frog find them.'] },
    { label: '03 A crowded ride', lines: ['They all ride on the broom.', 'The broom breaks.'] },
    { label: '04 Friends to the rescue', lines: ['A dragon wants to eat the witch.', 'The friends scare the dragon away.'] },
    { label: '05 A better broom', lines: ['The witch makes a new broom.', 'There is room for every friend.'] },
  ],
}

const storyCard = (from: number, to: number): ReadCard => ({
  kind: 'read',
  title: 'Room on the Broom',
  tag: `Story · Part ${from}–${to}`,
  tip: 'Read slowly. Pause at each full stop.',
  sections: STORY.slice(from - 1, to),
})

/** 课本第 13 页 Check Understanding 1–4：在课本上做，这里只给看图提示 */
const CHECK_P13: PaperCard = {
  kind: 'paper',
  title: 'Check Understanding',
  tag: 'Reading Key K1 · p. 13 · No. 1–4',
  tip: 'Do it in your book ✏️ Tap a word to hear it.',
  items: [
    { n: '1', icon: '🏜️ 🏝️', text: 'Which land does each picture show?', tip: 'Write a word under each picture. Copy it from the word cards ✍️' },
    { n: '2', icon: '⬆️', text: 'What is the highest form of land?', options: ['a hill', 'a valley', 'a mountain'], abc: true },
    { n: '3', icon: '➖', text: 'What is flat land called?', options: ['a valley', 'a plain', 'a hill'], abc: true },
    { n: '4', icon: '🌊', text: 'A ____ flows into an ocean.', options: ['lake', 'river', 'island'], abc: true },
  ],
}

// ---- Unit 3 We Are Friends（11/17–11/22，Sight Word Key 第 16–21 页）----

const U3 = 'Sight Word Key · Unit 3'
const poster = (title: string, image: string, lines?: string[], tip?: string): PosterCard => ({ kind: 'poster', title, tag: 'Poster', image: `eton/${image}.jpg`, lines, tip })

/** 练习册一词一页：①涂色 ②描写 ③圈词 ④拼写格自己做，⑤和家长一起造句 */
const workbook = (pages: [number, string, string][], own: string[], tip = '①涂色 ②描写 ③圈词 ④拼写格，自己做。⑤先读书上的句子，再写一句自己的。'): PaperCard => ({
  kind: 'paper',
  title: `Workbook · Sight Word ${pages[0][0]}–${pages[pages.length - 1][0]}`,
  tag: 'Workbook 1 · Make nice sentences',
  tip,
  items: [
    ...pages.map(([n, text, hint]) => ({ n: String(n), text, tip: hint })),
    { n: '⑤', text: 'My own sentence:', options: own },
  ],
})

const U3_WORDS: { word: string; sentence: string }[] = [
  { word: 'I', sentence: 'I am Tom.' },
  { word: 'am', sentence: 'I am a girl.' },
  { word: 'you', sentence: 'I love you.' },
  { word: 'are', sentence: 'You are tall.' },
  { word: 'we', sentence: 'We win!' },
  { word: 'they', sentence: 'They play ball.' },
  { word: 'he', sentence: 'He is my friend.' },
  { word: 'she', sentence: 'She is my teacher.' },
]

const AM_ARE_IS: MatchCard = {
  kind: 'match',
  title: 'am, are or is?',
  tag: 'Unit 3 · Game',
  tip: 'I am · You / We / They are · He / She is',
  choices: ['am', 'are', 'is'],
  items: [
    { who: 'I', answer: 'am', sentences: ['I am happy.', 'I am at home.'] },
    { who: 'You', answer: 'are', sentences: ['You are my friend.', 'You are tall.'] },
    { who: 'We', answer: 'are', sentences: ['We are friends.', 'We are a family.'] },
    { who: 'They', answer: 'are', sentences: ['They are friends.', 'They are at school.'] },
    { who: 'He', answer: 'is', sentences: ['He is my friend.', 'He is my brother.'] },
    { who: 'She', answer: 'is', sentences: ['She is my teacher.', 'She is my mom.'] },
  ],
}

// ---- Unit 4 It Is My Book（12/1–12/6）----
const U4 = 'Sight Word Key · Unit 4'
const U4_WORDS: { word: string; sentence: string }[] = [
  { word: 'it', sentence: 'It is my book.' },
  { word: 'my', sentence: 'My bag is red.' },
  { word: 'your', sentence: 'Is it your book?' },
  { word: 'his', sentence: 'His name is Tom.' },
  { word: 'her', sentence: 'Her bag is red.' },
  { word: 'our', sentence: 'This is our home.' },
  { word: 'its', sentence: 'Its tail is long.' },
  { word: 'their', sentence: 'Their ball is blue.' },
]

// 主教材 American Textbook Unit 3 Many Jobs（11/30 开始，课文没讲完）：作业是复习词和词义、每个新词试着说句子、自己试读课文。
// 课后 Check Understanding 老师说这周不用做。词的例句用老师发的 Picture Lesson。
const AT3 = 'American Textbook · Unit 3'
const MANY_JOBS_TEXT: ReadCard = {
  kind: 'read',
  title: 'Many Jobs',
  tag: `${AT3} · p.18–19`,
  tip: '自己试着读，读不出来的点一下听。读完说说：What are your jobs at home? 课后的题这周不用做。',
  sections: [
    {
      label: 'At Home',
      lines: ['My name is John. This is my home.', 'I do lots of jobs to help at home.', 'I feed my dog. I water the plants.', 'I help my mom cook dinner.', 'What are your jobs at home?'],
      words: [{ word: 'lots of', note: '很多' }],
    },
    {
      label: 'What Is a Job?',
      lines: ['A job is the work people do.', 'Most people have jobs to earn money.', 'There are many kinds of jobs.', 'Farmers grow fruits and vegetables.', 'Some workers work in factories.'],
      // 词卡写原形：课文里是 kinds、factories
      words: [{ word: 'kind', note: '种类' }, { word: 'factory', note: '工厂（很多个：factories）' }],
    },
    {
      label: 'Service Jobs',
      lines: ['Some people have service jobs.', 'A waiter serves food at a restaurant.', 'A doctor helps people who are sick.'],
    },
    {
      label: 'Community Jobs',
      lines: ['Some people work for the community.', 'Firefighters put out dangerous fires.', 'Police officers work for the safety of the community.'],
      words: [{ word: 'community', note: '社区' }, { word: 'dangerous', note: '危险的' }, { word: 'safety', note: '安全' }],
    },
    {
      label: 'Volunteers',
      lines: ['Some workers are volunteers.', 'Volunteers work for free to help others.', 'Some volunteers serve food to homeless people.', 'Some volunteers work at hospitals.', 'All kinds of work are important.', 'What kind of work would you like to do?'],
      // 词卡写原形：课文里是 volunteers、hospitals
      words: [{ word: 'volunteer', note: '志愿者' }, { word: 'homeless', note: '无家可归的' }, { word: 'hospital', note: '医院' }, { word: 'important', note: '重要的' }],
    },
  ],
}

// 主教材 Unit 4 Transportation（12/7 的课：先复习 Unit 3 Many Jobs，再开始 Unit 4；老师说词很简单，下节课接着讲）。
// 上周漏了，12/14 补：职业配动作、交通工具按陆地 / 天空 / 水分、四个动作词 ride、take、carry、transport。
// 课文里 Jenny 骑车上学，有时坐校车；火车一次能运很多东西，渡轮载人
const AT4 = 'American Textbook · Unit 4'
const TRANSPORT: LandWord[] = [
  { word: 'bicycle', icon: '🚲', sentence: 'Jenny rides her bicycle to school.', group: 'land' },
  { word: 'car', icon: '🚗', sentence: 'We go to the park by car.', group: 'land' },
  { word: 'bus', icon: '🚌', sentence: 'Sometimes Jenny takes the school bus.', group: 'land' },
  { word: 'train', icon: '🚆', sentence: 'A train can carry many things.', group: 'land' },
  { word: 'subway', icon: '🚇', sentence: 'The subway goes under the ground.', group: 'land' },
  { word: 'truck', icon: '🚚', sentence: 'Trucks carry boxes.', group: 'land' },
  { word: 'airplane', icon: '✈️', sentence: 'The airplane flies in the sky.', group: 'air' },
  { word: 'helicopter', icon: '🚁', sentence: 'A helicopter can fly up and down.', group: 'air' },
  { word: 'jet', icon: '🛩️', sentence: 'A jet flies very fast.', group: 'air' },
  { word: 'ship', icon: '🛳️', sentence: 'The big ship sails on the sea.', group: 'water' },
  { word: 'ferry', icon: '⛴️', sentence: 'Ferries transport people.', group: 'water' },
  { word: 'cargo ship', icon: '🚢', sentence: 'A cargo ship carries big boxes.', group: 'water' },
]

// ---- Unit 4 学完 + 四个单元总复习（12/15–12/20，下周一上课交）----
// 老师的作业：① 复习动词，自己造句（发了 Transportation Verbs 海报）② 自己独立做 Review Test 1（p.27–28，by yourself）
// ③ 回答 5 个关于课文的问题（给了说话的开头）。另外复习单元单词、再读课文。
// 课上老师反复做的：读一段 → 合上书看着老师 → 用整句回答追问。所以每次读完都接一张“合上书说”的问答卡。
// 课文按老师视频里的书页逐句核对过（书页上没有小标题，下面的小标题是为了分段加的）
const U4_STORY = 'American Textbook · Unit 4 · Story'
const TRANSPORT_STORY: ReadCard['sections'] = [
  {
    label: 'Jenny',
    lines: ['Jenny is a student.', 'She rides her bike to school.', 'Sometimes she takes the school bus, too.', 'The bike and the school bus are her transportation.', 'Transportation moves people or things from one place to another.', 'What kinds of transportation do you use?'],
    words: [{ word: 'sometimes', note: '有时候' }, { word: 'from one place to another', note: '从一个地方到另一个地方' }],
  },
  { label: 'Going to Work', lines: ['Some people drive their cars to work.', 'Some people take the subway to work.', 'Some people take buses to work.'], words: [{ word: 'subway', note: '地铁' }] },
  {
    label: 'A Lot of Things',
    lines: ['Some kinds of transportation move a lot of things at one time.', 'A delivery truck delivers things to people.', 'A tanker truck carries oil and gas.', 'A train can also carry a lot of things at one time.'],
    words: [{ word: 'at one time', note: '一次' }, { word: 'deliver', note: '送（货）' }, { word: 'tanker truck', note: '油罐车' }, { word: 'oil and gas', note: '油和气' }],
  },
  { label: 'In the Air', lines: ['Airplanes and helicopters move in the air.', 'Airplanes can fly around the world to transport people and goods.'], words: [{ word: 'around the world', note: '全世界' }, { word: 'goods', note: '货物' }] },
  { label: 'On the Water', lines: ['People also travel on the water.', 'Many ships and ferries transport people and goods.'], words: [{ word: 'travel', note: '出行' }] },
]
const transportCard = (from: number, to: number, tip: string): ReadCard => ({ kind: 'read', title: 'Transportation', tag: U4_STORY, tip, sections: TRANSPORT_STORY.slice(from, to) })

/** 老师发的动词海报：TAKE、RIDE、DRIVE、CARRY、TRANSPORT 各四句 */
const VERB_LINES = {
  take: ['On rainy days, I take the bus home.', 'Ella takes the subway to her piano lesson.', 'Let’s take a taxi to the station.', 'We take the ferry to visit our cousins.'],
  ride: ['Ben rides his bike along the river.', 'My sister and I ride the school bus together.', 'Can I ride in the front seat?', 'The children ride their scooters around the playground.'],
  drive: ['Ava’s dad drives her to swimming lessons.', 'Who drives the school bus?', 'The farmer drives a tractor across the field.', 'My grandmother drives to the market on Saturdays.'],
  carry: ['The little boat carries six people.', 'I carry my backpack onto the train.', 'That truck carries bags of rice.', 'Can you help me carry this box to the car?'],
  transport: ['The ferry transports passengers from the island to the city.', 'Trucks transport milk from farms to stores.', 'A cargo ship transports furniture across the ocean.', 'This train transports workers from nearby towns to the city.'],
}
const VERBS_POSTER = (lines: string[], tip: string): PosterCard => ({ kind: 'poster', title: 'Transportation Verbs', tag: `${AT4} · Teacher’s poster`, image: 'eton/u4-transport-verbs.jpg', lines, tip })

/** Review Test 1（p.27–28）：在书上自己做，App 里只有题目和词库，答案要家长密码 */
const RT1 = 'American Textbook · Review Test 1'
const BY_YOURSELF = '老师说要自己做（by yourself）。三步：① 把句子自己读出来 ② 词库里的词一个一个放进去试，读通的就是它 ③ 写完把整句再读一遍。实在读不出的词再点一下听。'
const rt1 = (part: string, page: number, title: string, tip: string, items: PaperCard['items'], answers: string[], bank?: string[]): PaperCard => ({
  kind: 'paper',
  title: `Review Test 1 · ${part} · ${title}`,
  tag: `${RT1} · p.${page}`,
  tip,
  bank,
  items,
  answers,
})

/** 老师留的 5 个课文问题（Look back at the story），答句是示范：先让她自己说 */
const STORY_Q = [
  { q: 'Jenny rides her bike to school. What does she sometimes take instead?', a: 'In the story, Jenny sometimes takes the school bus.' },
  { q: 'What three ways of getting to work does the story tell us about?', a: 'Some people drive their cars, some people take the subway, and some people take buses.' },
  { q: 'How is a school bus different from a delivery truck? What does each one carry?', a: 'A school bus carries students, and a delivery truck carries things to people.' },
  { q: 'The story says airplanes can transport people and goods. Can you give an example of each?', a: 'Airplanes carry people on trips. Airplanes also carry goods, like boxes and letters.' },
  // 课文里“一次运很多东西”举了送货车、油罐车、火车；送货车运的是各种东西，最贴“many things”。说油罐车也算对
  { q: 'Which vehicles in the story can carry many things at once? Can you name two?', a: 'A train and a delivery truck can carry many things at once.' },
]

// ---- Units 1–4 总复习（12/8–12/13）：Sight Word Key 1 · Review Test + Fun Story The Three Little Pigs ----
// 老师：班上常把 he / his、there / their 搞混；作业是复习 4 个单元 32 个词并会拼写、读熟故事、
// 做 Review Test 的 A、C、D（B 听力不用做）、每个词快速造句。下节课还玩 Review Game 棋盘。
const REVIEW = 'Sight Word Key · Units 1–4'
const U1_REVIEW: { word: string; sentence: string }[] = [
  { word: 'see', sentence: 'I see a bird.' },
  { word: 'a', sentence: 'I have a kite.' },
  { word: 'an', sentence: 'I see an apple.' },
  { word: 'the', sentence: 'The sun is up.' },
  { word: 'red', sentence: 'My hat is red.' },
  { word: 'yellow', sentence: 'The duck is yellow.' },
  { word: 'blue', sentence: 'The sky is blue.' },
  { word: 'green', sentence: 'The leaf is green.' },
]
const U2_REVIEW: { word: string; sentence: string }[] = [
  { word: 'look', sentence: 'Look at the moon.' },
  { word: 'at', sentence: 'I am at school.' },
  { word: 'me', sentence: 'Come with me.' },
  { word: 'who', sentence: 'Who is there?' },
  { word: 'this', sentence: 'This is my pen.' },
  { word: 'that', sentence: 'That is a tree.' },
  { word: 'is', sentence: 'She is happy.' },
  { word: 'not', sentence: 'I am not cold.' },
]
const U3_REVIEW: { word: string; sentence: string }[] = [
  { word: 'I', sentence: 'I like cats.' },
  { word: 'am', sentence: 'I am six.' },
  { word: 'you', sentence: 'You can jump.' },
  { word: 'are', sentence: 'We are ready.' },
  { word: 'we', sentence: 'We play together.' },
  { word: 'they', sentence: 'They like dogs.' },
  { word: 'he', sentence: 'He has a ball.' },
  { word: 'she', sentence: 'She can run.' },
]
const U4_REVIEW: { word: string; sentence: string }[] = [
  { word: 'it', sentence: 'It is a book.' },
  { word: 'my', sentence: 'This is my bag.' },
  { word: 'your', sentence: 'Is this your hat?' },
  { word: 'his', sentence: 'That is his bike.' },
  { word: 'her', sentence: 'This is her coat.' },
  { word: 'our', sentence: 'This is our room.' },
  { word: 'its', sentence: 'The dog wags its tail.' },
  { word: 'their', sentence: 'Those are their shoes.' },
]
const spellUnit = (n: number, words: { word: string; sentence: string }[], tip: string): ReviewCard => ({
  kind: 'review',
  title: `Unit ${n} · 8 Words`,
  tag: `Sight Word Key · Unit ${n} · Dictation`,
  tip,
  words,
})

/** Fun Story · The Three Little Pigs（Sight Word Key 1 p.28–31）：4 页，每页两段 */
const PIGS: ReadCard['sections'] = [
  { label: 'p.28 · The yellow house', lines: ['A hungry wolf looks for food.', 'There is a pig in a yellow house.'], words: [{ word: 'hungry', note: '饿的' }, { word: 'wolf', note: '狼' }, { word: 'look for', note: '找' }] },
  { lines: ['“Little pig, let me in.”', '“No! This is my house.”', 'Whoosh! The wolf blows the house down.'], words: [{ word: 'let me in', note: '让我进去' }, { word: 'blow down', note: '吹倒' }] },
  { label: 'p.29 · The green house', lines: ['The wolf is still hungry.', 'There are two pigs in a green house.'], words: [{ word: 'still', note: '还是' }] },
  { lines: ['“Little pigs, let me in.”', '“No! This is our house.”', 'Whoosh! The wolf blows the house down.'] },
  { label: 'p.30 · The red house', lines: ['The wolf is very, very hungry.', 'There are three pigs in a red house.'] },
  { lines: ['“Little pigs, let me in.”', '“No! We do not like you.”', 'This time, the house does not blow down.'], words: [{ word: 'this time', note: '这一次' }] },
  { label: 'p.31 · Up on the roof', lines: ['The wolf goes up to the roof.', '“Hurry!”', 'The pigs put a pot of water on the fire.'], words: [{ word: 'roof', note: '屋顶' }, { word: 'hurry', note: '快点' }, { word: 'pot', note: '锅' }, { word: 'fire', note: '火' }] },
  { lines: ['Splash! The wolf falls in the water.', '“Ahh! My tail!”', 'The wolf runs away.'], words: [{ word: 'fall in', note: '掉进' }, { word: 'run away', note: '逃跑' }] },
]
const pigsPages = (from: number, to: number) => {
  const a = 28 + Math.floor(from / 2)
  const b = 28 + Math.floor((to - 1) / 2)
  return b > a ? `p.${a}–${b}` : `p.${a}`
}
const pigsCard = (from: number, to: number, tip: string): ReadCard => ({
  kind: 'read',
  title: 'The Three Little Pigs',
  tag: `Fun Story · Units 1–4 · ${pigsPages(from, to)}`,
  tip,
  sections: PIGS.slice(from, to),
})

const testPaper = (letter: 'A' | 'C' | 'D', page: number, title: string, tip: string, items: PaperCard['items'], bank?: string[]): PaperCard => ({
  kind: 'paper',
  title: `Review Test ${letter} · ${title}`,
  tag: `${REVIEW} · Review Test p.${page}`,
  tip,
  bank,
  items,
})

/** he / his、you / your：空格后面的半句一直看得见 */
const HE_HIS: MatchCard = {
  kind: 'match',
  title: 'he or his? you or your?',
  tag: 'Units 3–4 · Tricky words',
  tip: 'he 他（在做事）· his 他的（东西）· you 你 · your 你的',
  choices: ['he', 'his', 'you', 'your'],
  items: [
    { who: '', answer: 'he', sentences: ['He is riding a bike.', 'He is my brother.'] },
    // 只有一个能填对：前面加一句语境（Tom 的东西用 his，递给你的用 your）
    { who: 'Tom has a bike. This is', answer: 'his', sentences: ['Tom has a bike. This is his bike.', 'Tom has a bike. This is his blue bike.'] },
    { who: 'Is', answer: 'he', sentences: ['Is he your friend?', 'Is he happy?'] },
    { who: 'Tom has a dog. Tom loves', answer: 'his', sentences: ['Tom has a dog. Tom loves his dog.', 'Tom has a dog. Tom loves his dog very much.'] },
    { who: '', answer: 'you', sentences: ['You are wearing a hat.', 'You are my friend.'] },
    { who: 'Mia, is this', answer: 'your', sentences: ['Mia, is this your hat? Yes, it is my hat.', 'Mia, is this your pencil? Yes, it is my pencil.'] },
  ],
}

/** there / their：读起来一样，写法不一样 */
const THERE_THEIR: MatchCard = {
  kind: 'match',
  title: 'there or their?',
  tag: 'Unit 4 · Tricky words',
  tip: 'there 那里 / 有（地方）· their 他们的（东西）。读起来一样，写法不一样！',
  choices: ['there', 'their'],
  items: [
    { who: '', answer: 'there', sentences: ['There is a pig in a yellow house.', 'There are two pigs in a green house.'] },
    { who: 'Those are', answer: 'their', sentences: ['Those are their shoes.', 'Those are their toys.'] },
    { who: 'The shoes are over', answer: 'there', sentences: ['The shoes are over there.', 'The shoes are over there, by the door.'] },
    { who: 'The pigs love', answer: 'their', sentences: ['The pigs love their red house.', 'The pigs love their house.'] },
    { who: 'Tom and Mia like', answer: 'their', sentences: ['Tom and Mia like their school.', 'Tom and Mia like their teacher.'] },
    { who: 'Look! The wolf is', answer: 'there', sentences: ['Look! The wolf is there.', 'Look! The wolf is there, on the roof.'] },
  ],
}

const WHICH_WORD = poster(
  'Which Word Do I Use?',
  'which-word',
  ['He is riding a bike.', 'This is his bike.', 'You are wearing a hat.', 'This is your hat.', 'The shoes are over there.', 'Those are their shoes.'],
  '老师说班上常搞混这几组。上下两句一起读：he 是“他”，his 是“他的”。',
)

// ---- 12/22–12/27：主教材 Unit 5 A World of Plants + Sight Word Key Unit 5 Yes, I Can! ----
// 老师的作业：① 看老师发的图把植物讲一遍（Tell me all about plants，下次课前可以录视频）② 读课外书 Plants（Science A–Z）
// ③ 复习前面单元的词；Review Test 第二页没做完的补完 ④ Unit 5 练习册上的造句没写完的写完，自己造句、检查拼写（10 号视频）。
// 课本第 36 页：Key Words（grass、trees、flowers、vegetables；flower、fruit、leaf、stem、roots），Power Verbs（grow、live、hold），
// Word Families（roots / stems 粗细，leaves 大小，fruits 有没有，seeds 大小）。课外书 Plants 按 PDF 逐页录入。
// 每天：周二到周五各学两个 Unit 5 的词（就是当天拼写的新词）+ 一点植物；周六多一些；周日把一周串起来、录复述视频。
const AT5 = 'American Textbook · Unit 5'
const U5 = 'Sight Word Key · Unit 5'
const PLANTS_BOOK = 'Extra Book · Plants'

/** 课本第 36 页的词，例句用课外书 Plants 第 6–8 页的句子 */
const PLANT_WORDS: LandWord[] = [
  { word: 'grass', icon: '🌾', sentence: 'Grass has soft stems.', group: 'kinds' },
  { word: 'trees', icon: '🌳', sentence: 'Trees have hard stems.', group: 'kinds' },
  { word: 'flowers', icon: '🌸', sentence: 'Flowers make seeds.', group: 'kinds' },
  { word: 'vegetables', icon: '🥬', sentence: 'We grow vegetables in our garden.', group: 'kinds' },
  { word: 'roots', icon: '🥕', sentence: 'Roots take in water.', group: 'parts' },
  { word: 'stem', icon: '🌱', sentence: 'The stem carries water from the roots to the leaves.', group: 'parts' },
  { word: 'leaf', icon: '🍃', sentence: 'Leaves get sunlight and make food.', group: 'parts' },
  { word: 'flower', icon: '🌼', sentence: 'Flowers make fruit and seeds.', group: 'parts' },
  { word: 'fruit', icon: '🍓', sentence: 'Fruits hold seeds.', group: 'parts' },
]

/** 我们吃植物的哪个部位（老师的复述图第 3、4 步） */
const PARTS_WE_EAT: LandWord[] = [
  { word: 'carrot', icon: '🥕', sentence: 'A carrot is a root.', group: 'root' },
  { word: 'sweet potato', icon: '🍠', sentence: 'We eat the root of a sweet potato.', group: 'root' },
  { word: 'lettuce', icon: '🥬', sentence: 'We eat the leaves of lettuce.', group: 'leaf' },
  { word: 'spinach', icon: '🌿', sentence: 'We eat the leaves of spinach.', group: 'leaf' },
  { word: 'broccoli', icon: '🥦', sentence: 'We eat the flower buds of broccoli.', group: 'flower' },
  { word: 'apple', icon: '🍎', sentence: 'An apple is a fruit.', group: 'fruit' },
  { word: 'pear', icon: '🍐', sentence: 'A pear is a fruit.', group: 'fruit' },
  { word: 'strawberry', icon: '🍓', sentence: 'A strawberry is a fruit.', group: 'fruit' },
  { word: 'corn', icon: '🌽', sentence: 'We eat the seeds of corn.', group: 'seed' },
  { word: 'peanuts', icon: '🥜', sentence: 'Peanuts are seeds.', group: 'seed' },
]

/** 课外书 Plants（Science A–Z）：按书页逐句录入，正文在前，图片说明放在后面 */
const PLANTS_TEXT: ReadCard['sections'] = [
  {
    label: 'p.3–5 What do plants need?',
    lines: ['Plants are alive.', 'What do plants need?', 'Plants need a place to grow.', 'Plants grow in different places.', 'They grow on land.', 'They grow in water.', 'Plants need air and light.', 'They need water.'],
    words: [{ word: 'alive', note: '活的' }, { word: 'need', note: '需要' }, { word: 'different', note: '不同的' }, { word: 'light', note: '光' }],
  },
  {
    label: 'p.6–8 Roots and stems',
    lines: ['Plants have parts.', 'Roots dig into soil.', 'Roots keep plants in place.', 'Roots find water.', 'Stems hold leaves.', 'Stems bring water to leaves.', 'The Sun shines on leaves.'],
    words: [{ word: 'part', note: '部分' }, { word: 'soil', note: '土' }, { word: 'in place', note: '站稳，不倒' }, { word: 'shine', note: '照' }],
  },
  {
    label: 'p.9–10 Leaves',
    lines: ['Some leaves are big.', 'Some leaves are small.', 'Some leaves are long and thin.', 'Some leaves are large and flat.'],
    words: [{ word: 'thin', note: '细的' }, { word: 'large', note: '大的' }, { word: 'flat', note: '平的' }],
  },
  {
    label: 'p.11–13 Seeds',
    lines: ['Flowers make seeds.', 'Some seeds are big.', 'Some seeds are tiny.', 'Some seeds are in fruit.', 'Some seeds are in nuts.', 'Plants grow from seeds.'],
    words: [{ word: 'tiny', note: '很小的' }, { word: 'nut', note: '坚果' }],
  },
  {
    label: 'p.14–16 Animals and us',
    lines: ['Animals need food.', 'Many animals eat plants.', 'Animals eat leaves.', 'They eat roots and stems.', 'They eat fruits and seeds.', 'We eat plants, too.', 'Plants help us grow.', 'Plants make us strong.'],
    words: [{ word: 'food', note: '食物' }, { word: 'strong', note: '强壮的' }],
  },
]
const plantsBook = (from: number, to: number, tip: string): ReadCard => ({ kind: 'read', title: 'Plants', tag: PLANTS_BOOK, tip, sections: PLANTS_TEXT.slice(from, to) })

/** 读完合上书说：每一段两三个问题，答案都在书里 */
const BOOK_Q = {
  need: [
    { q: 'Are plants alive?', a: 'Yes. Plants are alive.' },
    { q: 'Where do plants grow?', a: 'They grow on land. They grow in water.' },
    { q: 'What do plants need?', a: 'Plants need air, light and water.' },
  ],
  roots: [
    { q: 'What do roots do?', a: 'Roots dig into soil. They keep plants in place. They find water.' },
    { q: 'What do stems do?', a: 'Stems hold leaves. Stems bring water to leaves.' },
    { q: 'Is a carrot a root?', a: 'Yes. A carrot is a root.' },
  ],
  leaves: [
    { q: 'Are all leaves big?', a: 'No. Some leaves are big. Some leaves are small.' },
    { q: 'What do flowers make?', a: 'Flowers make seeds.' },
    { q: 'Where are seeds?', a: 'Some seeds are in fruit. Some seeds are in nuts.' },
    { q: 'What do plants grow from?', a: 'Plants grow from seeds.' },
  ],
  animals: [
    { q: 'What do many animals eat?', a: 'Many animals eat plants.' },
    { q: 'Do we eat plants, too?', a: 'Yes. We eat plants, too.' },
    { q: 'How do plants help us?', a: 'Plants help us grow. Plants make us strong.' },
  ],
}

/** 老师发的复述图：照着图的四步讲 */
const RETELL_POSTER = (tip: string): PosterCard => ({
  kind: 'poster',
  title: 'Tell Me All About Plants',
  tag: `${AT5} · Teacher’s picture`,
  image: 'eton/u5-plants-retell.jpg',
  lines: ['First, meet Scott.', 'Scott grows many plants in his garden.', 'Next, look at the plant parts.', 'Most plants have roots, stems and leaves.', 'Then, name the parts we eat.', 'Finally, name fruits and seeds.'],
  tip,
})

/** 复述提示：每一步说一两句，用自己的话也行 */
const PLANTS_RETELL: ReadCard = {
  kind: 'read',
  title: 'Tell Me All About Plants',
  tag: `${AT5} · Retell`,
  tip: '指着老师的图，一步一步讲。每步说一两句，用自己的话也可以。卡住了再看下面的提示。',
  sections: [
    { label: '1 First', lines: ['Scott grows many plants in his garden.', 'Plants can be big or small.', 'Grass, vegetables and trees are plants.'] },
    { label: '2 Next', lines: ['Most plants have roots, stems and leaves.', 'Many plants have flowers.', 'Fruits grow from flowers and hold seeds.'] },
    { label: '3 Then', lines: ['We eat the roots of carrots and radishes.', 'We eat the stems of asparagus.', 'We eat the leaves of lettuce and cabbage.', 'We eat the flower buds of broccoli and cauliflower.'] },
    { label: '4 Finally', lines: ['Apples, pears and strawberries are fruits.', 'Corn, rice and peanuts are seeds.'] },
  ],
}

/** Sight Word Key Unit 5 的 8 个词（老师海报：can · can’t · yes · no · fly · run · walk · jump） */
const U5_WORDS: { word: string; sentence: string }[] = [
  { word: 'can', sentence: 'I can jump.' },
  { word: 'can’t', sentence: 'I can’t fly.' },
  { word: 'yes', sentence: 'Yes, I can.' },
  { word: 'no', sentence: 'No, I can’t.' },
  { word: 'fly', sentence: 'A bird can fly.' },
  { word: 'run', sentence: 'A dog can run fast.' },
  { word: 'walk', sentence: 'A turtle can walk slowly.' },
  { word: 'jump', sentence: 'A rabbit can jump.' },
]

const U5_CARD: Record<string, WordCard> = {
  can: {
    kind: 'word', word: 'can', tag: U5, meaning: '能，会', spell: ['C', 'A', 'N'],
    tip: 'can + an action word: I can run. She can run. 后面的动作词不加 s！',
    family: [{ head: 'c', tail: 'an' }, { head: 'm', tail: 'an' }, { head: 'f', tail: 'an' }, { head: 'r', tail: 'an' }],
    sentences: ['I can jump.', 'A bird can fly.', 'Mia can ride a bike.'],
    remember: { say: 'She can ride.', not: 'She can rides.' },
  },
  'can’t': {
    kind: 'word', word: 'can’t', tag: U5, meaning: '不能，不会', spell: ['C', 'A', 'N', '’', 'T'],
    tip: 'can’t = can not 🙅 撇号别忘了。',
    sentences: ['I can’t fly.', 'A penguin can’t fly.', 'Leo can’t ride a bike yet.'],
    remember: { say: 'I can’t fly.', not: 'I don’t can fly.' },
  },
  yes: {
    kind: 'word', word: 'yes', tag: U5, meaning: '是的，对', spell: ['Y', 'E', 'S'],
    tip: 'Can you jump? 👍 Yes, I can.',
    sentences: ['Yes, I can.', 'Yes, she can.', 'Yes, it is.'],
  },
  no: {
    kind: 'word', word: 'no', tag: U5, meaning: '不，不是', spell: ['N', 'O'],
    tip: 'Can you fly? 👎 No, I can’t.',
    family: [{ head: 'n', tail: 'o' }, { head: 'g', tail: 'o' }, { head: 's', tail: 'o' }],
    sentences: ['No, I can’t.', 'No, he can’t.', 'No, thank you.'],
    remember: { say: 'No, I can’t.', not: 'No, I can.' },
  },
  fly: {
    kind: 'word', word: 'fly', tag: U5, meaning: '飞', spell: ['F', 'L', 'Y'],
    tip: 'The y says “eye”, like my and by. 🐦',
    family: [{ head: 'fl', tail: 'y' }, { head: 'm', tail: 'y' }, { head: 'b', tail: 'y' }, { head: 'cr', tail: 'y' }],
    sentences: ['A bird can fly.', 'Can you fly?', 'A penguin can’t fly.'],
  },
  run: {
    kind: 'word', word: 'run', tag: U5, meaning: '跑', spell: ['R', 'U', 'N'],
    tip: 'r-u-n 🏃 和 sun、fun 押韵。',
    family: [{ head: 'r', tail: 'un' }, { head: 's', tail: 'un' }, { head: 'f', tail: 'un' }, { head: 'b', tail: 'un' }],
    sentences: ['I can run fast.', 'A dog can run fast.', 'Can you run?'],
  },
  walk: {
    kind: 'word', word: 'walk', tag: U5, meaning: '走，走路', spell: ['W', 'A', 'L', 'K'],
    tip: 'The l is quiet 🤫 walk 听起来像 “wok”，写的时候别忘了 l。',
    family: [{ head: 'w', tail: 'alk' }, { head: 't', tail: 'alk' }, { head: 'ch', tail: 'alk' }],
    sentences: ['I can walk to school.', 'A turtle can walk slowly.', 'A pig can walk.'],
  },
  jump: {
    kind: 'word', word: 'jump', tag: U5, meaning: '跳', spell: ['J', 'U', 'M', 'P'],
    tip: 'j-u-m-p 🐰 最后是 m 和 p 两个字母。',
    family: [{ head: 'j', tail: 'ump' }, { head: 'b', tail: 'ump' }, { head: 'p', tail: 'ump' }],
    sentences: ['A rabbit can jump.', 'Can you jump?', 'I can jump high.'],
  },
}

/** 练习册造句（10 号视频：有的小朋友造句没写完）：每天写当天两个词，自己想句子，写完检查拼写 */
const u5Sentences = (items: [string, string[]][]): PaperCard => ({
  kind: 'paper',
  title: `Activity Book · ${items.map(([w]) => w).join(' & ')}`,
  tag: `${U5} · Make your own sentences`,
  tip: '老师说练习册上的造句要写完：用新词自己造句，写完对着单词卡检查拼写。先说给爸爸妈妈听，再写。下面是例句，写和它们不一样的更棒。',
  items: items.map(([w, examples], i) => ({ n: String(i + 1), text: `${w}:`, options: examples })),
})

const YES_I_CAN = (tip: string): PosterCard => ({
  kind: 'poster',
  title: 'Yes, I Can!',
  tag: `${U5} · Teacher’s poster`,
  image: 'eton/u5-yes-i-can.jpg',
  lines: ['Can you jump?', 'Yes, I can.', 'Can you fly?', 'No, I can’t.', 'A bird can fly.', 'A pig can walk.', 'A rabbit can jump.', 'A penguin can’t fly.', 'A turtle can walk slowly.', 'A dog can run fast.', 'I can jump. I can’t fly. Ribbit! I’m a frog!'],
  tip,
})

/** 爸爸妈妈故意说错，她来改（植物 + can / can’t） */
const U5_BE_TEACHER: TalkCard = {
  kind: 'talk',
  title: 'Be the Teacher! 爸爸说错了',
  tag: `${AT5} · ${U5} · Review`,
  tip: '爸爸妈妈故意说错，你来改：先说 No，再说对的整句。',
  talk: [
    { q: 'Daddy says: “A carrot is a fruit.”', a: 'No. A carrot is a root.' },
    { q: 'Daddy says: “We eat the roots of spinach.”', a: 'No. We eat the leaves of spinach.' },
    { q: 'Daddy says: “An apple is a flower.”', a: 'No. An apple is a fruit.' },
    { q: 'Daddy says: “Plants don’t need water.”', a: 'No. Plants need water.' },
    { q: 'Daddy says: “All seeds are big.”', a: 'No. Some seeds are big. Some seeds are tiny.' },
    { q: 'Daddy says: “A penguin can fly.”', a: 'No. A penguin can’t fly.' },
    { q: 'Daddy says: “She can rides a bike.”', a: 'No. She can ride a bike.' },
  ],
}

// ---- 12/29–1/3：主教材 Unit 6 A World of Animals + Sight Word Key Unit 6 I Go Up and Down ----
// 周一、周二各上一次课，周三（12/30）老师留了一周的正式作业，周三到周日按它重排：
// 复习 6、7 两个单元（动物、昆虫），两本课外书选一本，16 个高频词，have / has 的肯定和否定，练习册 41–56 页（一词一页，YoYo 都还没写）。
// 12/31 起放假，1/2、1/3 去唐山：新内容都放在周四、周五（各分三次做，每次 15–20 分钟，练习册各 6 页），
// 周六只有路上能说的，周日回来有空再默写。
// 课外书主读 Animals of the Ice and Snow（接得上动物单元，又能练 have / it / because），Animals That Do Work 放在周日最后，想读再读。
const AT6 = 'American Textbook · Unit 6'
const U6 = 'Sight Word Key · Unit 6'
const U7 = 'Sight Word Key · Unit 7'

/** 课文 A World of Animals，按课本分段 */
const ANIMALS_TEXT: ReadCard['sections'] = [
  {
    label: '1 Many kinds of animals',
    lines: ['What’s your favorite animal?', 'Do you like dogs?', 'Do you like cats?', 'There are many different kinds of animals.', 'Some animals are tiny like ants.', 'Some animals are huge like elephants.'],
    words: [{ word: 'favorite', note: '最喜欢的' }, { word: 'different', note: '不同的' }, { word: 'tiny', note: '很小的' }, { word: 'huge', note: '巨大的' }],
  },
  {
    label: '2 What do animals need?',
    lines: ['Animals need food and water to live.', 'Some animals eat plants.', 'Some animals eat other animals.', 'Animals need air, too.', 'Lungs help animals breathe air.', 'Gills help fish breathe in water.'],
    words: [{ word: 'need', note: '需要' }, { word: 'breathe', note: '呼吸' }, { word: 'lung', note: '肺' }, { word: 'gill', note: '鳃' }],
  },
  {
    label: '3 Where do animals live?',
    lines: [
      'All animals need places to live, too.', 'Animals live in different places.',
      'Many animals live in forests.', 'Bears, squirrels, and deer live in forests.',
      'Other animals live in grasslands.', 'Giraffes, elephants, and lions live in grasslands.',
      'Some animals, like snakes and lizards, live in deserts.',
    ],
    words: [{ word: 'forest', note: '森林' }, { word: 'grassland', note: '草原' }, { word: 'desert', note: '沙漠' }],
  },
  {
    label: '4 Cold places and water',
    lines: ['A few animals live in very cold places.', 'Polar bears live at the North Pole.', 'Penguins live at the South Pole.', 'And fish live in water.', 'Sharks, whales, and dolphins live in the ocean.'],
    words: [{ word: 'North Pole', note: '北极' }, { word: 'South Pole', note: '南极' }, { word: 'ocean', note: '海洋' }],
  },
]
const animalsText = (tip: string): ReadCard => ({ kind: 'read', title: 'A World of Animals', tag: `${AT6} · Reading`, tip, sections: ANIMALS_TEXT })

/** 课文 A World of Insects，按 20 号视频里的书页录入 */
const AT7 = 'American Textbook · Unit 7'
const INSECTS_TEXT: ReadCard['sections'] = [
  {
    label: '1 They are all insects',
    lines: ['Look at the pictures.', 'Can you name each of them?', 'They are all insects.', 'Insects come in many colors, shapes, and sizes.', 'But every insect has three body parts: a head, thorax, and abdomen.', 'And insects all have six legs.', 'Some insects have wings and can fly.', 'Some have no wings.'],
    words: [{ word: 'come in', note: '有（很多种样子）' }, { word: 'thorax', note: '胸部' }, { word: 'abdomen', note: '腹部' }],
  },
  {
    label: '2 Ants and bees',
    lines: ['Ants and bees are both insects.', 'Take a look at them.', 'How many legs do they have?', 'They all have six legs, right?', 'Their bodies are divided into three parts.', 'Their eyes and antennas are on their heads.', 'The antennas help insects touch and smell.'],
    words: [{ word: 'take a look', note: '看一看' }, { word: 'be divided into', note: '被分成' }, { word: 'antenna', note: '触角' }, { word: 'touch', note: '碰，摸' }],
  },
  {
    label: '3 Legs and wings',
    lines: ['Their legs are on their thoraxes.', 'Bees have wings there, too.', 'So bees can fly.', 'But most ants do not have wings.', 'Only queen ants and male ants have wings.', 'The abdomen is the largest part of most insects.'],
    words: [{ word: 'queen', note: '女王，蚁后' }, { word: 'male', note: '雄的' }, { word: 'most', note: '大多数' }, { word: 'only', note: '只有' }],
  },
]

/** 课外书 Animals of the Ice and Snow：两天读完，按书上的页码 */
const ICE_BOOK = 'Extra Book · Animals of the Ice and Snow'
const ICE_TEXT: ReadCard['sections'] = [
  {
    pages: [1, 2],
    label: 'p.1–2 · Living on the Ice',
    lines: ['The North Pole and the South Pole are very cold.', 'They are windy and icy.', 'To live there, animals need to stay warm.', 'They also need to stay safe.', 'Animals in cold places have special body parts to stay warm.', 'The animals below live in the cold.', 'How are these animals the same?', 'How are these animals different?', 'Which body features help them stay warm?'],
    words: [{ word: 'windy', note: '风很大的' }, { word: 'icy', note: '结冰的' }, { word: 'warm', note: '暖和的' }, { word: 'safe', note: '安全的' }],
  },
  {
    pages: [3, 4],
    label: 'p.3–4 · Body Fat',
    lines: ['Many animals in cold places have a lot of body fat.', 'The fat is under their skin.', 'Body fat keeps an animal warm.', 'Animals gain fat from the food they eat.', 'Some seals spend time on ice and in water.', 'They swim in the water to find fish to eat.', 'Eating fish gives seals more body fat.', 'This extra fat helps keep them warm on the ice and in the water.'],
    words: [{ word: 'fat', note: '脂肪' }, { word: 'skin', note: '皮肤' }, { word: 'seal', note: '海豹' }],
  },
  {
    pages: [5, 6],
    label: 'p.5–6 · Fur',
    lines: ['Some animals have fur.', 'Fur is a layer of hair.', 'Fur keeps an animal warm.', 'It blocks the wind.', 'Fur can help animals stay safe, too.', 'Animals with white fur are hard to see in snow!', 'This keeps them safe from animals that want to eat them.', 'This fox could eat the hare.', 'The fox’s white fur could keep it safe from a wolf or polar bear.'],
    words: [{ word: 'fur', note: '（动物的）毛' }, { word: 'block', note: '挡住' }, { word: 'hare', note: '野兔' }],
  },
  {
    pages: [7, 8],
    label: 'p.7–8 · Feathers',
    lines: ['Birds have feathers.', 'Feathers keep birds warm.', 'They protect them from the wind.', 'Some birds have white feathers.', 'Like white fur, white feathers are hard to see in the snow.', 'Penguins swim in very cold water!', 'They have waterproof feathers.', 'These special feathers keep them dry and warm.', 'Penguins swim to find fish.', 'Fish give them body fat.', 'Fat keeps penguins warm.', 'Baby emperor penguins stand on their parents’ feet to stay warm! Brrr!'],
    words: [{ word: 'feather', note: '羽毛' }, { word: 'protect', note: '保护' }, { word: 'waterproof', note: '防水的' }],
  },
]
/** 书末第 9 页的题，做成选读的问答 */
const ICE_QUESTIONS: TalkCard & { optional: true } = {
  kind: 'talk',
  title: 'Read-Think-Write · 书末的题',
  tag: `${ICE_BOOK} · p.9 · 想做再做`,
  optional: true,
  book: { id: 'ice-snow', pages: [7, 9] },
  tip: '今天累了就跳过。想做的话，翻开书第 9 页，口头说一说就行，也可以画出来。',
  talk: [
    { q: 'How do animals get the body fat that they need?', a: 'They get body fat from the food they eat.' },
    { q: 'Why do they need it?', a: 'They need it to stay warm.' },
    { q: 'Which feature helps wolves stay warm: feathers, fur, or fins?', a: 'Fur helps wolves stay warm.' },
    { q: 'Look at the birds. Which bird is the easiest to see on the snow? Why?', a: 'The sparrow is the easiest to see because it is brown.' },
    { q: 'Name two body features that keep animals warm.', a: 'Body fat and fur keep animals warm.' },
  ],
}
const iceBook = (from: number, to: number, tip: string): ReadCard => ({ kind: 'read', title: 'Animals of the Ice and Snow', tag: ICE_BOOK, tip, book: 'ice-snow', sections: ICE_TEXT.slice(from, to) })

/** 复述的四步，每步一个问题；提示句点开才看得到 */
const animalsRetell = (title: string, tip: string): TalkCard => ({
  kind: 'talk',
  title,
  tag: `${AT6} · Retell`,
  tip,
  talk: [
    { q: 'What can you tell me about animals?', a: 'There are many different kinds of animals. Some are tiny like ants. Some are huge like elephants.' },
    { q: 'What do animals need?', a: 'Animals need food, water and air. They need places to live, too.' },
    { q: 'How do animals breathe?', a: 'Lungs help animals breathe air. Gills help fish breathe in water.' },
    { q: 'Where do animals live?', a: 'Bears live in forests. Lions live in grasslands. Dolphins live in the ocean.' },
    { q: 'What is your favorite animal? Why?', a: 'My favorite animal is ___. I like it because ___.' },
  ],
})

/** 第二本课外书 Animals That Do Work：选读，周日放在最后 */
const WORK_BOOK = 'Extra Book 2 · 想读再读'
const WORK_READ: ReadCard & { optional: true } = {
  kind: 'read',
  title: 'Animals That Do Work',
  tag: WORK_BOOK,
  optional: true,
  book: 'do-work',
  tip: '这本是选读，今天累了就不用读，也可以只挑一种喜欢的动物读。小实验：推一推墙，再推一推玩具车，哪个动了？',
  sections: [
    { pages: [1], label: 'p.1 · Work in Different Places', lines: ['Animals help people do work.', 'Doing work means making something move.', 'It takes a force to do work.', 'A force can be a push or a pull.', 'Animals help people do work by moving things over a distance.'], words: [{ word: 'force', note: '力' }, { word: 'push', note: '推' }, { word: 'pull', note: '拉' }] },
    { pages: [2], label: 'p.2 · Oxen', lines: ['Oxen help people on farms.', 'These big animals pull plows.', 'This work gets fields ready for planting crops.', 'Oxen are strong.', 'They can pull heavy loads of crops to a market far away.'], words: [{ word: 'plow', note: '犁' }, { word: 'heavy', note: '重的' }, { word: 'load', note: '（要搬的）东西' }] },
    { pages: [3], label: 'p.3 · Camels', lines: ['Camels help people who live in deserts.', 'Their big feet push on the sand as they walk.', 'Camels can do work for long distances with little water.', 'Camels carry people and their things.', 'Some people live in tents.', 'A camel can help carry the family’s home to a new place.'], words: [{ word: 'carry', note: '驮，搬' }, { word: 'tent', note: '帐篷' }] },
    { pages: [4], label: 'p.4 · Elephants', lines: ['Elephants help people who live in forests.', 'Elephants are the strongest animals on land.', 'They help people do work by moving heavy logs.', 'They can push the logs onto a truck.', 'An elephant can lift the weight of three refrigerators with its trunk.'], words: [{ word: 'log', note: '大木头' }, { word: 'trunk', note: '象鼻子' }] },
    { pages: [5], label: 'p.5 · Sled Dogs', lines: ['Sled dogs help people who live in cold places.', 'Their wide paws don’t sink into the snow.', 'Their thick hair keeps them warm.', 'The dogs pull people on sleds for long distances.', 'The sleds can be packed with food and supplies.', 'That is hard work!'], words: [{ word: 'sled', note: '雪橇' }, { word: 'paw', note: '爪子' }] },
    { pages: [6], label: 'p.6 · Llamas', lines: ['Llamas help people who live in mountains.', 'They are good at climbing.', 'Their soft feet push on the rocky ground.', 'Llamas are not strong enough to carry people.', 'But they can carry light loads for a long way.', 'People walk along as their llamas do the work.'], words: [{ word: 'llama', note: '羊驼一样的动物' }, { word: 'light', note: '轻的' }] },
    { pages: [7], label: 'p.7 · Pack Mules', lines: ['Pack mules help people on camping trips.', 'They can carry heavy loads into the wild.', 'Sometimes mules decide to stop.', 'Then they are not doing work.', 'People push and pull on them, but the mules stand still.', 'The people are not working, either!'], words: [{ word: 'mule', note: '骡子' }] },
    { pages: [8], label: 'p.8 · Horses', lines: ['Horses help people go places.', 'Horses carry people on their back.', 'They also pull wagons with people inside.', 'Many people ride horses for fun.', 'Horses do work by moving people over a distance.', 'Sometimes they go really fast!'], words: [{ word: 'wagon', note: '马车' }] },
  ],
}
const WORK_QUESTIONS: TalkCard & { optional: true } = {
  kind: 'talk',
  title: 'What Is Work?',
  tag: `${WORK_BOOK} · p.9`,
  optional: true,
  book: { id: 'do-work', pages: [1, 9] },
  tip: '书末的题，读了书再试，口头说一说就行。没读就直接交作业！',
  talk: [
    { q: 'What is work?', a: 'Doing work means making something move.' },
    { q: 'Which animal comes from South America?', a: 'The llama comes from South America.' },
    { q: 'Does an elephant do work when it holds a heavy log? Why?', a: 'No. It is not work because the log does not move.' },
    { q: 'Can a llama pull a heavy plow? Why?', a: 'No. A llama is not strong enough. It can carry light loads.' },
    { q: 'How do animals help people? Pick two animals.', a: 'Oxen pull heavy plows. Camels carry people. They both move things.' },
  ],
}

/** 没有选项，自己说整句；后三题一只变多只、多只变一只 */
const SAY_IT_YOURSELF: TalkCard = {
  kind: 'talk',
  title: 'Say It Yourself 自己造句',
  tag: `${U7} · have and don’t have`,
  tip: '看看家里和自己的书包，想说什么都行，和答案不一样的更棒！爸爸妈妈只听，不提示。每题先说一整句，再点开看别人怎么说。',
  talk: [
    { q: 'What do you have?', a: 'I have a pencil.' },
    { q: 'What don’t you have?', a: 'I don’t have a bike.' },
    { q: 'What does a bee have? What doesn’t it have?', a: 'A bee has six legs. It doesn’t have eight legs.' },
    { q: 'A bee has six legs. Now say it with “bees”!', a: 'Bees have six legs.' },
    { q: 'Penguins have feathers. Now say it with “a penguin”!', a: 'A penguin has feathers.' },
    { q: 'A bee doesn’t have eight legs. Now say it with “bees”!', a: 'Bees don’t have eight legs.' },
  ],
}

/** 遮挡拼写：每天拼写最多排两个新词，这里把当天的词都写一遍 */
const coverWords = (title: string, tag: string, words: string[], tip: string): ReviewCard => ({
  kind: 'review', title, tag, tip, cover: true,
  words: words.map((w) => U6_U7_WORDS.find((x) => x.word === w)!),
})

/** 16 个高频词：Unit 6 I Go Up and Down + Unit 7 I Have a New Doll，反义词成对排 */
const U6_U7_WORDS: { word: string; sentence: string }[] = [
  { word: 'in', sentence: 'I go in.' },
  { word: 'out', sentence: 'I go out.' },
  { word: 'up', sentence: 'I go up.' },
  { word: 'down', sentence: 'I go down.' },
  { word: 'high', sentence: 'I can jump high.' },
  { word: 'low', sentence: 'It is too low.' },
  { word: 'round', sentence: 'The balls are round.' },
  { word: 'go', sentence: 'Let’s go!' },
  { word: 'have', sentence: 'I have a ball.' },
  { word: 'has', sentence: 'She has a doll.' },
  { word: 'old', sentence: 'This is an old teddy bear.' },
  { word: 'new', sentence: 'This is a new teddy bear.' },
  { word: 'big', sentence: 'This ball is big.' },
  { word: 'small', sentence: 'This ball is small.' },
  { word: 'long', sentence: 'This pencil is long.' },
  { word: 'short', sentence: 'This pencil is short.' },
]

const U6_CARD: Record<string, WordCard> = {
  in: {
    kind: 'word', word: 'in', tag: U6, meaning: '在里面，进', spell: ['I', 'N'],
    tip: 'in ↔ out 是一对反义词。走进房间说一次：I go in!',
    family: [{ head: '', tail: 'in' }, { head: 'p', tail: 'in' }, { head: 'w', tail: 'in' }, { head: 'b', tail: 'in' }],
    sentences: ['I go in.', 'The cat is in the box.', 'Fish live in water.'],
  },
  out: {
    kind: 'word', word: 'out', tag: U6, meaning: '在外面，出', spell: ['O', 'U', 'T'],
    tip: 'out ↔ in。走出房间说一次：I go out!',
    family: [{ head: '', tail: 'out' }, { head: 'sh', tail: 'out' }, { head: 'ab', tail: 'out' }],
    sentences: ['I go out.', 'Let’s go out and play.', 'The dog runs out.'],
  },
  up: {
    kind: 'word', word: 'up', tag: U6, meaning: '向上', spell: ['U', 'P'],
    tip: 'up ↔ down 👆 站起来说：I stand up!',
    family: [{ head: '', tail: 'up' }, { head: 'c', tail: 'up' }, { head: 'p', tail: 'up' }],
    sentences: ['I go up.', 'Look up!', 'The squirrel runs up the tree.'],
  },
  down: {
    kind: 'word', word: 'down', tag: U6, meaning: '向下', spell: ['D', 'O', 'W', 'N'],
    tip: 'down ↔ up 👇 坐下来说：I sit down! 这里的 ow 和 brown 里的一样。',
    family: [{ head: 'd', tail: 'own' }, { head: 't', tail: 'own' }, { head: 'br', tail: 'own' }, { head: 'cl', tail: 'own' }],
    sentences: ['I go down.', 'Sit down, please.', 'The bear comes down the tree.'],
  },
  high: {
    kind: 'word', word: 'high', tag: U6, meaning: '高，高高地', spell: ['H', 'I', 'G', 'H'],
    tip: 'high ↔ low。最后的 gh 不出声 🤫 读起来和 hi 一样，写的时候别忘了 gh。',
    sentences: ['I can jump high.', 'The bird flies high.', 'The kite is high in the sky.'],
  },
  low: {
    kind: 'word', word: 'low', tag: U6, meaning: '低，矮', spell: ['L', 'O', 'W'],
    tip: 'low ↔ high。都是 ow，但 low 和 snow 一样读，down 和 brown 一样读。',
    family: [{ head: 'l', tail: 'ow' }, { head: 'sn', tail: 'ow' }, { head: 'sl', tail: 'ow' }, { head: 'gr', tail: 'ow' }],
    sentences: ['It is too low.', 'The ball is low.', 'The plane flies low.'],
  },
  round: {
    kind: 'word', word: 'round', tag: U6, meaning: '圆的', spell: ['R', 'O', 'U', 'N', 'D'],
    tip: '⚽ 找找家里圆的东西：The clock is round!',
    family: [{ head: 'r', tail: 'ound' }, { head: 's', tail: 'ound' }, { head: 'f', tail: 'ound' }, { head: 'gr', tail: 'ound' }],
    sentences: ['The balls are round.', 'The clock is round.', 'An orange is round.'],
  },
  go: {
    kind: 'word', word: 'go', tag: U6, meaning: '去，走', spell: ['G', 'O'],
    tip: 'go 可以和前面的词连起来：go in, go out, go up, go down.',
    family: [{ head: 'g', tail: 'o' }, { head: 'n', tail: 'o' }, { head: 's', tail: 'o' }],
    sentences: ['Let’s go!', 'I go up and down.', 'We go to school.'],
    remember: { say: 'She goes up.', not: 'She go up.' },
  },
}

/** 练习册 41–56 页：一词一页，每天几页。in 在 41 页（23 号视频拍到），后面按课本上词的顺序排 */
const WORKBOOK_PAGE = ['in', 'out', 'up', 'down', 'high', 'low', 'round', 'go', 'have', 'has', 'old', 'new', 'big', 'small', 'long', 'short']
const activityBook = (items: [string, string][], tip: string): PaperCard => {
  const pages = items.map(([w]) => 41 + WORKBOOK_PAGE.indexOf(w))
  return {
    kind: 'paper',
    title: `Activity Book · ${items.map(([w]) => w).join(', ')}`,
    tag: `Sight Word Key · Workbook p.${pages.join(', ')}`,
    tip: `今天 ${items.length} 页，一个词一页：描一描、圈一圈、填一填，再把句子补完抄一遍，最后自己造一句。${tip}先自己说、自己写，写完再点开例句看看。`,
    cover: true,
    items: items.map(([w, example], i) => ({ n: String(pages[i]), text: `${w}:`, options: [example] })),
  }
}

/** 反义词六对：没有图，只看英文 */
const OPPOSITES: MatchCard = {
  kind: 'match',
  title: 'Opposites',
  tag: 'Sight Word Key · Units 6 & 7 · Game',
  tip: '两个单元一共六对反义词。没有图，先自己读出题目，再选。',
  choices: ['out', 'down', 'low', 'new', 'small', 'short'],
  items: ([['in', 'out'], ['up', 'down'], ['high', 'low'], ['old', 'new'], ['big', 'small'], ['long', 'short']] as const).map(([a, b]) => ({
    who: `The opposite of ${a} is`, answer: b, sentences: [`The opposite of ${a} is ${b}.`, `The opposite of ${a} is ${b}.`],
  })),
}


const HAVE_CARD: WordCard = {
  kind: 'word', word: 'have', tag: U7, meaning: '有', spell: ['H', 'A', 'V', 'E'],
  tip: 'I / you / we / they 用 have，很多只（bees）也用 have。最后的 e 不出声 🤫 写的时候别忘了。',
  sentences: ['I have a ball.', 'They have two books.', 'Bees have wings.'],
  remember: { say: 'Bees have wings.', not: 'Bees has wings.' },
}
const HAS_CARD: WordCard = {
  kind: 'word', word: 'has', tag: U7, meaning: '有', spell: ['H', 'A', 'S'],
  tip: 'he / she / it 用 has，一只（a bee）也用 has。',
  sentences: ['She has a doll.', 'It has wings.', 'A bee has six legs.'],
  remember: { say: 'A bee has wings.', not: 'A bee have wings.' },
}

/** 一只用 has，很多只用 have */
const HAVE_OR_HAS: MatchCard = {
  kind: 'match',
  title: 'have or has?',
  tag: `${U7} · Grammar game`,
  tip: 'I / you / we / they 和很多只：have。he / she / it 和一只：has。',
  choices: ['have', 'has'],
  items: [
    { who: 'I', answer: 'have', sentences: ['I have a book.', 'I have two hands.'] },
    { who: 'She', answer: 'has', sentences: ['She has a pencil.', 'She has a dog.'] },
    { who: 'They', answer: 'have', sentences: ['They have two books.', 'They have a ball.'] },
    { who: 'It', answer: 'has', sentences: ['It has wings.', 'It has six legs.'] },
    { who: 'A bee', answer: 'has', sentences: ['A bee has six legs.', 'A bee has wings.'] },
    { who: 'Bees', answer: 'have', sentences: ['Bees have six legs.', 'Bees have wings.'] },
  ],
}

/** 有和没有：doesn't 后面一定用 have */
const DONT_OR_DOESNT: MatchCard = {
  kind: 'match',
  title: 'don’t have or doesn’t have?',
  tag: `${U7} · Grammar game`,
  tip: 'I / you / we / they 和很多只：don’t have。he / she / it 和一只：doesn’t have。选完把整句读出来。',
  choices: ['don’t have', 'doesn’t have'],
  items: [
    { who: 'I', answer: 'don’t have', sentences: ['I don’t have an old doll.', 'I don’t have a ball.'] },
    { who: 'She', answer: 'doesn’t have', sentences: ['She doesn’t have a doll.', 'She doesn’t have a small bag.'] },
    { who: 'We', answer: 'don’t have', sentences: ['We don’t have wings.', 'We don’t have six legs.'] },
    { who: 'He', answer: 'doesn’t have', sentences: ['He doesn’t have a short pencil.', 'He doesn’t have a big ball.'] },
    { who: 'A bee', answer: 'doesn’t have', sentences: ['A bee doesn’t have eight legs.', 'A bee doesn’t have lungs.'] },
    { who: 'Most ants', answer: 'don’t have', sentences: ['Most ants don’t have wings.', 'Most ants don’t have wings, so they can’t fly.'] },
  ],
}

const U7_CARD: Record<string, WordCard> = {
  old: {
    kind: 'word', word: 'old', tag: U7, meaning: '旧的，老的', spell: ['O', 'L', 'D'],
    tip: 'old ↔ new。找一件旧玩具说：This is old!',
    family: [{ head: '', tail: 'old' }, { head: 'c', tail: 'old' }, { head: 'g', tail: 'old' }, { head: 'h', tail: 'old' }],
    sentences: ['This is an old teddy bear.', 'My bag is old.', 'I don’t have an old doll.'],
  },
  new: {
    kind: 'word', word: 'new', tag: U7, meaning: '新的', spell: ['N', 'E', 'W'],
    tip: 'new ↔ old。课本的题目就是 I Have a New Doll!',
    family: [{ head: 'n', tail: 'ew' }, { head: 'f', tail: 'ew' }, { head: 'gr', tail: 'ew' }],
    sentences: ['This is a new teddy bear.', 'I have a new doll.', 'She has a new bag.'],
  },
  big: {
    kind: 'word', word: 'big', tag: U7, meaning: '大的', spell: ['B', 'I', 'G'],
    tip: 'big ↔ small 🐘 张开双手说：big!',
    family: [{ head: 'b', tail: 'ig' }, { head: 'p', tail: 'ig' }, { head: 'd', tail: 'ig' }, { head: 'w', tail: 'ig' }],
    sentences: ['This ball is big.', 'She has a big bag.', 'An elephant is big.'],
  },
  small: {
    kind: 'word', word: 'small', tag: U7, meaning: '小的', spell: ['S', 'M', 'A', 'L', 'L'],
    tip: 'small ↔ big 🐜 最后是两个 l。',
    family: [{ head: 'sm', tail: 'all' }, { head: 'b', tail: 'all' }, { head: 't', tail: 'all' }, { head: 'f', tail: 'all' }],
    sentences: ['This ball is small.', 'An ant is small.', 'She doesn’t have a small bag.'],
  },
  long: {
    kind: 'word', word: 'long', tag: U7, meaning: '长的', spell: ['L', 'O', 'N', 'G'],
    tip: 'long ↔ short ✏️',
    family: [{ head: 'l', tail: 'ong' }, { head: 's', tail: 'ong' }, { head: 'str', tail: 'ong' }],
    sentences: ['This pencil is long.', 'A giraffe has a long neck.', 'He has a long pencil.'],
  },
  short: {
    kind: 'word', word: 'short', tag: U7, meaning: '短的，矮的', spell: ['S', 'H', 'O', 'R', 'T'],
    tip: 'short ↔ long。sh + or + t，分三块写就不会漏。',
    sentences: ['This pencil is short.', 'A penguin has short legs.', 'He doesn’t have a short pencil.'],
  },
}

/** 从刚读的课文、课外书里挑两三句：自己读 → 回答 → 说出 there / it / they 指什么 */
const shortRead = (title: string, tag: string, story: string[], talk: TalkCard['talk'], extra = ''): TalkCard => ({
  kind: 'talk',
  title: `Read and Think · ${title}`,
  tag,
  tip: `先自己读，不点听。读完用手指着故事找答案，再说出来。读不出来的句子，再点一下听。${extra}`,
  story,
  talk,
})

export const ETON_LESSONS: EtonLesson[] = [
  {
    date: '2026-11-03',
    title: '11 月 3 日 · 周二',
    cards: [
      {
        kind: 'word',
        word: 'look',
        tag: 'Sight Words 09',
        meaning: '看',
        spell: ['L', 'O', 'O', 'K'],
        tip: "Two O's, like two eyes!",
        family: [
          { head: 'l', tail: 'ook' },
          { head: 'b', tail: 'ook' },
          { head: 'c', tail: 'ook' },
          { head: 'h', tail: 'ook' },
        ],
        sentences: ['Look at me.', 'Look! A red apple!', 'I look at the sky.'],
        remember: { say: 'Look at the sky.', not: 'look the sky' },
      },
      {
        kind: 'word',
        word: 'at',
        tag: 'Sight Words 10',
        meaning: '在',
        spell: ['A', 'T'],
        tip: 'A-N is an. A-T is at.',
        places: ['at home', 'at school', 'at the park'],
        sentences: ['I am at home.', 'We play at the park.', 'Look at me!'],
      },
      {
        kind: 'topic',
        title: 'Seasons and Weather',
        tag: 'Reading Key K1 · Unit 1',
        weather: [
          { word: 'sunny', icon: '☀️', sentence: 'It is sunny.' },
          { word: 'cloudy', icon: '☁️', sentence: 'It is cloudy.' },
          { word: 'rainy', icon: '🌧️', sentence: 'It is rainy.' },
          { word: 'snowy', icon: '❄️', sentence: 'It is snowy.' },
        ],
        seasons: [
          { word: 'spring', sentence: 'Flowers grow in spring.' },
          { word: 'summer', sentence: 'Days become hot in summer.' },
          { word: 'fall', sentence: 'Leaves change color in fall.' },
          { word: 'winter', sentence: 'Snow falls in winter.' },
        ],
        talk: [
          { q: 'How many seasons are there?', a: 'There are four seasons.' },
          { q: 'What kind of weather do you like?', a: 'I like sunny weather.' },
          { q: 'What is your favorite season?', a: 'My favorite season is ______.' },
        ],
      },
    ],
  },
  {
    date: '2026-11-04',
    title: '11 月 4 日 · 周三',
    cards: [
      {
        kind: 'word',
        word: 'me',
        tag: 'Sight Words 11',
        meaning: '我',
        spell: ['M', 'E'],
        tip: 'Only two letters! M-E is me. M-Y is my.',
        sentences: ['Look at me.', "It's me!", 'Can you see me?'],
        remember: { say: "It's me.", not: 'It me.' },
      },
      {
        kind: 'verbs',
        title: 'Power Verbs',
        tag: 'Reading Key K1 · Unit 1',
        verbs: [
          { word: 'rain', icon: '🌧️', meaning: '下雨', sentence: 'It is raining.' },
          { word: 'snow', icon: '❄️', meaning: '下雪', sentence: 'It is snowing.' },
          { word: 'bloom', icon: '🌸', meaning: '开花', sentence: 'Flowers bloom.' },
          { word: 'change', icon: '🍂', meaning: '改变', sentence: 'Leaves change colors.' },
        ],
        talk: [
          { q: 'When do flowers bloom?', a: 'Flowers bloom in spring.' },
          { q: 'When do leaves change colors?', a: 'Leaves change colors in fall.' },
          { q: 'When is it snowing?', a: 'It is snowing in winter.' },
        ],
        remember: { say: 'It is raining.', not: 'It raining.' },
      },
      { ...SEASON_BOOK, tag: 'Little book · Read along' },
    ],
  },
  {
    date: '2026-11-05',
    title: '11 月 5 日 · 周四',
    cards: [
      {
        kind: 'word',
        word: 'who',
        tag: 'Sight Words 12',
        meaning: '谁',
        spell: ['W', 'H', 'O'],
        tip: 'W-H-O. It sounds like "hoo".',
        sentences: ['Who is it?', 'Who are you?', 'Who is that?'],
        remember: { say: 'Who is it?', not: 'Who it is?' },
      },
      {
        kind: 'compare',
        title: 'Hot and Cold',
        tag: 'Reading Key K1 · Compare',
        rows: [HOT, COLD],
        talk: [
          { q: 'Is summer hotter than spring?', a: 'Yes! Summer is hotter than spring.' },
          { q: 'Which season is the hottest?', a: 'Summer is the hottest season.' },
          { q: 'Is fall colder than winter?', a: 'No! Winter is colder than fall.' },
          { q: 'Which season is the coldest?', a: 'Winter is the coldest season.' },
        ],
        remember: { say: 'hotter', not: 'hoter' },
      },
    ],
  },
  {
    date: '2026-11-06',
    title: '11 月 6 日 · 周五',
    cards: [
      {
        kind: 'word',
        word: 'this',
        tag: 'Sight Words 13',
        meaning: '这个',
        spell: ['T', 'H', 'I', 'S'],
        tip: 'this = near me 👇',
        sentences: ['This is my cup.', 'This is a book.', 'Look at this!'],
        remember: { say: 'This is my cup.', not: 'This my cup.' },
      },
      {
        kind: 'compare',
        title: 'Small, Smaller, the Smallest',
        tag: 'Reading Key K1 · Compare',
        rows: [SMALL],
        talk: [
          { q: 'Which cup is the smallest?', a: 'The blue cup is the smallest.' },
          { q: 'Are you smaller than Dad?', a: 'Yes! I am smaller than Dad.' },
          { q: 'Is a cat smaller than a dog?', a: 'Yes! A cat is smaller than a dog.' },
        ],
        remember: { say: 'smaller than', not: 'smaller then' },
      },
      { ...SEASON_BOOK, tag: 'Little book · Read it yourself' },
    ],
  },
  {
    date: '2026-11-07',
    title: '11 月 7 日 · 周六',
    cards: [THAT_CARD, THIS_THAT_GAME, SIX_SENTENCES],
  },
  {
    date: '2026-11-08',
    title: '11 月 8 日 · 周日（补周六）',
    // 周六没做：先补明天课上要查的 6 个比较句，再做周日的；that 和听写下周也来得及
    cards: [
      SIX_SENTENCES,
      {
        kind: 'talk',
        title: 'Seasons and Compare',
        tag: 'Reading Key K1 · Rehearsal',
        talk: [
          { q: 'How many seasons are there?', a: 'There are four seasons.' },
          { q: 'When do flowers bloom?', a: 'Flowers bloom in spring.' },
          { q: 'Which season is the hottest?', a: 'Summer is the hottest season.' },
          { q: 'When do leaves change colors?', a: 'Leaves change colors in fall.' },
          { q: 'Is winter colder than fall?', a: 'Yes! Winter is colder than fall.' },
          { q: 'Which cup is the smallest?', a: 'The blue cup is the smallest.' },
        ],
      },
      { ...SEASON_BOOK, tag: 'Little book · Read to your family' },
      THAT_CARD,
      THIS_THAT_GAME,
      // 加练：Sight Words 第 2 单元最后两个词，先学 This is a cat.，再反过来说 This is not a cat.
      {
        kind: 'word',
        word: 'is',
        tag: 'Sight Words 15',
        meaning: '是',
        spell: ['I', 'S'],
        tip: 'Only two letters! I comes first: I-S.',
        sentences: ['This is a book.', 'The sky is blue.', 'This is my cat.'],
        remember: { say: 'This is my cat.', not: 'This my cat.' },
      },
      {
        kind: 'word',
        word: 'not',
        tag: 'Sight Words 16',
        meaning: '不是',
        spell: ['N', 'O', 'T'],
        tip: 'N-O-T is not. N-O is no.',
        sentences: ['This is not a ball.', 'The sky is not green.', 'She is not happy.'],
        remember: { say: 'This is not a ball.', not: 'This not a ball.' },
      },
      {
        kind: 'talk',
        title: 'Yes or No?',
        tag: 'Sight Words · Game',
        tip: 'Mom or Dad says it wrong. You fix it with not!',
        talk: [
          { q: 'This is a ball!', a: 'No! This is not a ball. This is an apple.' },
          { q: 'It is red!', a: 'No! It is not red. It is blue.' },
          { q: 'Is it summer now?', a: 'No. It is not summer. It is fall.' },
        ],
      },
      {
        kind: 'review',
        title: "This Week's Words",
        tag: 'Sight Words · Spelling test',
        words: [
          { word: 'look', sentence: 'Look at me.' },
          { word: 'at', sentence: 'I am at home.' },
          { word: 'me', sentence: "It's me!" },
          { word: 'who', sentence: 'Who is it?' },
          { word: 'this', sentence: 'This is my cup.' },
          { word: 'that', sentence: 'What is that?' },
        ],
      },
    ],
  },
  {
    date: '2026-11-09',
    title: '11 月 9 日 · 周一',
    cards: [
      {
        kind: 'talk',
        title: 'Before Class',
        tag: 'Reading Key K1 · 3 minutes',
        tip: 'Say one sentence for each!',
        talk: [
          { q: 'hot', a: 'Summer is hotter than spring.' },
          { q: 'cold', a: 'Winter is the coldest season.' },
          { q: 'small', a: 'My brother is smaller than me.' },
        ],
      },
    ],
  },
  {
    date: '2026-11-12',
    title: '11 月 12 日 · 周四',
    cards: [
      LAND_WATER_CARD,
      {
        kind: 'talk',
        title: 'Higher or Lower?',
        tag: 'Reading Key K1 · Compare',
        tip: 'Land or water? Then compare!',
        talk: [
          { q: 'Is a mountain land or water?', a: 'Land!' },
          { q: 'Is a lake land or water?', a: 'Water!' },
          { q: 'Which is higher, a mountain or a hill?', a: 'A mountain is higher than a hill.' },
          { q: 'Which is lower?', a: 'A hill is lower than a mountain.' },
        ],
      },
      {
        kind: 'read',
        title: 'Earth',
        tag: 'Reading Key K1 · p. 11',
        tip: 'Point to the picture. Read the sentence.',
        sections: [{ lines: ['Earth is made up of land and water.', 'An island is surrounded by water.', 'Oceans cover much of our Earth.', 'Rivers flow into oceans.'] }],
      },
      {
        kind: 'read',
        title: 'Our Land and Water',
        tag: 'Reading Key K1 · p. 12–13',
        tip: 'Echo read: Mom or Dad reads, you read after. Can you read land, hill, flat, lake by yourself?',
        sections: [
          {
            label: 'p. 12 · Land',
            lines: ['Earth is made up of land and water.', 'This is a picture of Earth.', 'Can you tell which part is land?', 'Which part is water?', 'Earth has different kinds of land.', 'A mountain is the highest form of land.', 'A hill is lower than a mountain.', 'A valley is the low land between mountains.', 'A valley is usually narrow.', 'Some land is flat.', 'Flat land is called a plain.', 'A plain is good for farming.'],
          },
          {
            label: 'p. 13 · Water',
            lines: ['Earth has different kinds of water.', 'An ocean is the largest body of water.', 'Oceans cover much of our Earth.', 'A lake is a large body of water.', 'It is surrounded by land.', 'A river is a long body of water.', 'It flows into an ocean.'],
          },
        ],
      },
      {
        kind: 'talk',
        title: 'Room on the Broom',
        tag: BROOM_VIDEO,
        tip: 'Watch the video from 0:00 to 7:38. Stop at 1:15 when the dog comes.',
        talk: [{ q: 'What does the dog want?', a: 'It wants to ride on the broom.' }],
      },
    ],
  },
  {
    date: '2026-11-13',
    title: '11 月 13 日 · 周五（自己做）',
    cards: [
      {
        kind: 'pick',
        title: 'Room on the Broom',
        tag: `${BROOM_VIDEO} · Task 1`,
        tip: 'Watch the video again: 0:00 to 7:38. Look for who gets on the broom!',
        question: 'Who rides on the broom? Tap all the right ones.',
        options: [
          { word: 'cat', icon: '🐱' },
          { word: 'dog', icon: '🐶' },
          { word: 'bird', icon: '🐦' },
          { word: 'frog', icon: '🐸' },
          { word: 'dragon', icon: '🐉' },
        ],
        answers: ['cat', 'dog', 'bird', 'frog'],
      },
      { ...LAND_WATER_CARD, tag: 'Task 2 · Word cards' },
      { kind: 'sort', title: 'Land or Water?', tag: 'Task 2 · Game', words: LAND_WATER },
      { ...CHECK_P13, tag: 'Task 3 · p. 13 · No. 1–4' },
    ],
  },
  {
    date: '2026-11-14',
    title: '11 月 14 日 · 周六',
    cards: [
      {
        kind: 'paper',
        title: 'Answer the Questions',
        tag: 'Reading Key K1 · p. 13 · Yellow box',
        tip: 'Say it first, then write. Many things: add s!',
        items: [
          { n: '1', icon: '🏔️', text: 'What are some different kinds of land?', options: ['mountains', 'hills', 'valleys', 'plains', 'deserts', 'islands'] },
          { n: '2', icon: '🌊', text: 'What are some different kinds of water?', options: ['oceans', 'lakes', 'rivers'] },
        ],
      },
      {
        kind: 'paper',
        title: 'A. Look, Read, and Write',
        tag: 'Reading Key K1 · p. 14 · A',
        bank: ['narrow', 'farming', 'dry', 'lower'],
        items: [
          { n: '1', icon: '⛰️', text: 'A hill is ____ than a mountain.' },
          { n: '2', icon: '🏞️', text: 'A valley is usually ____.' },
          { n: '3', icon: '🏜️', text: 'A desert is a ____ land.' },
          { n: '4', icon: '🌾', text: 'A plain is good for ____.' },
        ],
      },
      {
        kind: 'paper',
        title: 'B. Of or On?',
        tag: 'Reading Key K1 · p. 14 · B',
        tip: 'Circle the right word, then write it.',
        items: [
          { n: '1', icon: '🌍', text: 'Earth is made up ____ land and water.', options: ['of', 'on'] },
          { n: '2', icon: '🏞️', text: 'A valley is ____ two mountains.', options: ['under', 'between'] },
          { n: '3', icon: '🏝️', text: 'An island is surrounded ____ water.', options: ['at', 'by'] },
          { n: '4', icon: '🛶', text: 'A river flows ____ an ocean.', options: ['into', 'onto'] },
        ],
      },
      storyCard(1, 2),
      {
        kind: 'review',
        title: 'Make Sentences',
        tag: 'Unit 2 · Say it',
        words: [
          { word: 'mountain', sentence: 'The mountain is high.' },
          { word: 'hill', sentence: 'A hill is lower than a mountain.' },
          { word: 'island', sentence: 'An island is surrounded by water.' },
        ],
      },
    ],
  },
  {
    date: '2026-11-15',
    title: '11 月 15 日 · 周日',
    cards: [
      {
        kind: 'talk',
        title: 'Can I Ride on Your Broom?',
        tag: BROOM_VIDEO,
        tip: 'Pause at 1:15, 2:25 and 3:36. Read the words in the book. Then act it out!',
        talk: [
          { q: 'I found your hat! Can I ride on your broom?', a: 'Yes, you can!' },
          { q: 'I found your bow! Can I ride on your broom?', a: 'Yes, you can!' },
          { q: 'I found your wand! Can I ride on your broom?', a: 'Yes, you can!' },
          // 约 5:15 泥巴怪出现，6:12 揭晓
          { q: 'Who is it?', a: 'It is the cat, the dog, the bird and the frog!' },
        ],
      },
      storyCard(3, 5),
      RETELL,
    ],
  },
  {
    date: '2026-11-17',
    title: '11 月 17 日 · 周二',
    cards: [
      {
        kind: 'word',
        word: 'I',
        tag: 'Sight Words 17',
        meaning: '我',
        spell: ['I'],
        tip: 'I is always a big letter! I 永远大写。',
        sentences: ['I am Tom.', 'I am a girl.', 'I am happy.'],
        remember: { say: 'I am', not: 'i am' },
      },
      {
        kind: 'word',
        word: 'am',
        tag: 'Sight Words 18',
        meaning: '是（只跟 I 一起）',
        spell: ['A', 'M'],
        tip: 'I and am are best friends. I am = I’m',
        sentences: ['I am Yoyo.', 'I am a student.', 'I am at home.'],
        remember: { say: 'I am', not: 'I is' },
      },
      {
        kind: 'talk',
        title: 'All About Me',
        tag: 'Say it · Full sentence',
        tip: 'Answer with I am …',
        talk: [
          { q: 'Who are you?', a: 'I am Yoyo.' },
          { q: 'Are you a boy or a girl?', a: 'I am a girl.' },
          { q: 'How do you feel?', a: 'I am happy.' },
          { q: 'Where are you?', a: 'I am at home.' },
          { q: 'What are you doing?', a: 'I am reading.' },
        ],
      },
      poster('4 Ways to Use I AM', 'u3-i-am', ['I am a student.', 'I am reading a book.', 'I am happy.', 'I am at home.']),
      workbook(
        [
          [17, 'I', '③ 圈出 3 个单独的 I'],
          [18, 'am', '④ 拼写格：a m'],
        ],
        ['I am Tom.', 'I am Yoyo.', 'I am a girl.', 'I am happy.'],
      ),
    ],
  },
  {
    date: '2026-11-18',
    title: '11 月 18 日 · 周三',
    cards: [
      {
        kind: 'word',
        word: 'you',
        tag: 'Sight Words 19',
        meaning: '你',
        spell: ['Y', 'O', 'U'],
        tip: 'you = the person I talk to 👉',
        sentences: ['I love you.', 'You are tall.', 'You are my friend.'],
      },
      {
        kind: 'word',
        word: 'are',
        tag: 'Sight Words 20',
        meaning: '是（跟 you / we / they）',
        spell: ['A', 'R', 'E'],
        tip: 'ar like car and star. The e is quiet. 结尾的 e 不发音',
        family: [
          { head: 'c', tail: 'ar' },
          { head: 'st', tail: 'ar' },
          { head: 'j', tail: 'ar' },
          { head: 'f', tail: 'ar' },
        ],
        sentences: ['You are tall.', 'You are kind.', 'You are funny.'],
        remember: { say: 'You are', not: 'You is' },
      },
      {
        kind: 'talk',
        title: 'Say Something Nice',
        tag: 'Say it · You are …',
        tip: 'Every answer starts with You are!',
        talk: [
          { q: 'You are tall.', a: 'You are tall, too!' },
          { q: 'You are my friend.', a: 'You are my dad.' },
          { q: 'You are kind.', a: 'You are funny.' },
        ],
      },
      {
        kind: 'read',
        title: 'I Am a Mouse',
        tag: `${U3} · p.18`,
        tip: '🐭 You are the mouse. 🐱 Dad is the cat.',
        sections: [{ lines: ['I am a mouse.', 'You are a cat.', 'You are running.', 'I am running, too!', 'Eek!'] }],
      },
      poster('My Pronouns', 'u3-my-pronouns', ['I am happy.', 'You are kind.', 'He is Tom.', 'She is Mia.', 'We are friends.', 'They are in the park.']),
      workbook(
        [
          [19, 'you', '③ 圈出 2 个 you　④ y _ u 填 o，_ o u 填 y'],
          [20, 'are', '④ 拼写格：a r e，别忘了最后的 e'],
        ],
        ['I love you.', 'You are my friend.', 'You are tall.'],
      ),
    ],
  },
  {
    date: '2026-11-19',
    title: '11 月 19 日 · 周四',
    cards: [
      {
        kind: 'word',
        word: 'we',
        tag: 'Sight Words 21',
        meaning: '我们',
        spell: ['W', 'E'],
        tip: 'we = me and you 🤝 The e says its name.',
        family: [
          { head: 'w', tail: 'e' },
          { head: 'm', tail: 'e' },
          { head: 'h', tail: 'e' },
          { head: 'sh', tail: 'e' },
        ],
        sentences: ['We win!', 'We are friends.', 'We are a family.'],
        remember: { say: 'We are', not: 'We is' },
      },
      {
        kind: 'word',
        word: 'they',
        tag: 'Sight Words 22',
        meaning: '他们 / 她们 / 它们',
        spell: ['T', 'H', 'E', 'Y'],
        tip: 'th + ey. More than one: they are.',
        sentences: ['They play ball.', 'They are my friends.', 'They are at school.'],
        remember: { say: 'they', not: 'thay' },
      },
      {
        kind: 'talk',
        title: 'Who Are We? Who Are They?',
        tag: 'Say it · More than one: are',
        talk: [
          { q: 'Who are we?', a: 'We are a family.' },
          { q: 'Where are we?', a: 'We are at home.' },
          { q: 'Who are they?', a: 'They are my friends.' },
          { q: 'What are they?', a: 'They are toys. They are small.' },
        ],
      },
      {
        kind: 'read',
        title: 'They Have Fun',
        tag: `${U3} · p.19`,
        tip: 'Can you spell kicks, fast and fun?',
        sections: [{ lines: ['They play ball.', 'He kicks the ball.', 'She runs fast.', 'They have fun.'] }],
      },
      poster('4 Ways to Use THEY / WE / YOU ARE', 'u3-they-we-you-are', ['They are students.', 'We are playing.', 'You are kind.', 'We are at home.']),
      workbook(
        [
          [21, 'we', '题目以练习册为准'],
          [22, 'they', '题目以练习册为准'],
        ],
        ['We are friends.', 'We are happy.', 'They are my friends.', 'They are at school.'],
        '①–④ 自己做，⑤写一句自己的。',
      ),
    ],
  },
  {
    date: '2026-11-20',
    title: '11 月 20 日 · 周五',
    cards: [
      {
        kind: 'word',
        word: 'he',
        tag: 'Sight Words 23',
        meaning: '他',
        spell: ['H', 'E'],
        tip: 'he = one boy 👦 Only one: is.',
        sentences: ['He is my friend.', 'He is my brother.', 'He is happy.'],
        remember: { say: 'He is', not: 'He are' },
      },
      {
        kind: 'word',
        word: 'she',
        tag: 'Sight Words 24',
        meaning: '她',
        spell: ['S', 'H', 'E'],
        tip: 'sh says "shh" 🤫 she = one girl 👧',
        sentences: ['She is my teacher.', 'She is my mom.', 'She is kind.'],
        remember: { say: 'A girl is she.', not: 'A girl is he.' },
      },
      {
        kind: 'talk',
        title: 'Look at a Photo',
        tag: 'Say it · He is … / She is …',
        tip: 'Point at a family photo. A boy is he. A girl is she.',
        talk: [
          { q: 'Who is he?', a: 'He is my brother.' },
          { q: 'Is he big or small?', a: 'He is small.' },
          { q: 'Who is she?', a: 'She is my mom.' },
          { q: 'Is she kind?', a: 'Yes. She is kind.' },
          { q: 'Who is she?', a: 'She is my teacher.' },
        ],
      },
      poster('4 Ways to Use HE / SHE IS', 'u3-he-she-is', ['He is a student.', 'She is a teacher.', 'He is reading.', 'She is painting.', 'He is happy.', 'She is sleepy.', 'He is at home.', 'She is at school.']),
      workbook(
        [
          [23, 'he', '题目以练习册为准'],
          [24, 'she', '题目以练习册为准'],
        ],
        ['He is my brother.', 'He is my dad.', 'She is my mom.', 'She is my teacher.'],
        '①–④ 自己做，⑤写一句自己的。',
      ),
    ],
  },
  {
    date: '2026-11-21',
    title: '11 月 21 日 · 周六',
    cards: [
      {
        kind: 'read',
        title: 'We Are Friends',
        tag: `${U3} · p.20–21`,
        tip: 'Read it yourself! 自己读，卡住了再点一下听。',
        sections: [
          { lines: ['I am Tom.', 'You are Amy.', 'We are friends.'] },
          { lines: ['He is John.', 'She is Sue.', 'They are friends.'] },
          { lines: ['She is Ms. Brown.', 'She is my teacher.', 'She is a good teacher.'] },
          { lines: ['We like school.', 'School is fun!'], words: [{ word: 'friend', note: '朋友' }, { word: 'teacher', note: '老师' }, { word: 'school', note: '学校' }] },
        ],
      },
      {
        kind: 'talk',
        title: 'After the Story',
        tag: 'Say it · Full sentence',
        talk: [
          { q: "Who is Tom's friend?", a: 'Amy. She is Amy.' },
          { q: 'Who is Ms. Brown?', a: 'She is a teacher.' },
          { q: 'Do they like school?', a: 'Yes. They like school.' },
        ],
      },
      {
        kind: 'paper',
        title: 'After Reading',
        tag: `${U3} · p.21`,
        tip: '在课本上做：①② 圈出对的词，③④ 勾 Yes 或 No。',
        items: [
          { n: '1', text: 'We is / are friends.', options: ['is', 'are'] },
          { n: '2', text: 'He / She is a good teacher.', options: ['He', 'She'] },
          { n: '3', text: 'They are friends.', options: ['Yes', 'No'] },
          { n: '4', text: "We don't like school.", options: ['Yes', 'No'] },
        ],
      },
      {
        kind: 'paper',
        title: 'Word List',
        tag: `${U3} · p.16–17`,
        tip: '课上没填完的补上：补字母，勾出会读的词。',
        bank: ['I', 'am', 'you', 'are', 'we', 'they', 'he', 'she'],
        items: [],
      },
      {
        kind: 'paper',
        title: 'Write 6 Sentences',
        tag: 'Notebook · Homework',
        tip: '先说再写，一行一句，写你自己的事。检查：I 大写，句首大写，句末有句号。',
        items: [
          { n: '1', text: 'I am ____.', options: ['I am Yoyo.', 'I am seven.'] },
          { n: '2', text: 'You are ____.', options: ['You are my dad.'] },
          { n: '3', text: 'He is ____.', options: ['He is my brother.'] },
          { n: '4', text: 'She is ____.', options: ['She is my mom.'] },
          { n: '5', text: 'We are ____.', options: ['We are a family.'] },
          { n: '6', text: 'They are ____.', options: ['They are my friends.'] },
        ],
      },
    ],
  },
  {
    date: '2026-11-22',
    title: '11 月 22 日 · 周日',
    cards: [
      { kind: 'review', title: 'My 8 Words', tag: 'Unit 3 · Dictation', words: U3_WORDS },
      AM_ARE_IS,
      poster('We Are Friends!', 'u3-we-are-friends', ['I am happy.', 'We are friends.'], 'Point · Say · Play'),
      {
        kind: 'review',
        title: 'Unit 2 Words',
        tag: 'Review · p.17',
        words: [
          { word: 'look', sentence: 'Look!' },
          { word: 'at', sentence: 'Look at the cat.' },
          { word: 'me', sentence: 'Look at me.' },
          { word: 'who', sentence: 'Who is it?' },
          { word: 'this', sentence: 'This is my cat.' },
          { word: 'that', sentence: 'That is a bird.' },
          { word: 'is', sentence: 'It is a cat.' },
          { word: 'not', sentence: 'It is not a dog.' },
        ],
      },
    ],
  },
  // 11/23（周一）线下课讲完 Room on the Broom。作业：听故事几遍、读简化版、用自己的话复述，下次课前可以发复述视频。
  // 每天还有美森 PU 和牛津树，伊顿每天只做一件事、10 分钟左右，周二到周日每天都有：
  // 周二看视频 → 周三到周五每天读一两段 → 周六看着提示串起来讲 → 周日再看一遍视频、录复述视频。
  {
    date: '2026-11-24',
    title: '11 月 24 日 · 周二',
    cards: [
      {
        kind: 'talk',
        title: 'Listen to the Story',
        tag: BROOM_VIDEO,
        tip: 'Watch the video from 0:00 to 7:38. Just listen and enjoy!',
        talk: [{ q: 'Who rides on the broom?', a: 'The witch, the cat, the dog, the bird and the frog.' }],
      },
    ],
  },
  {
    date: '2026-11-25',
    title: '11 月 25 日 · 周三',
    cards: [
      storyCard(1, 2),
      {
        kind: 'talk',
        title: 'What Did She Lose?',
        tag: 'Retell · Part 1–2',
        tip: 'Ask and answer with Mum or Dad.',
        talk: [
          { q: 'What did the witch lose first?', a: 'She lost her hat.' },
          { q: 'Who found the hat?', a: 'The dog found it.' },
          { q: 'What did she lose next?', a: 'She lost her bow.' },
          { q: 'Who found the bow?', a: 'The bird found it.' },
          { q: 'What did she lose then?', a: 'She lost her wand.' },
          { q: 'Who found the wand?', a: 'The frog found it.' },
        ],
      },
    ],
  },
  {
    date: '2026-11-26',
    title: '11 月 26 日 · 周四',
    cards: [
      storyCard(3, 4),
      {
        kind: 'talk',
        title: 'What Happened Next?',
        tag: 'Retell · Part 3–4',
        tip: 'Say what happened next. Short sentences are OK!',
        talk: [
          { q: 'All the friends got on the broom. What happened next?', a: 'The broom broke. They fell into the mud.' },
          { q: 'A hungry dragon saw the witch. What happened next?', a: 'The friends hid in the mud. They looked like a big creature.' },
          { q: 'How did the dragon feel?', a: 'The dragon was scared. It flew away.' },
        ],
      },
    ],
  },
  {
    date: '2026-11-27',
    title: '11 月 27 日 · 周五',
    cards: [
      storyCard(5, 5),
      {
        kind: 'review',
        title: "Teacher's Words",
        tag: 'Room on the Broom · Words',
        words: [
          { word: 'ginger', sentence: 'The witch has long ginger hair.' },
          { word: 'plait', sentence: 'She wears her hair in a plait.' },
          { word: 'bow', sentence: 'The bird found her bow.' },
          { word: 'cauldron', sentence: 'She stirs the cauldron.' },
          { word: 'potion', sentence: 'She makes a magic potion.' },
          { word: 'broomstick', sentence: 'They all fly on the broomstick.' },
        ],
      },
    ],
  },
  {
    date: '2026-11-28',
    title: '11 月 28 日 · 周六',
    cards: [
      RETELL,
      {
        kind: 'talk',
        title: 'Is There Room?',
        tag: 'Act it out',
        tip: 'You are the animal. Mum or Dad is the witch.',
        talk: [
          { q: 'Is there room on the broom for a dog like me?', a: 'Yes!' },
          { q: 'Is there room on the broom for a bird like me?', a: 'Yes, there is!' },
          { q: 'Is there room on the broom for a frog like me?', a: 'Yes, climb on!' },
        ],
      },
    ],
  },
  {
    date: '2026-11-29',
    title: '11 月 29 日 · 周日',
    cards: [
      {
        kind: 'talk',
        title: 'Listen Again',
        tag: BROOM_VIDEO,
        tip: 'Watch the video from 0:00 to 7:38 one more time. Then tell the story!',
        talk: [{ q: 'What did the witch say at the end?', a: 'She said thank you.' }],
      },
      {
        kind: 'talk',
        title: 'Record Your Story',
        tag: 'Retell · Video for the teacher',
        tip: 'Tell the whole story in your own words. You don’t need to know every word! Mum or Dad records a video.',
        talk: [
          { q: 'How does the story start?', a: 'A witch and her cat fly on a broom.' },
          { q: 'What happened next?', a: 'The wind blew away her hat, her bow and her wand.' },
          { q: 'Who found them?', a: 'A dog, a bird and a frog found them.' },
          { q: 'Then what happened?', a: 'The broom broke and a dragon came.' },
          { q: 'How does the story end?', a: 'The witch makes a new broom. There is room for every friend.' },
        ],
      },
    ],
  },
  // ---- Unit 4 It Is My Book（11/30 线下课，Sight Word Key 第 22–23 页，Sight Words 25–32）----
  // 作业：①练习册里用 8 个新词各写自己的句子 ②本子上用 its 写 5 句。
  // 课上还讲了 Its + 名词 + is / are、职业（earn、waiter、mail carrier、service / community jobs）、复习 island / lake 和比较级。
  // 每天 10 分钟左右：周二到周五每天两个新词（周四专门练 its），周六讲职业，周日把整个单元说一遍。
  {
    date: '2026-12-01',
    title: '12 月 1 日 · 周二',
    cards: [
      {
        kind: 'word',
        word: 'my',
        tag: 'Sight Words 26',
        meaning: '我的',
        spell: ['M', 'Y'],
        tip: 'my = it belongs to me 🙋 The y says “eye”, like by and fly.',
        family: [
          { head: 'm', tail: 'y' },
          { head: 'b', tail: 'y' },
          { head: 'fl', tail: 'y' },
          { head: 'cr', tail: 'y' },
        ],
        sentences: ['It is my book.', 'This is my mom.', 'My bag is red.'],
        remember: { say: 'my book', not: 'me book' },
      },
      {
        kind: 'word',
        word: 'your',
        tag: 'Sight Words 27',
        meaning: '你的',
        spell: ['Y', 'O', 'U', 'R'],
        tip: 'you + r = your 👉 It belongs to you.',
        sentences: ['Is it your book?', 'Your bag is blue.', 'This is your pencil.'],
        remember: { say: 'your book', not: 'you book' },
      },
      {
        kind: 'talk',
        title: 'Is It Your Book?',
        tag: 'Say it · my / your',
        tip: 'Point to things at home. Mum or Dad asks, you answer with my or your.',
        talk: [
          { q: 'Is it your book?', a: 'Yes, it is my book.' },
          { q: 'Is it your cup?', a: 'No, it is your cup.' },
          { q: 'What is your name?', a: 'My name is Yoyo.' },
          { q: 'Where is your bag?', a: 'My bag is here.' },
        ],
      },
      {
        kind: 'review',
        title: 'Service Jobs',
        tag: `${AT3} · Key Words`,
        tip: 'Service jobs: doing things for other people. 每个词说一句：A bus driver helps people by driving them to school.',
        words: [
          { word: 'waiter', zh: '服务员', sentence: 'The waiter brings soup to our table.' },
          { word: 'doctor', zh: '医生', sentence: 'The doctor checks my sore throat.' },
          { word: 'bus driver', zh: '公交车司机', sentence: 'Our bus driver takes us to school.' },
          { word: 'deliveryman', zh: '送货员', sentence: 'The deliveryman carries a box to our door.' },
        ],
      },
      workbook(
        [
          [26, 'my', '题目以练习册为准'],
          [27, 'your', '题目以练习册为准'],
        ],
        ['It is my book.', 'My name is Yoyo.', 'Is it your pencil?', 'Your bag is blue.'],
        '老师要的是⑤：my、your 各造一句自己的，先说再写。①–④ 按练习册实际题目做。',
      ),
    ],
  },
  {
    date: '2026-12-02',
    title: '12 月 2 日 · 周三',
    cards: [
      {
        kind: 'word',
        word: 'his',
        tag: 'Sight Words 28',
        meaning: '他的',
        spell: ['H', 'I', 'S'],
        tip: 'he 👦 → his. It belongs to a boy.',
        sentences: ['It is his bag.', 'His name is Tom.', 'His hat is big.'],
        remember: { say: 'his bag', not: 'he bag' },
      },
      {
        kind: 'word',
        word: 'her',
        tag: 'Sight Words 29',
        meaning: '她的',
        spell: ['H', 'E', 'R'],
        tip: 'she 👧 → her. It belongs to a girl.',
        sentences: ['Her bag is red.', 'Her name is Mia.', 'It is her dog.'],
        remember: { say: 'her bag', not: 'she bag' },
      },
      {
        kind: 'talk',
        title: 'His or Her?',
        tag: 'Say it · Boy: his · Girl: her',
        tip: 'A boy 👦 → his. A girl 👧 → her.',
        talk: [
          { q: 'Is it Tom’s hat?', a: 'Yes, it is his hat.' },
          { q: 'Is it Mia’s bag?', a: 'Yes, it is her bag.' },
          { q: 'What is his name?', a: 'His name is Tom.' },
          { q: 'What is her name?', a: 'Her name is Mia.' },
        ],
      },
      {
        kind: 'review',
        title: 'Community Jobs & Volunteers',
        tag: `${AT3} · Key Words`,
        tip: 'Community jobs help everyone in our town. Volunteers help others and work for free（不拿钱）.',
        words: [
          { word: 'police officer', zh: '警察', sentence: 'A police officer helps a lost child find her family.' },
          { word: 'firefighter', zh: '消防员', sentence: 'The firefighter puts out the fire.' },
          { word: 'mail carrier', zh: '邮递员', sentence: 'The mail carrier puts a letter in our mailbox.' },
          { word: 'help others', zh: '帮助别人', sentence: 'A volunteer helps others.' },
          { word: 'work for free', zh: '不拿钱地工作', sentence: 'Volunteers work for free.' },
        ],
      },
      workbook(
        [
          [28, 'his', '题目以练习册为准'],
          [29, 'her', '题目以练习册为准'],
        ],
        ['His name is Tom.', 'It is his ball.', 'Her bag is red.', 'Her name is Mia.'],
        '老师要的是⑤：his、her 各造一句自己的，先说再写。①–④ 按练习册实际题目做。',
      ),
    ],
  },
  {
    date: '2026-12-03',
    title: '12 月 3 日 · 周四',
    cards: [
      {
        kind: 'word',
        word: 'it',
        tag: 'Sight Words 25',
        meaning: '它',
        spell: ['I', 'T'],
        tip: 'Hold a toy cat 🐱 Point to the cat: It is my cat.',
        family: [
          { head: 'h', tail: 'it' },
          { head: 's', tail: 'it' },
          { head: 'b', tail: 'it' },
          { head: 'k', tail: 'it' },
        ],
        sentences: ['It is my cat.', 'It is a book.', 'It is red.'],
        remember: { say: 'It is a cat.', not: 'It a cat.' },
      },
      {
        kind: 'word',
        word: 'its',
        tag: 'Sight Words 31',
        meaning: '它的',
        spell: ['I', 'T', 'S'],
        tip: 'Same toy cat! Point to the cat: It is my cat. Point to the tail: Its tail is long. No ’ in its!',
        sentences: ['It is my cat. Its tail is long.', 'Its ears are long.', 'Its color is red.'],
        remember: { say: 'Its tail is long.', not: 'It’s tail is long.' },
      },
      poster("Let's Learn ITS!", 'u4-lets-learn-its', ['Its tail is long.', 'Its ears are long.', 'Its ball is red.', 'Its nest is small.', 'Its leaves are green.', 'Its wheels are black.']),
      {
        kind: 'match',
        title: 'Its … is or are?',
        tag: 'Unit 4 · Game',
        tip: 'One thing: is ☝️ Two or more: are ✌️ 写字慢的话，这个游戏玩一半就行。',
        choices: ['is', 'are'],
        items: [
          { who: 'Its tail', answer: 'is', sentences: ['Its tail is long.', 'Its tail is white.'] },
          { who: 'Its ears', answer: 'are', sentences: ['Its ears are long.', 'Its ears are pink.'] },
          { who: 'Its color', answer: 'is', sentences: ['Its color is red.', 'Its color is blue.'] },
          { who: 'Its wheels', answer: 'are', sentences: ['Its wheels are round.', 'Its wheels are black.'] },
          { who: 'Its nest', answer: 'is', sentences: ['Its nest is small.', 'Its nest is in the tree.'] },
          { who: 'Its windows', answer: 'are', sentences: ['Its windows are shiny.', 'Its windows are big.'] },
        ],
      },
      {
        kind: 'paper',
        title: 'Its Sentences 1–2',
        tag: 'Notebook · Homework',
        tip: '先找家里一个玩具或小动物说出来，再写。一句用 is，一句用 are。检查：句首大写，句末有句号。',
        items: [
          { n: '1', text: 'Its ____ is ____.', options: ['Its tail is long.', 'Its color is red.'] },
          { n: '2', text: 'Its ____ are ____.', options: ['Its ears are big.', 'Its wheels are round.'] },
        ],
      },
      workbook(
        [
          [25, 'it', '题目以练习册为准'],
          [31, 'its', '题目以练习册为准'],
        ],
        ['It is my cat.', 'It is big.', 'Its tail is long.', 'Its ears are small.'],
        '老师要的是⑤：it、its 各造一句自己的，先说再写。①–④ 按练习册实际题目做。',
      ),
    ],
  },
  {
    date: '2026-12-04',
    title: '12 月 4 日 · 周五',
    cards: [
      {
        kind: 'word',
        word: 'our',
        tag: 'Sight Words 30',
        meaning: '我们的',
        spell: ['O', 'U', 'R'],
        tip: 'we 🤝 → our. It belongs to us.',
        sentences: ['This is our home.', 'Our class is fun.', 'Our teacher is kind.'],
        remember: { say: 'our home', not: 'we home' },
      },
      {
        kind: 'word',
        word: 'their',
        tag: 'Sight Words 32',
        meaning: '他们的',
        spell: ['T', 'H', 'E', 'I', 'R'],
        tip: 'they 👫 → their. It belongs to them.',
        sentences: ['Their ball is blue.', 'This is their house.', 'Their toys are in the box.'],
        remember: { say: 'their ball', not: 'they ball' },
      },
      poster('Whose Is It?', 'u4-whose-is-it', ['This is my book.', 'Her bag is red.', 'Their ball is blue.', 'Its tail is long.']),
      {
        kind: 'review',
        title: 'Power Verbs',
        tag: `${AT3} · p.17`,
        tip: '边做动作边说。说两种：I feed my dog. She feeds her dog.（she 后面加 s）',
        words: [
          { word: 'work', zh: '工作', sentence: 'He works hard.' },
          { word: 'earn', zh: '挣（钱）', sentence: 'People earn money at work.' },
          { word: 'feed', zh: '喂', sentence: 'I feed my dog.' },
          { word: 'water', zh: '浇水', sentence: 'I water plants.' },
          { word: 'serve', zh: '上菜，服务', sentence: 'A waiter serves food.' },
        ],
      },
      {
        kind: 'paper',
        title: 'Its Sentence 3',
        tag: 'Notebook · Homework',
        tip: '今天只写 1 句，换一样新东西（不用小猫了）。检查 is / are 对不对。',
        items: [{ n: '3', text: 'Its ____ is / are ____.', options: ['Its nose is small.', 'Its eyes are black.'] }],
      },
      workbook(
        [
          [30, 'our', '题目以练习册为准'],
          [32, 'their', '题目以练习册为准'],
        ],
        ['This is our home.', 'Our class is fun.', 'Their ball is blue.', 'Their toys are in the box.'],
        '老师要的是⑤：our、their 各造一句自己的。写完这两句，8 个词的练习册就全写完了。',
      ),
    ],
  },
  {
    date: '2026-12-05',
    title: '12 月 5 日 · 周六',
    cards: [
      MANY_JOBS_TEXT,
      {
        kind: 'talk',
        title: 'What Do They Do?',
        tag: `${AT3} · Word Families`,
        tip: 'Mum or Dad asks, you answer. Then you ask!',
        talk: [
          { q: 'What is a job?', a: 'A job is the work people do.' },
          { q: 'Why do people work?', a: 'Most people have jobs to earn money.' },
          { q: 'What do farmers do?', a: 'Farmers grow fruits and vegetables.' },
          { q: 'What do doctors do?', a: 'Doctors help sick people.' },
          { q: 'What do waiters do?', a: 'Waiters serve food at restaurants.' },
          { q: 'What do firefighters do?', a: 'Firefighters put out fires.' },
          { q: 'What do volunteers do?', a: 'Volunteers work for free to help others.' },
          { q: 'What are your jobs at home?', a: 'I help my mom cook dinner.' },
        ],
      },
      {
        kind: 'talk',
        title: 'At the Restaurant',
        tag: 'Act it out · Service jobs',
        tip: 'You are the waiter, Mum or Dad orders. Then switch! waiter 读 “way-ter”。做饭的人是 cook，不是 cooker（cooker 是锅）。',
        talk: [
          { q: 'Good afternoon. What would you like to have today?', a: 'I would like noodles, please.' },
          { q: 'Who writes down your order?', a: 'The waiter writes down my order.' },
          { q: 'Who makes the food in the kitchen?', a: 'The cook makes the food.' },
        ],
      },
      {
        kind: 'talk',
        title: 'Warm-up for Sunday',
        tag: 'You ask! · Island, lake, longer',
        tip: 'Draw an island and a lake, and take two real pencils. You are the teacher: ask Mum or Dad!',
        talk: [
          { q: 'What do we call land that is surrounded by water?', a: 'An island.' },
          { q: 'What do we call water that is surrounded by land?', a: 'A lake.' },
          { q: 'Which pencil is longer?', a: 'The blue pencil is longer than the red pencil.' },
        ],
      },
      {
        kind: 'paper',
        title: 'Its Sentences 4–5',
        tag: 'Notebook · Homework',
        tip: '挑一个最喜欢的玩具，先说再写，凑够 5 句 its。写完这周两项作业就都完成啦。',
        items: [
          { n: '4', text: 'Its ____ is ____.', options: ['Its fur is soft.', 'Its color is pink.'] },
          { n: '5', text: 'Its ____ are ____.', options: ['Its eyes are big.', 'Its legs are short.'] },
        ],
      },
    ],
  },
  {
    date: '2026-12-06',
    title: '12 月 6 日 · 周日',
    cards: [
      { kind: 'review', title: 'My 8 Words', tag: 'Unit 4 · Dictation', words: U4_WORDS },
      {
        kind: 'paper',
        title: 'Word List',
        tag: `${U4} · p.22–23`,
        tip: '课本第 22–23 页课上没填完的才补：补字母，勾出会读的词。',
        bank: U4_WORDS.map((w) => w.word),
        items: [],
      },
      {
        kind: 'talk',
        title: 'Be the Teacher!',
        tag: 'Say it all · This week',
        tip: '“Yoyo，今天我没去上伊顿，你教教我这周学了什么？”桌上放玩具车、菜单、课本 Many Jobs、岛湖图、两支笔，让她挑着讲。下面的问题只在她卡住时用；讲完车换成小兔，看她能不能自己从 Its wheels are round 换到 Its ears are long。',
        talk: [
          { q: 'Whose book is it?', a: 'It is my book.' },
          { q: 'Is it Tom’s bag or Mia’s bag?', a: 'It is her bag.' },
          { q: 'Look at the cat. Tell me about its tail.', a: 'Its tail is long.' },
          { q: 'Look at the car. Tell me about its wheels.', a: 'Its wheels are round.' },
          { q: 'Why do people work?', a: 'Most people have jobs to earn money.' },
          { q: 'What does a waiter do?', a: 'A waiter serves food.' },
          { q: 'What does a mail carrier do?', a: 'A mail carrier brings letters to our home.' },
          { q: 'What do volunteers do?', a: 'Volunteers work for free to help others.' },
          { q: 'What do we call land that is surrounded by water?', a: 'An island.' },
          { q: 'What do we call water that is surrounded by land?', a: 'A lake.' },
          { q: 'Which pencil is longer?', a: 'The blue pencil is longer than the red pencil.' },
        ],
      },
    ],
  },
  {
    date: '2026-12-08',
    title: '12 月 8 日 · 周二',
    cards: [
      poster('Sight Word Review · 32 Words', 'sight-review-u1-4', ['I see a red kite.', 'Look at me!', 'We are friends.', 'It is my book.'], '4 个单元 32 个词，指着从头读到尾，卡住的词记下来。这周每天复习一部分，周末全都会拼。'),
      spellUnit(1, U1_REVIEW, '点词听，再说句子。盖住拼一拼：yellow 有两个 l，green 有两个 e。'),
      spellUnit(2, U2_REVIEW, 'who、this、that 拼写容易错：w-h-o，t-h-i-s，t-h-a-t。'),
      pigsCard(0, 2, '第一次读！爸爸妈妈读一句，你跟一句。找一找：a、the、me、this、is、my、yellow 这些学过的词。'),
      testPaper('A', 34, 'Look and write', '看图，从 4 个词里选一个写在框里。B 是听力，老师说不用做。', [], ['blue', 'me', 'who', 'green']),
    ],
  },
  {
    date: '2026-12-09',
    title: '12 月 9 日 · 周三',
    cards: [
      spellUnit(3, U3_REVIEW, 'I 永远大写。they 是 t-h-e-y，别写成 thay。'),
      AM_ARE_IS,
      pigsCard(0, 4, '先把第 28 页再读一遍，再读第 29 页。一只小猪说 my house，两只小猪说 our house！'),
      testPaper('C', 35, 'Read and match', '每句读出来，再连到对的图。第 4 句的 its 说的是谁的尾巴？', [
        { n: '1', text: 'I see a bird.' },
        { n: '2', text: 'We play at the park.' },
        { n: '3', text: 'I am Tom.' },
        { n: '4', text: 'Its tail is long.' },
      ]),
    ],
  },
  {
    date: '2026-12-10',
    title: '12 月 10 日 · 周四',
    cards: [
      spellUnit(4, U4_REVIEW, 'his、her、our、its、their 都是“谁的”。their 是 t-h-e-i-r。'),
      WHICH_WORD,
      HE_HIS,
      pigsCard(4, 6, '今天读第 30 页：三只小猪在红房子里。No! We do not like you. 读得有底气一点！'),
    ],
  },
  {
    date: '2026-12-11',
    title: '12 月 11 日 · 周五',
    cards: [
      THERE_THEIR,
      pigsCard(6, 8, '读第 31 页，故事读完啦！找一找：There is / There are 出现了几次？'),
      testPaper('D', 35, 'Read, choose, and write', '先看图，再从括号里选一个词写进框。写完整句读一遍。', [
        { n: '1', text: 'She is ____ happy.', options: ['no', 'not'] },
        { n: '2', text: 'The flower is ____.', options: ['red', 'blue'] },
        { n: '3', text: '____ is my teacher.', options: ['He', 'She'] },
        { n: '4', text: 'This is ____ book.', options: ['your', 'its'] },
      ]),
    ],
  },
  {
    date: '2026-12-12',
    title: '12 月 12 日 · 周六',
    cards: [
      pigsCard(0, 8, '整个故事自己读一遍，读不出来的点一下听。读完给自己打个分 ⭐⭐⭐'),
      {
        kind: 'talk',
        title: 'Quick Sentences',
        tag: `${REVIEW} · Review Game warm-up`,
        tip: '下周课上还玩掷骰子棋盘：走到哪个词，马上造一句。爸爸妈妈说词，你马上说句子，越快越好！在学校说 at school，不加 the。',
        talk: [
          { q: 'see', a: 'I see a bird.' },
          { q: 'an', a: 'I see an apple.' },
          { q: 'at', a: 'I am at school.' },
          { q: 'who', a: 'Who is he?' },
          { q: 'not', a: 'I am not cold.' },
          { q: 'they', a: 'They like dogs.' },
          { q: 'he', a: 'He has a ball.' },
          { q: 'his', a: 'That is his bike.' },
          { q: 'our', a: 'This is our room.' },
          { q: 'its', a: 'The dog wags its tail.' },
          { q: 'there', a: 'There is a pig in a yellow house.' },
          { q: 'their', a: 'Those are their shoes.' },
        ],
      },
      {
        kind: 'paper',
        title: 'Spelling Check 1',
        tag: `${REVIEW} · Notebook`,
        tip: '老师说 32 个词都要会写。今天爸爸妈妈报 Unit 1–2 的 16 个，写在本子上，错的圈出来明天再写。',
        bank: [...U1_REVIEW, ...U2_REVIEW].map((w) => w.word),
        items: [],
      },
    ],
  },
  {
    date: '2026-12-13',
    title: '12 月 13 日 · 周日',
    cards: [
      pigsCard(0, 8, '读给家里人听！可以分角色：你读小猪，爸爸妈妈读大灰狼。'),
      {
        kind: 'match',
        title: 'Tricky Words Mix',
        tag: `${REVIEW} · This week`,
        tip: '这周最容易混的四个词放在一起：he 他 · his 他的 · there 那里 / 有 · their 他们的',
        choices: ['he', 'his', 'there', 'their'],
        items: [
          // 只有一个能填对：一个人的东西 his、两个人以上的 their，前面的语境说清楚是几个人
          { who: '', answer: 'he', sentences: ['He has a ball.', 'He has a red ball.'] },
          { who: 'Tom has a bike. That is', answer: 'his', sentences: ['Tom has a bike. That is his bike.', 'Tom has a bike. That is his blue bike.'] },
          { who: '', answer: 'there', sentences: ['There are three pigs in a red house.', 'There are two pigs in a green house.'] },
          { who: 'Tom and Mia have new shoes. Those are', answer: 'their', sentences: ['Tom and Mia have new shoes. Those are their shoes.', 'Tom and Mia have new shoes. Those are their new shoes.'] },
          { who: 'Look! The cat is over', answer: 'there', sentences: ['Look! The cat is over there.', 'Look! The cat is over there, on the bed.'] },
          { who: 'The three pigs have a red house. They love', answer: 'their', sentences: ['The three pigs have a red house. They love their house.', 'The three pigs have a red house. They love their red house.'] },
        ],
      },
      {
        kind: 'talk',
        title: 'Be the Teacher!',
        tag: 'Say it all · This week',
        tip: '“Yoyo，这周伊顿学了什么？你来当老师教教我。”桌上放《三只小猪》、两双鞋、一个玩具小狗、一个骰子，让她挑着讲：讲故事、讲 he 和 his、there 和 their 怎么分、掷骰子造句。下面的问题只在她卡住时用。',
        talk: [
          { q: 'What does the wolf look for?', a: 'He looks for food.' },
          { q: 'How many pigs are in the green house?', a: 'There are two pigs.' },
          { q: 'Does the red house blow down?', a: 'No, it does not.' },
          { q: 'What happens to the wolf at the end?', a: 'He falls in the water and runs away.' },
          { q: 'Who is riding the bike?', a: 'He is riding the bike.' },
          { q: 'Whose bike is it?', a: 'It is his bike.' },
          { q: 'Where are the shoes?', a: 'The shoes are over there.' },
          { q: 'Whose shoes are they?', a: 'Those are their shoes.' },
          { q: 'Tell me about the dog’s tail.', a: 'Its tail is long.' },
          { q: 'Make a sentence with “see”.', a: 'I see a bird.' },
          { q: 'Make a sentence with “who”.', a: 'Who is he?' },
          { q: 'Make a sentence with “not”.', a: 'I am not cold.' },
          { q: 'Make a sentence with “they”.', a: 'They are my friends.' },
          { q: 'Make a sentence with “our”.', a: 'This is our room.' },
        ],
      },
      {
        kind: 'paper',
        title: 'Spelling Check 2',
        tag: `${REVIEW} · Notebook`,
        tip: '今天报 Unit 3–4 的 16 个，再把昨天错的写一遍。32 个都会写，下周课上就不怕啦！',
        bank: [...U3_REVIEW, ...U4_REVIEW].map((w) => w.word),
        items: [],
      },
    ],
  },
  {
    date: '2026-12-14',
    title: '12 月 14 日 · 周一',
    cards: [
      {
        kind: 'match',
        title: 'Who Does What?',
        tag: `${AT3} · Review`,
        tip: '课上复习了 Many Jobs：每种职业做什么事。选对的词，再把整句读出来。',
        choices: ['grow', 'help', 'serve', 'put out'],
        items: [
          { who: 'Farmers', answer: 'grow', sentences: ['Farmers grow fruits and vegetables.', 'Farmers grow apples and carrots.'] },
          { who: 'Doctors', answer: 'help', sentences: ['Doctors help sick people.', 'Doctors help people who are sick.'] },
          { who: 'Waiters', answer: 'serve', sentences: ['Waiters serve food.', 'Waiters serve food at restaurants.'] },
          { who: 'Firefighters', answer: 'put out', sentences: ['Firefighters put out fires.', 'Firefighters put out dangerous fires.'] },
        ],
      },
      {
        kind: 'vocab',
        title: 'Transportation',
        tag: `${AT4} · New words`,
        tip: 'Transportation moves people and things from place to place. 交通工具把人和东西从一个地方运到另一个地方。点一下听词和句子；bicycle 也可以叫 bike。',
        words: TRANSPORT,
      },
      { kind: 'sort', title: 'Land, Air or Water?', tag: `${AT4} · Game`, words: TRANSPORT },
      {
        kind: 'verbs',
        title: 'Power Verbs',
        tag: `${AT4} · Verbs`,
        verbs: [
          { word: 'ride', icon: '🚲', meaning: '骑', sentence: 'I ride my bike.' },
          { word: 'take', icon: '🚌', meaning: '乘坐', sentence: 'We take the bus.' },
          { word: 'carry', icon: '📦', meaning: '运，搬', sentence: 'Trucks carry boxes.' },
          { word: 'transport', icon: '⛴️', meaning: '运送', sentence: 'Ferries transport people.' },
        ],
        talkTitle: 'Ask and answer',
        talk: [
          { q: 'How does Jenny go to school?', a: 'She rides her bike to school.' },
          { q: 'Does Jenny ever take the bus?', a: 'Yes. Sometimes she takes the school bus.' },
          { q: 'What do trucks carry?', a: 'Trucks carry boxes.' },
          { q: 'What can fly in the air?', a: 'Airplanes, helicopters and jets can fly.' },
          { q: 'What goes on the water?', a: 'Ships and ferries go on the water.' },
        ],
        remember: { say: 'take the bus', not: 'sit the bus' },
      },
    ],
  },
  {
    date: '2026-12-15',
    title: '12 月 15 日 · 周二',
    cards: [
      transportCard(0, 5, '整篇课文。先每句点一下听，再自己从头读一遍，用手指着读。读完翻到下一张，合上书回答。'),
      {
        kind: 'talk',
        title: 'Don’t Look! 合上书说',
        tag: `${U4_STORY} · Say it`,
        tip: '老师上课就是这样问的：读完合上书，看着爸爸妈妈，用整句回答（Make a whole sentence）。先自己说，再点开听。',
        talk: [
          { q: 'Who is Jenny?', a: 'Jenny is a student.' },
          { q: 'How does Jenny go to school?', a: 'She rides her bike to school.' },
          { q: 'Does she always ride her bike?', a: 'No. Sometimes she takes the school bus, too.' },
          { q: 'What does transportation do?', a: 'Transportation moves people or things from one place to another.' },
        ],
      },
      VERBS_POSTER([...VERB_LINES.take, ...VERB_LINES.ride], '老师的动词海报。今天读 TAKE 和 RIDE 这 8 句。take 是坐（公交、地铁、出租车、渡轮），ride 是骑（自行车、滑板车），也可以说 ride the bus。'),
      {
        kind: 'talk',
        title: 'My Own Sentences · ride & take',
        tag: `${AT4} · Make your own`,
        tip: '老师说：用这些动词自己造句。先说自己的事：你骑什么？你坐什么去哪儿？说完再点开听例句。说 Jenny、妈妈时动词加 s（rides、takes）。',
        talk: [
          { q: 'Make a sentence with “ride”.', a: 'I ride my scooter in the park.' },
          { q: 'Make a sentence with “rides”. Talk about Jenny.', a: 'Jenny rides her bike to school.' },
          { q: 'Make a sentence with “take”.', a: 'We take a taxi to the station.' },
          { q: 'Make a sentence with “takes”. Talk about Mom.', a: 'Mom takes the subway to work.' },
        ],
      },
    ],
  },
  {
    // 周三家长会，作业轻一点：复习单词 + Review Test A、B
    date: '2026-12-16',
    title: '12 月 16 日 · 周三',
    cards: [
      {
        kind: 'vocab',
        title: 'Transportation Words',
        tag: `${AT4} · Review the words`,
        tip: '老师说：复习这一单元所有的词。先“学一学”点着听一遍；再换“看图说”，只看图说英文；最后“自己读”，只看英文读出来。',
        words: TRANSPORT,
      },
      rt1('A', 27, 'Look and write', `${BY_YOURSELF} A 题先看图。`, [
        { n: '1', icon: '🍁', text: 'Leaves ____ in fall.' },
        { n: '2', icon: '🏝️', text: 'An island is ____ by water.' },
        { n: '3', icon: '🌾', text: '____ are good for farming.' },
        { n: '4', icon: '🚛', text: 'A tanker truck ____ oil and gas.' },
      ], ['1 change colors', '2 surrounded', '3 Plains（放在句首，P 大写）', '4 carries'], ['change colors', 'plains', 'carries', 'surrounded']),
      rt1('B', 27, 'Circle and write', 'B 题先圈出对的词，再写在横线上。还是自己做，做完请爸爸妈妈对答案，错的用铅笔圈起来，周六再做。', [
        { n: '1', icon: '🌳', text: 'Spring comes ____ winter.', options: ['before', 'after'] },
        { n: '2', icon: '🩺', text: 'A doctor ____ people who are sick.', options: ['help', 'helps'] },
        { n: '3', icon: '🍲', text: 'Volunteers ____ to help others.', options: ['work for free', 'earn money'] },
        { n: '4', icon: '⛴️', text: 'A ____ moves on the water.', options: ['ferry', 'helicopter'] },
      ], ['1 after（冬天过完才是春天）', '2 helps（一个医生，动词加 s，就像 Jenny rides）', '3 work for free（志愿者不拿钱）', '4 ferry']),
    ],
  },
  {
    date: '2026-12-17',
    title: '12 月 17 日 · 周四',
    cards: [
      VERBS_POSTER([...VERB_LINES.drive, ...VERB_LINES.carry, ...VERB_LINES.transport], '今天读 DRIVE、CARRY、TRANSPORT 这 12 句。drive 是开（汽车、校车、拖拉机）；carry 是运、搬，自己拿着也是 carry；transport 是把人或东西从一个地方运到另一个地方。'),
      {
        kind: 'talk',
        title: 'My Own Sentences · drive, carry & transport',
        tag: `${AT4} · Make your own`,
        tip: '先自己说，再点开听例句。记住：ride a bike（骑车），drive a car（开车），不说 drive a bike。',
        talk: [
          { q: 'Make a sentence with “drive”.', a: 'The bus driver drives the school bus.' },
          { q: 'Make a sentence with “carry”.', a: 'I carry my backpack to school.' },
          { q: 'Make a sentence with “carries”. Talk about a truck.', a: 'The truck carries boxes.' },
          { q: 'Make a sentence with “transport”.', a: 'Airplanes transport people around the world.' },
        ],
      },
      rt1('C', 28, 'Complete the sentences', `${BY_YOURSELF} C 题复习季节和陆地、水。`, [
        { n: '1', icon: '🌸', text: 'Flowers ____ in spring.' },
        { n: '2', icon: '☀️', text: '____ comes after spring.' },
        { n: '3', icon: '🌦️', text: 'Weather changes from ____ to season.' },
        { n: '4', icon: '🍂', text: 'Fall is ____ than summer.' },
        { n: '5', icon: '🌍', text: 'Earth is ____ land and water.' },
        { n: '6', icon: '⛰️', text: 'Earth has different ____ land.' },
        { n: '7', icon: '🌾', text: '____ is called a plain.' },
        { n: '8', icon: '🏞️', text: 'Rivers ____ oceans.' },
      ], ['1 bloom', '2 Summer（句首大写）', '3 season', '4 cooler（秋天比夏天凉快）', '5 made up of', '6 kinds of', '7 Flat land（句首大写）', '8 flow into'], ['cooler', 'bloom', 'summer', 'season', 'flow into', 'flat land', 'made up of', 'kinds of']),
    ],
  },
  {
    date: '2026-12-18',
    title: '12 月 18 日 · 周五',
    cards: [
      rt1('D', 28, 'Complete the sentences', `${BY_YOURSELF} D 题是职业和交通，最后一题了！`, [
        { n: '1', icon: '👷', text: 'A ____ is the work people do.' },
        { n: '2', icon: '💰', text: 'Most people have jobs to ____ money.' },
        { n: '3', icon: '🚒', text: 'Some people ____ the community.' },
        { n: '4', icon: '🍲', text: 'Some volunteers ____ food to homeless people.' },
        { n: '5', icon: '🚲', text: 'Jenny ____ her bike to school.' },
        { n: '6', icon: '🚚', text: '____ moves people or things from one place to another.' },
        { n: '7', icon: '🚗', text: 'Some people ____ their cars to work.' },
        { n: '8', icon: '🚁', text: 'Airplanes and helicopters move ____.' },
      ], ['1 job', '2 earn', '3 work for', '4 serve', '5 rides（Jenny 一个人，加 s）', '6 Transportation（句首大写）', '7 drive', '8 in the air'], ['serve', 'in the air', 'job', 'transportation', 'drive', 'work for', 'earn', 'rides']),
      transportCard(0, 2, '读前两段：Jenny 怎么上学、大人怎么上班。自己读，读完合上书。'),
      {
        kind: 'talk',
        title: 'Look Back at the Story · 1–2',
        tag: `${U4_STORY} · Teacher’s questions`,
        tip: '老师留的问题，今天答前两个。合上书回答，开头可以用：“In the story, Jenny ___.” 第 2 题要说出三种。',
        talk: STORY_Q.slice(0, 2),
      },
    ],
  },
  {
    date: '2026-12-19',
    title: '12 月 19 日 · 周六',
    cards: [
      transportCard(2, 5, '读后三段：运很多东西的车、天上飞的、水上走的。读完合上书。'),
      {
        kind: 'talk',
        title: 'Look Back at the Story · 3–5',
        tag: `${U4_STORY} · Teacher’s questions`,
        tip: '老师留的问题，今天答后三个。第 3 题用：“A school bus carries ___, and a delivery truck carries ___.” goods 是货物：箱子、信、水果都算。第 5 题说 tanker truck（油罐车）也对。',
        talk: [
          ...STORY_Q.slice(2),
          { q: 'Which transportation would you choose to go to school? Why?', a: 'I would choose a bike because it is fun.' },
        ],
      },
      {
        kind: 'paper',
        title: 'Fix It! 错题再做',
        tag: `${RT1} · p.27–28`,
        tip: '这周 Review Test 错的题（铅笔圈起来的），把答案擦掉再做一遍。还错的请爸爸妈妈讲一讲，再把整句读三遍。全对的话，挑三句读给爸爸妈妈听！',
        items: [],
      },
    ],
  },
  {
    date: '2026-12-20',
    title: '12 月 20 日 · 周日',
    cards: [
      transportCard(0, 5, '整篇自己读，这次先不点听，卡住了再点。读得慢没关系，读对最重要。'),
      {
        kind: 'talk',
        title: 'All 5 Questions · 不看书',
        tag: `${U4_STORY} · Teacher’s questions`,
        tip: '老师的 5 个问题一口气答完，书合上。每题说整句。明天上课老师可能会问！',
        talk: STORY_Q,
      },
      {
        kind: 'talk',
        title: 'Be the Teacher! 爸爸说错了',
        tag: `${AT4} · Review`,
        tip: '爸爸妈妈故意说错，你来改：先说 No，再说对的整句。',
        talk: [
          { q: 'Daddy says: “I drive my bike to school.”', a: 'No. You ride your bike to school.' },
          { q: 'Daddy says: “Jenny always rides her bike to school.”', a: 'No. Sometimes she takes the school bus.' },
          { q: 'Daddy says: “Airplanes fly on the air.”', a: 'No. Airplanes fly in the air.' },
          { q: 'Daddy says: “A ferry moves in the air.”', a: 'No. A ferry moves on the water.' },
          { q: 'Daddy says: “A tanker truck carries people.”', a: 'No. A tanker truck carries oil and gas.' },
          { q: 'Daddy says: “Spring comes before winter.”', a: 'No. Spring comes after winter.' },
        ],
      },
      { kind: 'sort', title: 'Land, Air or Water?', tag: `${AT4} · Game`, words: TRANSPORT },
    ],
  },
  {
    // 新单元第一天：can / can’t + 认识植物的词；老师提醒 Review Test 第二页没写完的补完
    date: '2026-12-22',
    title: '12 月 22 日 · 周二',
    cards: [
      U5_CARD.can,
      U5_CARD['can’t'],
      YES_I_CAN('老师的海报。先读上面的一问一答，再读动物会做什么、不会做什么。读完爸爸妈妈问你 Can you jump? Can you swim?，照自己的情况答 Yes, I can. 或 No, I can’t.'),
      u5Sentences([['can', ['I can swim.', 'My mom can drive a car.']], ['can’t', ['I can’t fly.', 'A fish can’t walk.']]]),
      {
        kind: 'vocab',
        title: 'A World of Plants',
        tag: `${AT5} · Key Words · p.36`,
        tip: '新单元：植物的世界。今天“学一学”，点着听一遍。后天换“看图说”和“自己读”。',
        words: PLANT_WORDS,
      },
      {
        kind: 'paper',
        title: 'Review Test 1 · 第二页',
        tag: `${RT1} · p.28`,
        tip: '老师提醒：Review Test 第二页（p.28 的 C、D）没写完的要写完。上周在 App 里做过（12/17、12/18），翻开书看看是不是都写在书上了，空着的今天补上。都写好了就直接打勾。',
        items: [],
      },
    ],
  },
  {
    date: '2026-12-23',
    title: '12 月 23 日 · 周三',
    cards: [
      U5_CARD.yes,
      U5_CARD.no,
      {
        kind: 'talk',
        title: 'Who Am I?',
        tag: `${U5} · Game`,
        tip: '轮流出谜语：说两句 I can… I can’t…，对方猜是什么动物。最后一题你自己编一个考爸爸妈妈！',
        talk: [
          { q: 'I can jump. I can’t fly. Ribbit! Who am I?', a: 'You are a frog!' },
          { q: 'I can fly. I can sing. Who am I?', a: 'You are a bird!' },
          { q: 'I can swim. I can’t walk. Who am I?', a: 'You are a fish!' },
          { q: 'I can walk slowly. I can’t run fast. Who am I?', a: 'You are a turtle!' },
          { q: 'Now you make one!', a: 'I can ___. I can’t ___. Who am I?' },
        ],
      },
      u5Sentences([['yes', ['Yes, I can swim.', 'Yes, it is my book.']], ['no', ['No, I can’t fly.', 'No, it is not my cup.']]]),
      plantsBook(0, 1, '老师留的课外书，分三天读完。今天第 3–5 页：植物需要什么。先每句点一下听，再自己指着读一遍，读完合上书回答下一张。'),
      { kind: 'talk', title: 'Don’t Look! 合上书说', tag: `${PLANTS_BOOK} · p.3–5`, tip: '合上书，看着爸爸妈妈，用整句回答。先自己说，再点开听。', talk: BOOK_Q.need },
    ],
  },
  {
    date: '2026-12-24',
    title: '12 月 24 日 · 周四',
    cards: [
      U5_CARD.fly,
      U5_CARD.run,
      u5Sentences([['fly', ['A bird can fly.', 'A plane can fly high.']], ['run', ['I can run fast.', 'My dog can run.']]]),
      {
        kind: 'vocab',
        title: 'A World of Plants',
        tag: `${AT5} · Key Words · p.36`,
        tip: '先“看图说”：只看图说出英文；再换“自己读”：只看英文读出来。stem 是茎，roots 是根，fruit 是果实。',
        words: PLANT_WORDS,
      },
      plantsBook(1, 3, '课外书第 6–10 页：根、茎、叶。先点着听，再自己读。carrot 就是根哦！'),
      { kind: 'talk', title: 'Don’t Look! 合上书说', tag: `${PLANTS_BOOK} · p.6–10`, tip: '合上书，用整句回答。', talk: [...BOOK_Q.roots, BOOK_Q.leaves[0]] },
    ],
  },
  {
    date: '2026-12-25',
    title: '12 月 25 日 · 周五',
    cards: [
      U5_CARD.walk,
      U5_CARD.jump,
      {
        ...u5Sentences([['walk', ['I can walk to school.', 'A pig can walk.']], ['jump', ['A rabbit can jump.', 'I can jump high.']]]),
        tip: '写完今天这两句，8 个词的造句就都写完啦。翻回去，一句一句对着单词卡检查拼写：can’t 的撇号、walk 里不出声的 l、jump 最后的 mp。',
      },
      plantsBook(3, 5, '课外书最后一部分，第 11–16 页：种子、动物和我们。'),
      { kind: 'talk', title: 'Don’t Look! 合上书说', tag: `${PLANTS_BOOK} · p.11–16`, tip: '合上书，用整句回答。', talk: [...BOOK_Q.leaves.slice(1), ...BOOK_Q.animals] },
      {
        kind: 'verbs',
        title: 'Power Verbs',
        tag: `${AT5} · Verbs · p.36`,
        verbs: [
          { word: 'grow', icon: '🌱', meaning: '种植', sentence: 'I grow plants.' },
          { word: 'live', icon: '🌵', meaning: '生长，生活', sentence: 'Plants live in many places.' },
          { word: 'hold', icon: '🍎', meaning: '有，装着', sentence: 'The fruits hold seeds.' },
        ],
        talkTitle: 'Ask and answer',
        talk: [
          { q: 'What do we grow in our garden?', a: 'We grow beans in our garden.' },
          { q: 'Where do plants live?', a: 'Plants live in many places.' },
          { q: 'Where do cacti live?', a: 'Cacti live in the desert.' },
          { q: 'What does an apple hold?', a: 'An apple holds seeds.' },
        ],
        remember: { say: 'An apple holds seeds.', not: 'An apple hold seeds.' },
      },
    ],
  },
  {
    // 周末多一点：练复述（周日录视频）、分类游戏、Word Families、真的种一颗豆子、复习上一单元的词
    date: '2026-12-26',
    title: '12 月 26 日 · 周六',
    cards: [
      RETELL_POSTER('老师的作业：看着这张图把植物讲一遍，下次上课前可以录个视频发给老师。今天先练，明天录。'),
      PLANTS_RETELL,
      { kind: 'sort', title: 'Which Part Do We Eat?', tag: `${AT5} · Game`, words: PARTS_WE_EAT },
      {
        kind: 'talk',
        title: 'Some Are Thick, Some Are Thin',
        tag: `${AT5} · Word Families · p.36`,
        tip: '课本上的说法：Some … are …，Some … are …。说的时候比划一下：粗、细、大、小。',
        talk: [
          { q: 'Roots: thick or thin?', a: 'Some roots are thick. Some roots are thin.' },
          { q: 'Stems: thick or thin?', a: 'Some stems are thick. Some stems are thin.' },
          { q: 'Leaves: big or little?', a: 'Some leaves are big. Some leaves are little.' },
          { q: 'Do all plants have fruits?', a: 'Some plants have fruits. Some plants do not have fruits.' },
          { q: 'Seeds: big or small?', a: 'Some seeds are big. Some seeds are small.' },
        ],
      },
      {
        kind: 'talk',
        title: 'Let’s Plant a Seed!',
        tag: 'At home · Plant a bean',
        tip: '周末加的：真的种一颗豆子！边做边说 First、Next、Then、Finally。种好放窗台，以后每天看看，用英语说说：Can you see the roots? How many leaves are there?',
        talk: [
          { q: 'What do we do first?', a: 'First, dig a hole.' },
          { q: 'What do we do next?', a: 'Next, put a seed in the hole.' },
          { q: 'And then?', a: 'Then, cover it with soil.' },
          { q: 'What do we do finally?', a: 'Finally, water it and watch it grow!' },
          { q: 'What does it need to grow?', a: 'It needs water, light and air.' },
        ],
      },
      {
        kind: 'review',
        title: 'Plant Words',
        tag: `${AT5} · Spelling`,
        tip: '这周学的植物词。下周的拼写会从这几个里出，先点着听、说说意思。',
        words: [
          { word: 'root', zh: '根', sentence: 'A carrot is a root.' },
          { word: 'stem', zh: '茎', sentence: 'Stems hold leaves.' },
          { word: 'leaf', zh: '叶子', sentence: 'The leaf is green.' },
          { word: 'seed', zh: '种子', sentence: 'Plants grow from seeds.' },
          { word: 'tree', zh: '树', sentence: 'Trees have hard stems.' },
          { word: 'grow', zh: '生长，种', sentence: 'We grow beans in our garden.' },
        ],
      },
      {
        kind: 'vocab',
        title: 'Transportation Words',
        tag: `${AT4} · Review the words`,
        tip: '老师说要复习前面单元的词。直接用“自己读”：只看英文读出来，读不出的再点开。',
        words: TRANSPORT,
      },
    ],
  },
  {
    // 周日把一周串起来：录复述视频、整本书自己读、植物问答、爸爸说错了、can 的问答、默写 Unit 5 的词
    date: '2026-12-27',
    title: '12 月 27 日 · 周日',
    cards: [
      RETELL_POSTER('录视频给老师：看着图，一口气从 First 讲到 Finally。卡住了可以看昨天的提示，但先自己试。'),
      plantsBook(0, 5, '整本课外书自己读，这次先不点听，卡住了再点。读得慢没关系，读对最重要。'),
      {
        kind: 'poster',
        title: 'A World of Plants',
        tag: `${AT5} · Lesson recap`,
        image: 'eton/u5-plants-recap.jpg',
        lines: ['Roots and stems can be thick or thin.', 'Leaves and seeds can be big or small.', 'We grow beans in our garden.', 'Cacti live in the desert.', 'An apple holds seeds.'],
        tip: '这周学的都在这张图上。看着图回答下一张的问题。',
      },
      {
        kind: 'talk',
        title: 'All About Plants · 不看书',
        tag: `${AT5} · Review`,
        tip: '合上书，一题一题用整句答。下次上课老师可能会问！',
        talk: [
          { q: 'What kinds of plants do you know?', a: 'Grass, trees, flowers and vegetables are plants.' },
          { q: 'What are the parts of a plant?', a: 'Roots, stems, leaves, flowers and fruits.' },
          { q: 'What do plants need?', a: 'Plants need air, light and water.' },
          { q: 'What do roots do?', a: 'Roots take in water. They keep plants in place.' },
          { q: 'Which part of a carrot do we eat?', a: 'We eat the root.' },
          { q: 'What do plants grow from?', a: 'Plants grow from seeds.' },
        ],
      },
      U5_BE_TEACHER,
      {
        kind: 'talk',
        title: 'What Can You Do?',
        tag: `${U5} · Handout`,
        tip: '老师发的 Unit 5 讲义：问“会不会”用 Can…?；问“会什么”用 What can…?；问“谁会”用 Who can…?；说原因用 because，“会…但不会…”用 but。',
        talk: [
          { q: 'What can you do?', a: 'I can sing and dance.' },
          { q: 'Who can ride a bike?', a: 'I can.' },
          { q: 'Can you ride a bike and fly a kite?', a: 'I can ride a bike, but I can’t fly a kite.' },
          { q: 'Can you lift the big bowl?', a: 'No, I can’t lift it because it’s too heavy.' },
          { q: 'Can you help me make a kite?', a: 'Yes, I can. What can I do?' },
        ],
      },
      { kind: 'review', title: 'My 8 Words', tag: 'Unit 5 · Dictation', tip: '这周 8 个词，请爸爸妈妈报，写在本子上，写完对答案。', words: U5_WORDS },
    ],
  },
  {
    // 老师说下节课要复述动物课文：晚上上课前先读一遍、合上书讲一遍；高频词开始学
    date: '2026-12-29',
    title: '12 月 29 日 · 周二',
    today: '读动物课文，合上书讲一讲 + in、out',
    cards: [
      animalsText('新单元：动物的世界。老师说下节课要讲这篇课文！先点着听一遍，再自己指着读一遍。'),
      animalsRetell('Tell Me About Animals', '合上书讲给爸爸妈妈听。先只看第一个大问题，想五秒，能讲几句就讲几句。讲不下去了，再看后面的小问题。最后才点开提示。'),
      U6_CARD.in,
      U6_CARD.out,
      activityBook([['in', 'I go in.'], ['out', 'I go out.']], ''),
    ],
  },
  {
    // 从这天起按老师的正式作业排。今天：have / has + 动物单元合上书讲 + 练习册补 4 页（in、out 昨天学过）
    date: '2026-12-30',
    title: '12 月 30 日 · 周三',
    today: 'have 和 has，讲讲动物 + 练习册 4 页',
    cards: [
      HAVE_CARD,
      HAS_CARD,
      HAVE_OR_HAS,
      animalsRetell('Tell Me About Animals', '昨天读过课文，今天合上书再讲一次。先只看第一题，能讲几句就讲几句。讲不下去了，再看下面的问题，最后才点开提示。'),
      activityBook([['have', 'I have a ball.'], ['has', 'She has a doll.'], ['in', 'The book is in the box.'], ['out', 'I go out.']], '先写 have、has，歇一会儿再写 in、out。'),
    ],
  },
  {
    // 放假第一天，分三次做：昆虫 → 单词和练习册 → have / don't have 自己造句
    date: '2026-12-31',
    title: '12 月 31 日 · 周四',
    today: '昆虫课文 + 6 个词和练习册 + 自己造句（分三次做）',
    cards: [
      {
        part: '第 1 次 · 昆虫',
        kind: 'poster',
        title: 'Parts of an Insect',
        tag: `${AT7} · Body parts`,
        image: 'eton/u6-insect-body.jpg',
        lines: ['An insect has a head, a thorax and an abdomen.', 'The antennas are on the head.', 'The legs are on the thorax.', 'The wings are on the thorax, too.', 'An insect has six legs.'],
        tip: '先看图，指一指、说一说，再去读课文。腿和翅膀都长在 thorax（胸部）上！',
      },
      { kind: 'read', title: 'A World of Insects', tag: `${AT7} · Reading`, tip: '课本第 7 单元的课文。先自己指着读，读不出的句子再点着听。长的词拆开读：ab-do-men，an-ten-nas。', sections: INSECTS_TEXT },
      {
        kind: 'review',
        title: 'Name the Insects',
        tag: `${AT7} · Read the words`,
        tip: '认得、说得出就行，不用写。先自己读，再点着听。最后不看卡片，说出三种昆虫！',
        words: [
          { word: 'butterfly', zh: '蝴蝶', sentence: 'A butterfly has wings.' },
          { word: 'grasshopper', zh: '蚂蚱', sentence: 'A grasshopper can jump high.' },
          { word: 'beetle', zh: '甲虫', sentence: 'A beetle is an insect.' },
          { word: 'worker bee', zh: '工蜂', sentence: 'A worker bee is a female bee.' },
          { word: 'worker ant', zh: '工蚁', sentence: 'A worker ant doesn’t have wings.' },
        ],
      },
      shortRead('Bees and Ants', `${AT7} · Retell`, ['Their legs are on their thoraxes.', 'Bees have wings there, too.', 'So bees can fly.', 'But most ants do not have wings.'], [
        { q: 'What does “there” mean?', a: 'It means on their thoraxes.' },
        { q: 'Can most ants fly? Why?', a: 'No. Most ants can’t fly because they don’t have wings.' },
        { q: 'What do insects use their antennas for?', a: 'They use their antennas to touch and smell.' },
        { q: 'Is a spider an insect? Why?', a: 'No. A spider is not an insect because it has eight legs.' },
        { q: 'Now close the book. Tell me about insects!', a: 'Insects come in many shapes and sizes. An insect has three body parts and six legs. Bees have wings on their thoraxes.' },
      ], '最后一题老师下节课会请大家讲：合上书，能讲几句就讲几句。'),
      { part: '第 2 次 · 单词和练习册', ...U6_CARD.round },
      U6_CARD.go,
      U6_CARD.up,
      U6_CARD.down,
      U6_CARD.high,
      U6_CARD.low,
      activityBook([['up', 'I go up.'], ['down', 'I go down.'], ['high', 'The kite is high.'], ['low', 'The ball is low.'], ['round', 'The ball is round.'], ['go', 'I go to school.']], '两页两页地写，中间歇一会儿。'),
      {
        part: '第 3 次 · have 和 don’t have',
        kind: 'poster',
        title: 'Have and Has',
        tag: `${U7} · Teacher’s poster`,
        image: 'eton/u7-have-has.jpg',
        lines: ['I have a ball.', 'I don’t have a ball.', 'She has a doll.', 'She doesn’t have a doll.'],
        tip: '老师说这个动词要特别注意：don’t 和 doesn’t 后面都用 have。不说 She doesn’t has。',
      },
      DONT_OR_DOESNT,
      SAY_IT_YOURSELF,
      coverWords('Listen and Write', 'Units 6 & 7 · Cover and write', ['round', 'go', 'up', 'down', 'high', 'low'], '听一个，写一个，写在纸上，再点开自己对。写错的只练那一个。'),
    ],
  },
  {
    // 元旦，分三次做：课外书前半和 there 的新短文 → 最后 6 个词和练习册 → 课外书后半、自己介绍一种动物。这周的新内容到这天全部学完
    date: '2027-01-01',
    title: '1 月 1 日 · 周五',
    today: '读完冰雪动物书 + 6 个词和练习册（分三次做）',
    cards: [
      { part: '第 1 次 · 冰雪动物书（一）', ...iceBook(0, 2, '老师让选一本课外书，我们选这本！先读第 1–4 页。打开书，先跟着老师的视频听一遍，再自己指着读。') },
      shortRead('Seals', ICE_BOOK, ['Some seals spend time on ice and in water.', 'They swim in the water to find fish to eat.', 'Eating fish gives seals more body fat.'], [
        { q: 'Who are “they”?', a: 'They are the seals.' },
        { q: 'Why do seals eat fish?', a: 'Seals eat fish because fish give them body fat.' },
        { q: 'How does body fat help seals?', a: 'Body fat keeps them warm.' },
        { q: 'What do animals need at the North Pole?', a: 'They need to stay warm and safe.' },
      ]),
      shortRead('The Rabbit', 'New story · Read by yourself', ['A rabbit lives in a hole.', 'Its babies live there, too.'], [
        { q: 'Where do its babies live?', a: 'They live in the hole.' },
      ], '这是一个没读过的小故事，看看你能不能自己读懂！'),
      { part: '第 2 次 · 单词和练习册', ...U7_CARD.old },
      U7_CARD.new,
      U7_CARD.big,
      U7_CARD.small,
      U7_CARD.long,
      U7_CARD.short,
      activityBook([['old', 'This is an old teddy bear.'], ['new', 'I have a new doll.'], ['big', 'This ball is big.'], ['small', 'This ball is small.'], ['long', 'This pencil is long.'], ['short', 'This pencil is short.']], '三对反义词，写完一对歇一会儿。写完这 6 页，16 页就全部完成啦！'),
      { part: '第 3 次 · 冰雪动物书（二）', ...iceBook(2, 4, '接着读第 5–8 页，读完整本书啦！fur 是毛，feathers 是羽毛，边读边找：它们帮动物做什么？') },
      shortRead('Fur and Feathers', ICE_BOOK, ['Fur keeps an animal warm.', 'It blocks the wind.', 'Animals with white fur are hard to see in snow!'], [
        { q: 'What does “it” mean?', a: 'It means fur.' },
        { q: 'How does a white fox stay warm and safe?', a: 'Its fur keeps it warm. Its white fur helps it hide in the snow.' },
        { q: 'A polar bear has fur. What does a penguin have?', a: 'A penguin has feathers. It doesn’t have fur.' },
        { q: 'What do waterproof feathers do?', a: 'They keep penguins dry and warm.' },
        { q: 'Tell me about one animal!', a: 'This is a penguin. It lives in a cold place. It has waterproof feathers. It doesn’t have fur. Its feathers keep it warm and dry.' },
      ], '看到 it，往前一句找一找！'),
      coverWords('Listen and Write', 'Units 6 & 7 · Cover and write', ['old', 'new', 'big', 'small', 'long', 'short'], '听一个，写一个，写在纸上，再点开自己对。写错的只练那一个。'),
    ],
  },
  {
    // 去唐山：不带书、不写字，路上说一说、玩一玩
    date: '2027-01-02',
    title: '1 月 2 日 · 周六',
    today: '路上当小老师，讲讲动物和昆虫',
    cards: [
      {
        kind: 'talk',
        title: 'Animal Show 小老师开讲',
        tag: `${AT6} · ${AT7} · Retell`,
        tip: '今天你是老师，在车上讲就行！先只看第一题，选一种动物，自己连着说四五句：它是什么、住哪里、有什么、没有什么、身体帮它做什么。讲完换一种动物，再讲讲昆虫。',
        talk: [
          { q: 'Tell me about one animal!', a: 'This is a penguin. It lives in a cold place. It has waterproof feathers. It doesn’t have fur. Its feathers keep it warm and dry.' },
          { q: 'Now tell me about another animal!', a: 'This is a polar bear. It lives at the North Pole. It has fur. It doesn’t have feathers. Its fur keeps it warm.' },
          { q: 'Tell me about insects!', a: 'Insects come in many shapes and sizes. An insect has a head, a thorax and an abdomen. Insects have six legs. They use their antennas to touch and smell.' },
          { q: 'What do all animals need?', a: 'Animals need food, water and air. They need places to live, too.' },
        ],
      },
      OPPOSITES,
      ICE_QUESTIONS,
    ],
  },
  {
    // 从唐山回来：有空才做，来不及以后点日期回来做。后面两张是选读的第二本书
    date: '2027-01-03',
    title: '1 月 3 日 · 周日',
    today: '回来有空，听写 16 个词（分两组）',
    cards: [
      { kind: 'review', title: 'My Words 1', tag: 'Unit 6 · Dictation', cover: true, tip: '玩累了就先休息，改天再写也行。听一个，写一个，写完点开自己对。写错的词只练那一个。', words: U6_U7_WORDS.slice(0, 8) },
      { kind: 'review', title: 'My Words 2', tag: 'Unit 7 · Dictation', cover: true, tip: '第二组。歇一会儿再写也行。', words: U6_U7_WORDS.slice(8) },
      WORK_READ,
      WORK_QUESTIONS,
    ],
  },
]

/** 海报的图片地址（部署在子路径下） */
export const posterUrl = (card: PosterCard) => import.meta.env.BASE_URL + card.image

/** 今天的课；今天没有课时返回 undefined（任务牌上就不显示“看今天的课”） */
export function lessonFor(today: string): EtonLesson | undefined {
  return ETON_LESSONS.find((l) => l.date === today)
}

/** 某个词在伊顿课上第一次出单词卡是哪天（只看 from 之后的课） */
function wordCardDays(from: number): Map<string, string> {
  const days = new Map<string, string>()
  for (const l of [...ETON_LESSONS].sort((a, b) => a.date.localeCompare(b.date)))
    if (Date.parse(l.date) >= from)
      for (const c of l.cards) if (c.kind === 'word' && !days.has(c.word.toLowerCase())) days.set(c.word.toLowerCase(), l.date)
  return days
}

/**
 * 拼词先用伊顿最近要默写的词（标着 Dictation / Spelling 的复习卡）：
 * 前两周到后一周的课里找，但只给课上已经学过的词（单词卡那天到了；没有单词卡的看复习卡那天）——
 * 今天单词卡上的词排最前，再是新单元、旧单元；一个字母的词（I）不用练。
 */
export function etonSpellWords(today: string): { word: string; sentence: string }[] {
  const day = Date.parse(today)
  const near = ETON_LESSONS.filter((l) => {
    const d = (Date.parse(l.date) - day) / 86400000
    return d >= -13 && d <= 6
  }).sort((a, b) => b.date.localeCompare(a.date))
  const cardDay = wordCardDays(day - 13 * 86400000)
  const units = new Map<string, { list: { word: string; sentence: string }[]; date: string }>()
  for (const l of near)
    for (const c of l.cards)
      if (c.kind === 'review' && /dictation|spelling/i.test(c.tag) && !units.has(c.tag)) units.set(c.tag, { list: c.words, date: l.date })
  const seen = new Set<string>()
  const words = [...units.values()].flatMap(({ list, date }) =>
    list.filter((w) => (cardDay.get(w.word.toLowerCase()) ?? date) <= today).map((w) => ({ ...w, taught: cardDay.get(w.word.toLowerCase()) ?? date })),
  )
  const picked = words.filter((w) => /^[a-z]{2,}$/i.test(w.word) && !seen.has(w.word.toLowerCase()) && seen.add(w.word.toLowerCase()))
  return [...picked.filter((w) => w.taught === today), ...picked.filter((w) => w.taught !== today)].map(({ word, sentence }) => ({ word, sentence }))
}

/** 今天伊顿单词卡上、又要默写的词：这几个就是今天拼写的新词 */
export function etonTodayWords(today: string): string[] {
  const cardDay = wordCardDays(Date.parse(today))
  return etonSpellWords(today).map((w) => w.word).filter((w) => cardDay.get(w.toLowerCase()) === today)
}
