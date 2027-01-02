import { describe, expect, it } from 'vitest'
import { patterns, sentences } from '../content'
import { pairsMeeting } from '../content/apart'
import { homepage } from '../content/homepage'
import { notBeside, notTogether, sheetLines } from '../content/lines'
import { onePage } from './pdf'
import { inLines } from './layout'
import { sheetFor } from './sheet'

describe.each(patterns.map((pattern) => [pattern.id, pattern] as const))('the reading sheet for %s', (id, pattern) => {
  const { columns, rows, sentences: shown, tricky } = sheetFor(pattern)
  const words = rows.flat()

  it("has only the pattern's own words, each once, and enough of them", () => {
    expect(pattern.words.map(({ text }) => text)).toEqual(expect.arrayContaining(words))
    expect(new Set(words).size).toBe(words.length)
    // A pattern of seven words can have six: three to a row, and no row of one.
    expect(words.length).toBeGreaterThanOrEqual(Math.min(7, pattern.words.length - 1))
    expect(rows.length + shown.length).toBe(8)
    for (const row of rows) expect(row.length).toBeGreaterThan(1)
  })

  it("has only the pattern's own sentences, and every tricky word in them", () => {
    const own = shown.map((text) => sentences.find((sentence) => sentence.pattern === id && sentence.text === text))
    expect(own).not.toContain(undefined)
    expect(new Set(own).size).toBe(shown.length)
    expect([...tricky].sort()).toEqual([...new Set(own.flatMap((sentence) => sentence!.trickyWords.map(({ word }) => word.text)))].sort())
  })

  it('never sets a word beside the same word with an ending', () => {
    const endings = ['s', 'es', 'ed', 'ing'].flatMap((ending) => words.map((word) => [word, word + ending]))
    expect(pairsMeeting(words, endings, [1, columns])).toEqual([])
  })

  it('sets no two words together that read badly', () => {
    expect(pairsMeeting(words, notBeside, [1, columns])).toEqual([])
  })
})

it('has the words with er that a lesson before teacher teaches', () => {
  const wordsOf = (id: string) => sheetFor(patterns.find((pattern) => pattern.id === id)!).rows.flat()
  expect(wordsOf('er_est')).toEqual(expect.arrayContaining(['taller', 'tallest']))
  expect(wordsOf('y_to_i')).toEqual(expect.arrayContaining(['happier', 'happiest']))
})

it('keeps apart only words that one pattern has', () => {
  for (const pair of notBeside) {
    expect(pair).toHaveLength(2)
    expect(patterns.some(({ words }) => pair.every((word) => words.some(({ text }) => text === word))), pair.join(' and ')).toBe(true)
  }
})

it('never has two sentences together that read badly', () => {
  for (const pair of notTogether) {
    const [first, second] = pair.map((id) => sentences.find((sentence) => sentence.id === id)!)
    const shown = sheetFor(patterns.find(({ id }) => id === first!.pattern)!).sentences
    expect(shown.includes(first!.text) && shown.includes(second!.text), pair.join(' and ')).toBe(false)
  }
})

it('is shown on the homepage as it prints', () => {
  const { words, sentences: shown } = homepage!.grownUps.sheet
  const sheet = sheetFor(patterns.find(({ id }) => id === homepage!.try.pattern)!)
  expect(words).toEqual(sheet.rows.flat())
  expect(sheet.sentences).toEqual(expect.arrayContaining(shown))
})

// Taking the words for people out of the lessons once took *child* out of these too.
it('still says "your child" to a grown-up', () => {
  const lines = Object.values(sheetLines).flat()
  expect(lines.filter((line) => line.includes('your child'))).toHaveLength(3)
  expect(lines.filter((line) => /\byour\b(?! child)/.test(line))).toEqual([])
})

it('breaks a sentence too long for a line before its last part', () => {
  expect(inLines('The badger can nudge the ball to the hedgehog.')).toEqual(['The badger can nudge the ball', 'to the hedgehog.'])
  expect(inLines('The pig and the goat park the car at the farm.')).toHaveLength(1)
  expect(inLines('The pig and the goat park their car at the farm.')).toEqual(['The pig and the goat park their car', 'at the farm.'])
})

it('writes a PDF whose table points at each of its parts', () => {
  const file = String.fromCharCode(...onePage('\xff\xd8 a picture \xff\xd9', 1800, 2233))
  const table = Number(/startxref\n(\d+)/.exec(file)![1])
  expect(file.slice(table, table + 4)).toBe('xref')
  const starts = [...file.slice(table).matchAll(/^(\d{10}) 00000 n/gm)].map(([, start]) => Number(start))
  expect(starts.map((start) => file.slice(start, start + 7))).toEqual([1, 2, 3, 4, 5].map((n) => `${n} 0 obj`))
})
