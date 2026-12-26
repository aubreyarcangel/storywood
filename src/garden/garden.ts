import { type Day, hasFinishedLetters, hasPlayedLetters, letterLessonToRepeat, type LetterLessonEntry, nextLetterLesson, type PatternView, type ReadingRecord } from '../record'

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

/**
 * What the pointer points at in the garden: the nest of a lesson whose letters keep being missed, or of the next one, or the arch to the wood when all are done. One lesson is enough
 * for a day, so after that it is gone until tomorrow. The nests open all the same.
 */
export function gardenPointer(record: ReadingRecord, lessons: readonly LetterLessonEntry[], today: Day): { by: 'arch' } | { by: 'nest'; id: string } | undefined {
  const next = letterLessonToRepeat(record, lessons, today) ?? nextLetterLesson(record, lessons)
  if (!next) return { by: 'arch' }
  return hasPlayedLetters(record, today) ? undefined : { by: 'nest', id: next.id }
}
