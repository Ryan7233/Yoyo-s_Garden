import { fillIn, SOLID_NAMES, type PaperItem, type SolidKind } from '../../data/mathPapers'

export const NO = ['①', '②', '③']
export const spaced = (s: string) => s.replace(/([+−=○<>])/g, ' $1 ')
const fill = (template: string, values: string[]) => spaced(fillIn(template, values.map((v) => v || '（空）'))).replace('\n', '，')

/** 是哪道题：没有题目的口算就是算式 */
export function describe(i: PaperItem): string {
  if (i.type === 'choice' && i.formula) return spaced(i.formula)
  if (!i.text) return i.type === 'fill' ? spaced(i.template).replace('#', '（ ）') : ''
  return i.text.replace(/\{(\w+)\}/g, (_, k: SolidKind) => SOLID_NAMES[k])
}
/** 她填的 / 正确答案，写成一行字 */
export function valuesText(i: PaperItem, values: string[]): string {
  if (i.type === 'fill') return fill(i.template, values)
  const o = i.options[Number(values[0])]
  if (i.formula) return spaced(i.formula.replace('○', o?.label ?? '？'))
  return `${NO[Number(values[0])] ?? '？'}${o?.label ? ` ${o.label}` : ''}`
}
export const rightValues = (i: PaperItem) => (i.type === 'fill' ? i.accept[0] : [String(i.answer)])
export const answerText = (i: PaperItem) => (i.type === 'choice' && i.formula ? '' : '答案是 ') + valuesText(i, rightValues(i))
