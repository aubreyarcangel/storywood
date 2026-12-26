/** Reading sheets that mix several patterns, so a child has to look at each word to know which spelling it has. They are written in `content/mixed-sheets.json`. */
import { patterns, sentences } from '../content'
import { mixedSheetFile } from '../content/lines'
import { GRADES, type Grade, type Pattern } from '../content/types'
import { COLUMNS, inRows, trickyIn, type ReadingSheet } from './sheet'

export interface MixedSheet {
  id: string
  patterns: readonly Pattern[]
  /** The latest grade of its patterns, because it is for a child who has played them all. */
  grade: Grade
  sheet: ReadingSheet
}

/** The most letters of a heading that fit beside the line for a name. */
const LONGEST_HEADING = 17

/** A long heading in two lines, as even as they can be, never splitting one pattern's label. */
function inTwo(labels: readonly string[]): string[] {
  const whole = labels.join(' ')
  if (whole.length <= LONGEST_HEADING) return [whole]
  const ways = labels.slice(1).map((_, i) => [labels.slice(0, i + 1).join(' '), labels.slice(i + 1).join(' ')])
  const longest = (lines: readonly string[]) => Math.max(...lines.map((line) => line.length))
  return ways.reduce((best, way) => (longest(way) < longest(best) ? way : best))
}

/** Those whose patterns are all here. On the live site, none until the owner has approved them. */
export const mixedSheets: readonly MixedSheet[] = mixedSheetFile.sheets.flatMap(({ id, patterns: ids, words, sentences: chosen, ...more }) => {
  const its = patterns.filter((pattern) => ids.includes(pattern.id))
  const shown = chosen.flatMap((one) => sentences.find((sentence) => sentence.id === one) ?? [])
  if (its.length < ids.length || shown.length < chosen.length) return []
  const headings: Partial<Record<string, string>> = more.headings ?? {}
  const labels = its.map((pattern) => headings[pattern.id] ?? pattern.label)
  const label = labels.join(' ')
  const rows = inRows(words.split(' '), COLUMNS)
  const grade = GRADES.filter((one) => its.some((pattern) => pattern.grade === one)).at(-1)!
  return [{ id, patterns: its, grade, sheet: { label, labelLines: inTwo(labels), columns: COLUMNS, rows, tricky: trickyIn(shown), sentences: shown.map(({ text }) => text) } }]
})
