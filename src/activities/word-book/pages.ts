import { patterns, wordsIn } from '../../content'
import type { Pattern } from '../../content/types'
import { hasMade, hasMet, type ReadingRecord } from '../../record'

const madeIn = (record: ReadingRecord, { id }: Pattern) => wordsIn(id).filter(({ text }) => hasMade(record, text))

/** The patterns that have a page: the ones the child has met and has made a word of. A word can be in one they have not met. */
export const pagesOf = (record: ReadingRecord): Pattern[] => patterns.filter((pattern) => hasMet(record, pattern.id) && madeIn(record, pattern).length > 0)

/** How many different words are in the book. Two pages can have the same word. */
export const wordsInBook = (record: ReadingRecord): number =>
  new Set(pagesOf(record).flatMap((pattern) => madeIn(record, pattern).map(({ text }) => text))).size
