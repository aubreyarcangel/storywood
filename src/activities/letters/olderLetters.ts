import { type LetterChoice, type LetterLesson, letterLessons } from '../../content/letters'
import { missesInARow, own, type ReadingRecord } from '../../record'

/** How many letters from before the last lesson each one asks for again. */
export const OLDER_LETTERS = 2

/**
 * Letters to find again, after those of the lesson before, which the lesson's own rows ask for. One the child missed last time comes first, then
 * the one left alone the longest. Each brings the row it was taught with, so that nothing shows that the owner has not read.
 */
export function olderLetters({ id, lookBack }: Pick<LetterLesson, 'id' | 'lookBack'>, record: ReadingRecord, lessons: readonly LetterLesson[] = letterLessons): LetterChoice[] {
  const at = lessons.findIndex((one) => one.id === id)
  const asked = (letter: string) => own(record.letters?.asked ?? {}, letter)
  const wentWell = (letter: string) => Number(missesInARow(asked(letter)) === 0)
  return lessons
    .slice(0, Math.max(0, at - 1))
    .flatMap(({ letters, find }) => letters.flatMap(({ letter }) => find.filter((row) => row.letter === letter).at(-1) ?? []))
    .filter(({ letter }) => !lookBack.some((row) => row.letter === letter))
    .sort((a, b) => wentWell(a.letter) - wentWell(b.letter) || (asked(a.letter)?.on ?? '').localeCompare(asked(b.letter)?.on ?? ''))
    .slice(0, OLDER_LETTERS)
}
