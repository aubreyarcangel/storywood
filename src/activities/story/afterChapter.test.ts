import { expect, it } from 'vitest'
import type { ChapterStory } from '../../content/chapter-books'
import { afterChapter } from './afterChapter'

const chapters = [1, 2, 3].map((number) => ({ id: `long-${number}`, chapter: { number } }) as ChapterStory)
const after = (number: number, ...read: number[]) => {
  const { bookIsRead, next } = afterChapter(chapters, chapters[number - 1]!, read.map((n) => `long-${n}`), () => {})
  return { bookIsRead, next }
}

it('goes on in order, then to a chapter that was skipped, and ends the book when all are read', () => {
  expect(after(1, 1)).toEqual({ bookIsRead: false, next: 2 })
  expect(after(3, 1, 3)).toEqual({ bookIsRead: false, next: 2 })
  // The next one was read before this one.
  expect(after(1, 1, 2)).toEqual({ bookIsRead: false, next: 3 })
  expect(after(3, 1, 2, 3)).toEqual({ bookIsRead: true, next: undefined })
})

it('goes on through a book that is read again', () => {
  expect(after(1, 1, 2, 3)).toEqual({ bookIsRead: false, next: 2 })
})
