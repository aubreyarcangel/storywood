/**
 * Where everything goes on a printed sheet. The screen and the PDF both draw this one list, so the words and places are always the same.
 *
 * The size is in CSS pixels, 96 to an inch: 7.5 by 9.3 inches. That is a little squatter than the space left on US Letter, so a
 * page as wide as the paper always fits on one, whatever margins the printer or the browser adds.
 */
import { sheetLines } from '../content/lines'
import type { ReadingSheet } from './sheet'

export const WIDE = 720
export const TALL = 893

export type Mark =
  | { text: string; x: number; y: number; size: number; bold?: true; middle?: true }
  /** An outline, drawn from its own corner. Nothing is filled in, to save ink. */
  | { path: string; x: number; y: number }

const LEAF = 'M20 44 C2 32 2 14 20 2 C38 14 38 32 20 44 Z M20 52 V16 M20 34 L11 26 M20 28 L28 20'
/** As many as Spell Book's sheets have tries. */
const LEAVES = 4
/** A label with more letters, such as *old ild ind*, is set smaller, so that it stays clear of the example. */
const LONG_LABEL = 7
const WORD_ROW = 68
const SENTENCE_ROW = 69
/** On a sheet with a sentence in two lines, which needs the room. */
const TIGHT_SENTENCE_ROW = 60
const SECOND_LINE = 40

/** Keeps the letters of *whiff* apart, because the font would join them into one shape. */
const apart = (text: string) => text.replace(/f(?=[fil])/g, 'f\u200c')

/**
 * A sentence too long for one line, in two. It breaks before its last *on*, *to* and so on, because a child reads those words together
 * with what follows. Letters are counted as narrow, usual or wide, since nothing here can measure the font. `sheets.spec.ts` can, and does.
 */
export function inLines(sentence: string): string[] {
  const width = [...sentence].reduce((sum, letter) => sum + (/[iljtf. ']/.test(letter) ? 0.5 : letter === 'r' ? 0.8 : /[mw]/i.test(letter) ? 1.5 : 1), 0)
  const place = Math.max(...['on', 'in', 'at', 'to', 'with', 'for', 'from', 'by', 'of'].map((word) => sentence.lastIndexOf(` ${word} `)))
  return width > 38 && place > 0 ? [sentence.slice(0, place), sentence.slice(place + 1)] : [sentence]
}

export function layOut({ label, labelLines = [label], example, columns, rows, tricky, sentences }: ReadingSheet): Mark[] {
  const marks: Mark[] = [
    // A little in from the edge, because the tail of a *y* reaches back past where the letter starts.
    ...labelLines.map((line, i): Mark => {
      if (labelLines.length > 1) return { text: apart(line), x: 4, y: 28 + i * 32, size: 28, bold: true }
      return { text: apart(line), x: 4, y: 48, size: line.length > LONG_LABEL ? 36 : 46, bold: true }
    }),
    // *moon* is both the name of its pattern and the example.
    ...(example === undefined || example === label ? [] : [{ text: example, x: label.length > LONG_LABEL ? 205 : 190, y: 48, size: 30 }]),
    { text: sheetLines.name, x: 370, y: 48, size: 18 },
    { path: `M0 0 H${WIDE - 430}`, x: 430, y: 52 },
    { path: `M0 0 H${WIDE}`, x: 0, y: 74 },
  ]
  let y = 74
  for (const row of rows) {
    y += WORD_ROW
    row.forEach((word, i) => marks.push({ text: apart(word), x: (WIDE / columns) * (i + 0.5), y: y - 14, size: 40, middle: true }))
  }
  y += 14
  marks.push({ path: `M0 0 H${WIDE}`, x: 0, y })
  y += 40
  if (tricky.length > 0) {
    marks.push({ text: sheetLines.tricky, x: 0, y, size: 18 })
    // Six fit at the usual distance. *Ou* has more, so they stand closer.
    const step = Math.min(92, (WIDE - 220) / Math.max(1, tricky.length - 1))
    tricky.forEach((word, i) => marks.push({ text: word, x: 180 + i * step, y, size: 30, middle: true }))
  }
  const inTheirLines = sentences.map(inLines)
  const row = inTheirLines.some((lines) => lines.length > 1) ? TIGHT_SENTENCE_ROW : SENTENCE_ROW
  for (const lines of inTheirLines) {
    y += row
    lines.forEach((line, i) => {
      if (i > 0) y += SECOND_LINE
      marks.push({ text: apart(line), x: 0, y, size: 33 })
    })
  }
  for (let i = 0; i < LEAVES; i++) marks.push({ path: LEAF, x: i * 58, y: 776 })
  marks.push({ text: sheetLines.leaves, x: 250, y: 810, size: 20 })
  sheetLines.howTo.forEach((line, i) => marks.push({ text: line, x: 0, y: 862 + i * 22, size: 14 }))
  return marks
}
