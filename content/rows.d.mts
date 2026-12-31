interface Text { word: string }
interface PatternRows {
  id: string
  words: string[]
  lesson: { words: (string | Text)[] }
  teaching?: { makes?: Text[]; breakers?: { words: Record<string, unknown> } | null } | null
  otherSound?: { words: (string | Text)[] } | null
  chains: { start: string; steps: Text[] }[]
  twoMoves?: { words: Record<string, unknown> } | null
  pairs: { word: string; other: string }[]
  spelling: Text[]
  squeezing?: { lesson: string[] } | null
  closeWords?: { sets: { word: string; others: string[] }[] } | null
}
export interface Row { id: string; row: string }
export interface Content {
  letterLessons: { id: string; firsts: Text[]; makes: Text[]; read: { word: string; pictures: string[] }[] }[]
  patterns: PatternRows[]
  readToSomeone: Record<string, string[]>
  practice: { word: string; others: string[] }[]
  readAlone: Record<string, { alone: string[] }>
  sheets: Record<string, string>
}
export function rowsOf(pattern: PatternRows): { where: string; words: string[]; inOrder: boolean }[]
export function allRows(content: Content): Row[]
export function rowsNow(): Row[]
export function isRowRead(read: Record<string, string[]>, row: Row): boolean
export function unreadRows(rows: Row[], read: Record<string, string[]>): Row[]
export function markRowsRead(rows: Row[], read: Record<string, string[]>, marked: Row[]): Record<string, string[]>
