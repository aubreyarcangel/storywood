import { readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { allChapterBooks, answersInWords } from './chapter-books'
import { patternFiles as patterns } from './pattern-files'
import { allTrickyWords, patternsIn } from './spellings'
import { tokens } from './story'

const wordsOf = (text: string): string[] => tokens(text).flatMap(({ word }) => word ?? [])

// The line is recorded, so a change to the words of the book must change it too.
test('the line read beside a picture of a book in chapters is in its chapter, word for word', () => {
  const lines = allChapterBooks.flatMap(({ chapters }) => chapters.flatMap(({ paragraphs, pictures }) => pictures.map(({ line }) => ({ line, paragraphs }))))
  expect(lines.length).toBeGreaterThan(0)
  expect(lines.filter(({ line, paragraphs }) => !paragraphs.some((text) => text.includes(line))).map(({ line }) => line)).toEqual([])
})

// One that is not on the list never appears in the treehouse, and no report says so.
test('every file of a book is on the list', () => {
  expect(allChapterBooks.map(({ id }) => `${id}.json`).sort()).toEqual(readdirSync('content/chapter-books').filter((file) => file !== 'lines.json').sort())
})

describe.each(allChapterBooks.map((book) => [book.title, book] as const))('%s', (_title, book) => {
  const order = (id: string) => patterns.find((one) => one.id === id)!.order
  const inOrder = (ids: Iterable<string>) => [...new Set(ids)].sort((a, b) => order(a) - order(b))

  test('names every pattern its words use, by chapter and for the whole book, and no other', () => {
    for (const { title, paragraphs, trickyWords, patterns: named } of book.chapters) {
      const plain = paragraphs.flatMap(wordsOf).filter((word) => !trickyWords.includes(word))
      expect(named, title).toEqual(inOrder(plain.flatMap((word) => patternsIn(word))))
    }
    expect(book.patterns).toEqual(inOrder(book.chapters.flatMap((chapter) => chapter.patterns)))
  })

  test('teaches every tricky word it uses, and none that is easy by then', () => {
    for (const { title, paragraphs, trickyWords, patterns: named } of book.chapters) {
      const last = Math.max(...named.map(order))
      const words = [...new Set(paragraphs.flatMap(wordsOf))]
      const easy = (word: string) => patternsIn(word).length > 0 && patternsIn(word).every((id) => order(id) <= last)
      const tricky = words.filter((word) => allTrickyWords.some((one) => one.word.text === word) && !easy(word))
      expect([...trickyWords].sort(), title).toEqual(tricky.sort())
    }
  })

  test('each chapter asks two questions with pictures or numbers and then one in words, all with four answers', () => {
    for (const { title, questions } of book.chapters) {
      expect(questions.map((question) => answersInWords([question]).length), title).toEqual([0, 0, 4])
      for (const { ask, answer, wrong } of questions) expect(new Set([answer, ...wrong]).size, ask).toBe(4)
    }
  })

  // An answer that is much longer than the others gives itself away.
  test('the right answer in words is about as long as the others', () => {
    for (const [right, ...wrong] of book.chapters.map(({ questions }) => answersInWords(questions))) {
      const lengths = wrong.map((line) => wordsOf(line).length)
      expect(wordsOf(right!).length, right).toBeLessThanOrEqual(Math.max(...lengths) + 2)
      expect(wordsOf(right!).length, right).toBeGreaterThanOrEqual(Math.min(...lengths) - 2)
    }
  })

  // In an answer, a word that the child has not read in the chapter and cannot sound out would be a question of its own.
  test('the answers in words can be read by then', () => {
    for (const [i, { paragraphs, questions, patterns: named }] of book.chapters.entries()) {
      const last = Math.max(...named.map(order))
      const read = new Set([...paragraphs.flatMap(wordsOf), ...book.chapters.slice(0, i + 1).flatMap(({ trickyWords }) => trickyWords)])
      const hard = answersInWords(questions).flatMap(wordsOf).filter((word) => !read.has(word) && !(patternsIn(word).length > 0 && patternsIn(word).every((id) => order(id) <= last)))
      expect(hard).toEqual([])
    }
  })
})
