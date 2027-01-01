import { expect, test } from 'vitest'
import { allChapterBooks } from './chapter-books'

// The line is recorded, so a change to the words of the book must change it too.
test('the line read beside a picture of a longer book is in its chapter, word for word', () => {
  const lines = allChapterBooks.flatMap(({ chapters }) => chapters.flatMap(({ paragraphs, pictures }) => pictures.map(({ line }) => ({ line, paragraphs }))))
  expect(lines.length).toBeGreaterThan(0)
  expect(lines.filter(({ line, paragraphs }) => !paragraphs.some((text) => text.includes(line))).map(({ line }) => line)).toEqual([])
})
