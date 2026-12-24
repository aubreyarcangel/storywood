/**
 * Where everything goes on a printed sheet. The screen and the PDF both draw this one list, so the words and places are always the same.
 *
 * The size is in CSS pixels, 96 to an inch: 7.5 by 9.3 inches. That is a little squatter than the space left on US Letter, so a
 * page as wide as the paper always fits on one, whatever margins the printer or the browser adds.
 */
import { sheetLines } from '../content/lines'
import { COLUMNS, type ReadingSheet } from './sheet'

export const WIDE = 720
export const TALL = 893

export type Mark =
  | { text: string; x: number; y: number; size: number; bold?: true; middle?: true }
  /** An outline, drawn from its own corner. Nothing is filled in, to save ink. */
  | { path: string; x: number; y: number }

const LEAF = 'M20 44 C2 32 2 14 20 2 C38 14 38 32 20 44 Z M20 52 V16 M20 34 L11 26 M20 28 L28 20'
/** As many as Spell Book's sheets have tries. */
const LEAVES = 4
const WORD_ROW = 68
const SENTENCE_ROW = 69

/** Keeps the letters of *whiff* apart, because the font would join them into one shape. */
const apart = (text: string) => text.replace(/f(?=[fil])/g, 'f\u200c')

export function layOut({ label, example, rows, tricky, sentences }: ReadingSheet): Mark[] {
  const marks: Mark[] = [
    { text: apart(label), x: 0, y: 48, size: 46, bold: true },
    { text: example, x: 190, y: 48, size: 30 },
    { text: sheetLines.name, x: 370, y: 48, size: 18 },
    { path: `M0 0 H${WIDE - 430}`, x: 430, y: 52 },
    { path: `M0 0 H${WIDE}`, x: 0, y: 74 },
  ]
  let y = 74
  for (const row of rows) {
    y += WORD_ROW
    row.forEach((word, i) => marks.push({ text: apart(word), x: (WIDE / COLUMNS) * (i + 0.5), y: y - 14, size: 40, middle: true }))
  }
  y += 14
  marks.push({ path: `M0 0 H${WIDE}`, x: 0, y })
  y += 40
  if (tricky.length > 0) {
    marks.push({ text: sheetLines.tricky, x: 0, y, size: 18 })
    tricky.forEach((word, i) => marks.push({ text: word, x: 180 + i * 92, y, size: 30, middle: true }))
  }
  for (const sentence of sentences) {
    y += SENTENCE_ROW
    marks.push({ text: apart(sentence), x: 0, y, size: 33 })
  }
  for (let i = 0; i < LEAVES; i++) marks.push({ path: LEAF, x: i * 58, y: 776 })
  marks.push({ text: sheetLines.leaves, x: 250, y: 810, size: 20 })
  sheetLines.howTo.forEach((line, i) => marks.push({ text: line, x: 0, y: 862 + i * 22, size: 14 }))
  return marks
}
