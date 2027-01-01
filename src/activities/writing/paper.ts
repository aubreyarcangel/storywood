/** A page of the child's book on paper: its picture and sentence, lines to copy it on, and lines for what happens next. */
import { writingLines } from '../../content/writing'
import { WIDE, type Mark } from '../../sheets/layout'

/** The picture's square on the sheet. */
export const PICTURE = { x: (WIDE - 300) / 2, y: 0, side: 300 }

const ROW = 62
/** A line to stand on, one above for tall letters, and dashes halfway for small ones. */
const handwriting = (y: number): Mark[] => [
  { path: `M0 0 H${WIDE}`, x: 0, y },
  { path: Array.from({ length: WIDE / 16 }, (_, i) => `M${i * 16} 0 h8`).join(' '), x: 0, y: y + ROW / 2 },
  { path: `M0 0 H${WIDE}`, x: 0, y: y + ROW },
]

export const onPaper = (sentence: string): Mark[] => [
  { text: sentence, x: WIDE / 2, y: 358, size: 42, middle: true },
  { text: writingLines.copy, x: 0, y: 418, size: 20, bold: true },
  // Two, because a child's letters can be wide.
  ...[430, 524].flatMap(handwriting),
  { text: writingLines.next, x: 0, y: 638, size: 20, bold: true },
  ...[654, 748].flatMap(handwriting),
]
