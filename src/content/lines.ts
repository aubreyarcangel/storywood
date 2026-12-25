import written from '../../content/lines.json'
import lessonFile from '../../content/lesson-lines.json'
import splittingFile from '../../content/splitting-lines.json'
import gradeFile from '../../content/grade-lines.json'
import sentenceFile from '../../content/sentence-lines.json'
import cheerFile from '../../content/cheers.json'
import wordBookFile from '../../content/word-book-lines.json'
import mixFile from '../../content/mix-lines.json'
import sheetFile from '../../content/reading-sheets.json'
import mixedFile from '../../content/mixed-sheets.json'
import newClearings from '../../content/new-clearing-names.json'
import type { ClearingId, Grade, Word } from './types'

export type LineName = keyof typeof written.pattern

/** One line for the voice, with its word filled in. The lines themselves are in `content/lines.json`. */
export function line(name: LineName, word?: Word): string {
  const text = written.pattern[name]
  if (text.includes('{word}') !== (word !== undefined)) throw new Error(`The line "${name}" and its word do not match`)
  return text.replace('{word}', word?.text ?? '')
}

/** What a lesson says as a child makes a word, and after a wrong letter. Only a pattern's `teaching` uses them. */
export const lessonLines = { putBack: lessonFile.putBack, putThemBack: lessonFile.putThemBack, thatSays: lessonFile.thatSays, comesLater: lessonFile.comesLater, stays: lessonFile.stays }
export const lessonLinesApproved = lessonFile.approval === 'approved'

/** What the voice says when a long word comes apart. Only a pattern's `splitting` uses them. */
export const splittingLines = { first: splittingFile.first, ask: splittingFile.ask }
export const splittingLinesApproved = splittingFile.approval === 'approved'

/** The words on buttons. */
export const buttons = written.buttons

/** Shown after a right answer, and never said. The live site has none until the owner has approved them. */
export const cheers: readonly string[] = __SHOW_DRAFTS__ || cheerFile.approval === 'approved' ? cheerFile.cheers : []

/** The book of words a child has made. The live site has none until the owner has approved its words. */
export const showsWordBook = __SHOW_DRAFTS__ || wordBookFile.approval === 'approved'
export const wordBookLines = wordBookFile
export const wordCountLine = (made: number, all: number): string => wordBookFile.count.replace('{made}', String(made)).replace('{all}', String(all))
export const wordsMadeLine = (made: number): string => (made === 1 ? wordBookFile.one : wordBookFile.many.replace('{made}', String(made)))

/** What a mix says and shows. The live site has no mix until the owner has approved them. */
export const mixLines: { name: string; tiles: string; begin: string } | undefined =
  __SHOW_DRAFTS__ || mixFile.approval === 'approved' ? { name: mixFile.name, tiles: mixFile.tiles, begin: mixFile.begin } : undefined

/** What the starting check and the later checks say. A child hears each, and reads it too, except `startingBegin`, which is only said. */
export const checkLines = written.checks

/** What the app says and shows about who is playing, and names for the places in the wood. */
export const childrenLines = written.children
export const placeNames: Record<ClearingId | 'wood' | 'sentences' | 'treehouse', string> = { ...written.places, ...newClearings.names }
/** The buttons that choose which grades the wood shows. */
export const gradeLines: Record<Grade, { button: string; name: string }> & { choose: string } = gradeFile
export const emptySpace = written.progress.empty

/** How far along the child is, for a screen reader. */
export const progressLine = (name: 'steps' | 'questions', done: number, all: number): string =>
  written.progress[name].replace('{done}', String(done)).replace('{all}', String(all))

/** Everything the sentence activity says or shows besides the sentences. */
export const sentenceLines = { ...sentenceFile.says, ...sentenceFile.both, ...sentenceFile.buttons }

/** The words on a printed reading sheet, and on the screens that open it. The live site has no sheets until the owner has approved them. */
export const sheetLines = { ...sheetFile.sheet, ...sheetFile.screens }
/** Words that are fine alone but read badly side by side. */
export const notBeside: readonly (readonly string[])[] = sheetFile.notBeside
/** The words of some printed sheets by pattern, in an order that keeps rhymes apart. */
export const sheetOrder: Readonly<Record<string, string>> = sheetFile.order
/** Sentences, by id, that are fine alone but read badly one after the other. */
export const notTogether: readonly (readonly string[])[] = sheetFile.notTogether
export const showSheets = __SHOW_DRAFTS__ || sheetFile.approval === 'approved'
/** The sheets that mix several patterns. On the live site there are none until the owner has approved them. */
export const mixedSheetFile = { about: mixedFile.about, notBeside: mixedFile.notBeside, sheets: __SHOW_DRAFTS__ || mixedFile.approval === 'approved' ? mixedFile.sheets : [] }
