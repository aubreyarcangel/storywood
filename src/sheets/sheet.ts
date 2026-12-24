/** What goes on a pattern's printed reading sheet. Every word and sentence is one the owner has approved for that pattern. */
import { patterns, sentences } from '../content'
import { notBeside } from '../content/lines'
import { patternsIn } from '../content/spellings'
import type { Pattern, Sentence } from '../content/types'

export interface ReadingSheet {
  label: string
  example: string
  /** Rows of words, read across. */
  rows: readonly (readonly string[])[]
  /** The tricky words of the sentences, for a grown-up to help with first. */
  tricky: readonly string[]
  sentences: readonly string[]
}

const COLUMNS = 4
const MOST_WORDS = 16
/** With fewer words than this that a child can read by now, the harder ones come too. */
const FEWEST_WORDS = 7
/** Rows of words and sentences together, so that a pattern with few words has more sentences. */
const LINES = 8

export function sheetFor(pattern: Pattern): ReadingSheet {
  const readable = (text: string) => patternsIn(text).every((id) => patterns.findIndex((one) => one.id === id) <= patterns.indexOf(pattern))
  const all = pattern.words.map(({ text }) => text)
  const easy = all.filter(readable)
  const words = scattered(spread(easy.length < FEWEST_WORDS ? all : easy))
  const rows = Array.from({ length: Math.ceil(words.length / COLUMNS) }, (_, row) => words.slice(row * COLUMNS, (row + 1) * COLUMNS))

  const own = sentences.filter((sentence) => sentence.pattern === pattern.id)
  const chosen = varied(own, LINES - rows.length, readable)
  return {
    label: pattern.label,
    example: pattern.example.text,
    rows,
    tricky: [...new Set(chosen.flatMap(({ trickyWords }) => trickyWords.map(({ word }) => word.text)))],
    sentences: chosen.map(({ text }) => text),
  }
}

/** Some of a list, evenly from all of it, because words that are alike are written side by side. No row has only one word. */
function spread(all: readonly string[]): string[] {
  const most = Math.min(MOST_WORDS, all.length % COLUMNS === 1 ? all.length - 1 : all.length)
  return Array.from({ length: most }, (_, i) => all[Math.floor((i * all.length) / most)]!)
}

/**
 * The same words every time, in an order that keeps rhymes apart, so a child has to read each one. It counts through the list in
 * steps, and a word that would meet one it reads badly with waits for a later place.
 */
function scattered(words: readonly string[]): string[] {
  const step = words.length % 5 === 0 ? 7 : 5
  const order = inOrder([], words.map((_, i) => words[(i * step) % words.length]!))
  if (!order) throw new Error(`No order keeps these apart: ${words.join(', ')}`)
  return order
}

function inOrder(placed: readonly string[], left: readonly string[]): string[] | undefined {
  if (left.length === 0) return [...placed]
  for (const word of left) {
    if (readBadly(word, placed.at(-1)) || readBadly(word, placed.at(-COLUMNS))) continue
    const order = inOrder([...placed, word], left.filter((one) => one !== word))
    if (order) return order
  }
  return undefined
}

const readBadly = (word: string, other: string | undefined): boolean =>
  other !== undefined && notBeside.some((pair) => pair.includes(word) && pair.includes(other))

/** Sentences a child can read by now while there are any, each bringing as many new words of the pattern as it can, in the order they are written. */
function varied(own: readonly Sentence[], most: number, readable: (text: string) => boolean): Sentence[] {
  const plain = ({ words, trickyWords }: Sentence) => words.map(({ text }) => text).filter((text) => !trickyWords.some(({ word }) => word.text === text))
  const isEasy = (sentence: Sentence) => plain(sentence).every(readable)
  const chosen: Sentence[] = []
  const shown = new Set<string>()
  const fresh = ({ patternWords }: Sentence) => patternWords.filter((word) => !shown.has(word)).length
  while (chosen.length < Math.min(most, own.length)) {
    const left = own.filter((sentence) => !chosen.includes(sentence))
    const easy = left.filter(isEasy)
    // The last ones written say the most, so they win a tie.
    const best = (easy.length > 0 ? easy : left).reduce((a, b) => (fresh(b) >= fresh(a) ? b : a))
    chosen.push(best)
    best.patternWords.forEach((word) => shown.add(word))
  }
  return own.filter((sentence) => chosen.includes(sentence))
}
