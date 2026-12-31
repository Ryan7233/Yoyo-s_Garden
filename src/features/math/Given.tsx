import type { PaperItem } from '../../data/mathPapers'
import { PaperArt } from './PaperArt'
import { valuesText } from './paperText'

/** 一个答案：文字，选项是图的时候带上图 */
export function Given({ item, values }: { item: PaperItem; values: string[] }) {
  const pic = item.type === 'choice' ? item.options[Number(values[0])]?.pic : undefined
  return <em>{valuesText(item, values)}{pic && <PaperArt pic={pic} />}</em>
}
