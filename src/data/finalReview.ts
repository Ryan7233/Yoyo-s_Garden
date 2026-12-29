/**
 * 期末复习用：老师发的一年级上册《看拼音写词语》1–8 单元（家长 12/21 发来，按练习纸的顺序原样录入）。
 * 这些是“会写”的词：看拼音写汉字。拼音照练习纸写（“一半”纸上是 yī bàn）。
 * 1–4 单元挂在 12/26 的“写字”上，7、8 单元挂在 12/28（12/29 补一天），5、6 单元挂在 12/29（见 taskNotes.ts）。
 */
export interface WriteWord {
  word: string
  pinyin: string
}

export interface WriteLesson {
  /** 练习纸上的小标题：识字二：金木水火土、第九课：乌鸦喝水、语文园地八 */
  title: string
  words: WriteWord[]
}

export interface WriteUnit {
  unit: string
  lessons: WriteLesson[]
}

const w = (line: string): WriteWord[] =>
  line.split('，').map((x) => {
    const [word, pinyin] = x.split('|')
    return { word, pinyin }
  })

export const FINAL_WRITE_WORDS: WriteUnit[] = [
  {
    unit: '1–4 单元',
    lessons: [
      { title: '识字二：金木水火土', words: w('一天|yī tiān，二月|èr yuè，三人|sān rén，上去|shàng qù') },
      { title: '识字三：口耳目手足', words: w('口水|kǒu shuǐ，耳朵|ěr duo，目光|mù guāng，手工|shǒu gōng') },
      { title: '识字四：日月山川', words: w('生日|shēng rì，火车|huǒ chē，农田|nóng tián，禾苗|hé miáo') },
      { title: '语文园地一', words: w('六一|liù yī，七个|qī gè，八天|bā tiān，十分|shí fēn') },
      { title: '语文园地二', words: w('九个|jiǔ gè，王子|wáng zǐ') },
      { title: '语文园地三', words: w('中午|zhōng wǔ，下午|xià wǔ') },
      { title: '语文园地四', words: w('去年|qù nián，年级|nián jí') },
    ],
  },
  {
    unit: '5 单元',
    lessons: [
      { title: '第一课：秋天', words: w('好了|hǎo le，子女|zǐ nǚ，大人|dà ren，人口|rén kǒu') },
      { title: '第二课：江南', words: w('可以|kě yǐ，叶子|yè zi，东方|dōng fāng，西方|xī fāng') },
      { title: '第三课：雪地里的小画家', words: w('竹子|zhú zi，马车|mǎ chē，门牙|mén yá，用户|yòng hù，几个|jǐ gè') },
      { title: '第四课：四季', words: w('四月|sì yuè，大小|dà xiǎo，小鸟|xiǎo niǎo，是的|shì de，天下|tiān xià') },
      { title: '语文园地五', words: w('女儿|nǚ ér，开车|kāi chē，关心|guān xīn，先后|xiān hòu') },
    ],
  },
  {
    unit: '6 单元',
    lessons: [
      { title: '识字五：对韵歌', words: w('白云|bái yún，雨水|yǔ shuǐ，虫子|chóng zi，山水|shān shuǐ，开水|kāi shuǐ') },
      { title: '识字六：日月明', words: w('力气|lì qi，男子|nán zǐ，土地|tǔ dì，木头|mù tou，内心|nèi xīn') },
      { title: '识字七：小书包', words: w('直尺|zhí chǐ，本来|běn lái，刀片|dāo piàn，不好|bù hǎo，少数|shǎo shù') },
      { title: '识字八：升国旗', words: w('中午|zhōng wǔ，五个|wǔ gè，风雪|fēng xuě，站立|zhàn lì，正反|zhèng fǎn') },
      { title: '语文园地六', words: w('工人|gōng rén，厂长|chǎng zhǎng，门口|mén kǒu，卫生|wèi shēng') },
    ],
  },
  {
    unit: '7 单元',
    lessons: [
      { title: '第五课：小小的船', words: w('日月|rì yuè，月儿|yuè ér，口头|kǒu tou，水里|shuǐ lǐ，看见|kàn jiàn') },
      { title: '第六课：影子', words: w('现在|xiàn zài，我们|wǒ men，左右|zuǒ yòu') },
      { title: '第七课：两件宝', words: w('和好|hé hǎo，也是|yě shì，又来|yòu lái，人才|rén cái') },
      { title: '语文园地七', words: w('爸爸|bà ba，妈妈|mā ma') },
    ],
  },
  {
    unit: '8 单元',
    lessons: [
      { title: '第八课：比尾巴', words: w('对比|duì bǐ，大巴|dà bā，长长|cháng cháng，公开|gōng kāi') },
      { title: '第九课：乌鸦喝水', words: w('一只|yì zhī，几个|jǐ gè，多少|duō shǎo，石头|shí tou，出来|chū lái，办公|bàn gōng') },
      { title: '第十课：雨点儿', words: w('来回|lái huí，一半|yī bàn，你好|nǐ hǎo，有人|yǒu rén') },
      { title: '语文园地八', words: w('大牛|dà niú，小羊|xiǎo yáng，水果|shuǐ guǒ，白天|bái tiān') },
    ],
  },
]
