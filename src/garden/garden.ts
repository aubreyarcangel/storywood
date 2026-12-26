import { type Day, hasFinishedLetters, hasPlayedLetters, letterLessonToRepeat, needsLetters, own, type LetterLessonEntry, nextLetterLesson, type PatternView, type ReadingRecord } from '../record'

/**
 * How far a nest's creature has come. It hatches when its lesson is done, and grows as the child does later lessons, because each one asks
 * for the letters of the one before again. When every egg has hatched, all of them are grown.
 */
export function creatureIn(nest: LetterLessonEntry, nests: readonly LetterLessonEntry[], record: ReadingRecord): PatternView['creature'] {
  if (!hasFinishedLetters(record, nest)) return 'egg'
  const later = nests.slice(nests.indexOf(nest) + 1).filter((one) => hasFinishedLetters(record, one)).length
  if (later > 1 || nests.every((one) => hasFinishedLetters(record, one))) return 'grown'
  return later === 1 ? 'growing' : 'baby'
}

/** The lesson played longest ago, for a child who has done them all and came back because the first patterns are still too hard. */
const longestLeft = ({ letters }: ReadingRecord, lessons: readonly LetterLessonEntry[]): LetterLessonEntry | undefined => {
  const played = ({ id }: LetterLessonEntry) => own(letters?.playedOn ?? {}, id) ?? own(letters?.finished ?? {}, id) ?? ''
  return [...lessons].sort((a, b) => played(a).localeCompare(played(b)))[0]
}

/**
 * What the pointer points at in the garden: the nest of a lesson whose letters keep being missed, or of the next one, or the arch to the wood when all are done. One lesson is enough
 * for a day, so after that it is gone until tomorrow. The nests open all the same.
 */
export function gardenPointer(record: ReadingRecord, lessons: readonly LetterLessonEntry[], today: Day): { by: 'arch' } | { by: 'nest'; id: string } | undefined {
  const next = letterLessonToRepeat(record, lessons, today) ?? nextLetterLesson(record, lessons)
  const back = next ?? (needsLetters(record) ? longestLeft(record, lessons) : undefined)
  if (!back) return { by: 'arch' }
  return hasPlayedLetters(record, today) ? undefined : { by: 'nest', id: back.id }
}
