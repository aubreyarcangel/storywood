/** What goes on a pattern's printed reading sheet. Every word and sentence is one of that pattern's own, from `content/`. */
import { allPatterns, sentences } from '../content'
import { isPairIn, keptApart } from '../content/apart'
import { notBeside, notTogether, sheetOrder } from '../content/lines'
import { patternsIn } from '../content/spellings'
import type { Pattern, PatternId, Sentence } from '../content/types'

export interface ReadingSheet {
  label: string
  /** The label in two lines, where it is too long for one. */
  labelLines?: readonly string[]
  /** A mixed sheet has none. */
  example?: string
  /** How many words are in a full row. */
  columns: number
  /** Rows of words, read across. */
  rows: readonly (readonly string[])[]
  /** The tricky words of the sentences, for a grown-up to help with first. */
  tricky: readonly string[]
  sentences: readonly string[]
}

export const COLUMNS = 4
/** For patterns whose words are nearly all long, such as words made of two. In four columns *snowball* and *lunchbox* look like one word. */
const COLUMNS_FOR_LONG = 3
/** The others whose words are nearly all long, such as *swimming*, *kindness* and *kangaroo*. */
const LONG_WORDS: readonly PatternId[] = ['dbl', 'ness', 'beats', 'sion', 'f_to_v', 'ch_sh', 'e_e', 'ear_er', 'mis', 'over_under', 'non', 'ment', 'able', 'in_im', 'ous']
/** Patterns that teach the *er* of *taller* and *happier*, which is spelled like the one of *teacher*, taught later. */
const TEACH_ER: readonly PatternId[] = ['er_est', 'y_to_i']
/** A word with more letters, such as *stagecoach*, crowds the words beside it. A sentence can still have it. */
const MOST_LETTERS = 8
/** Unless the pattern has too few shorter ones, and there are three columns: *bookshelves*. */
const MOST_LETTERS_FOR_LONG = 11
const MOST_ROWS = 4
/** A label with more letters, such as *uni- bi- tri-*, would run into the example, so its last spelling goes on a second line. */
const LONGEST_LABEL = 11
/** With fewer words than this that a child can read by now, the harder ones come too. */
const FEWEST_WORDS = 7
/** Rows of words and sentences together, so that a pattern with few words has more sentences. */
const LINES = 8

export function sheetFor(pattern: Pattern): ReadingSheet {
  const taught = new Set(allPatterns.slice(0, allPatterns.findIndex(({ id }) => id === pattern.id) + 1).map(({ id }) => id))
  if (TEACH_ER.includes(pattern.id)) taught.add('er_who')
  const readable = (text: string) => patternsIn(text, pattern.id).every((id) => taught.has(id))
  const columns = pattern.spellings.joinsWords || LONG_WORDS.includes(pattern.id) ? COLUMNS_FOR_LONG : COLUMNS
  const upTo = (letters: number) => pattern.words.map(({ text }) => text).filter((text) => text.length <= letters)
  const short = upTo(MOST_LETTERS)
  const all = columns === COLUMNS_FOR_LONG && short.length < FEWEST_WORDS ? upTo(MOST_LETTERS_FOR_LONG) : short
  const easy = all.filter(readable)
  const some = evenlyFrom(easy.length < FEWEST_WORDS ? all : easy, columns)
  const words = inWrittenOrder(some, pattern.id) ?? scattered(some, columns)
  const rows = inRows(words, columns)

  const own = sentences.filter((sentence) => sentence.pattern === pattern.id)
  const chosen = chooseSentences(own, LINES - rows.length, readable)
  return {
    label: pattern.label,
    labelLines: pattern.label.length > LONGEST_LABEL ? pattern.label.split(/ (?=\S+$)/) : [pattern.label],
    example: pattern.example.text,
    columns,
    rows,
    tricky: trickyIn(chosen),
    sentences: chosen.map(({ text }) => text),
  }
}

export const inRows = (words: readonly string[], columns: number): string[][] =>
  Array.from({ length: Math.ceil(words.length / columns) }, (_, row) => words.slice(row * columns, (row + 1) * columns))

/** The tricky words of some sentences, each once. */
export const trickyIn = (chosen: readonly Sentence[]): string[] => [...new Set(chosen.flatMap(({ trickyWords }) => trickyWords.map(({ word }) => word.text)))]

/** Some of a list, evenly from all of it, because words that are alike are written side by side. No row has only one word. */
function evenlyFrom(all: readonly string[], columns: number): string[] {
  const most = Math.min(MOST_ROWS * columns, all.length % columns === 1 ? all.length - 1 : all.length)
  return Array.from({ length: most }, (_, i) => all[Math.floor((i * all.length) / most)]!)
}

/** The order somebody chose for this sheet. Its words change with the pattern, and then the order has to be written again. */
function inWrittenOrder(words: readonly string[], id: string): string[] | undefined {
  const order = sheetOrder[id]?.split(' ')
  if (order && [...order].sort().join() !== [...words].sort().join()) throw new Error(`"order" in content/reading-sheets.json needs these words for ${id}: ${words.join(' ')}`)
  return order
}

/**
 * The same words every time, in an order that keeps rhymes apart, so a child has to read each one. It counts through the list in
 * steps, and a word that would meet one it reads badly with waits for a later place.
 */
function scattered(words: readonly string[], columns: number): string[] {
  const step = words.length % 5 === 0 ? 7 : 5
  const order = keptApart(words.map((_, i) => words[(i * step) % words.length]!), notBeside, [1, columns])
  if (!order) throw new Error(`No order keeps these apart: ${words.join(', ')}`)
  return order
}

/** Sentences a child can read by now while there are any, each bringing as many new words of the pattern as it can, in the order they are written. */
function chooseSentences(own: readonly Sentence[], most: number, readable: (text: string) => boolean): Sentence[] {
  const plain = ({ words, trickyWords }: Sentence) => words.map(({ text }) => text).filter((text) => !trickyWords.some(({ word }) => word.text === text))
  const isEasy = (sentence: Sentence) => plain(sentence).every(readable)
  const chosen: Sentence[] = []
  const shown = new Set<string>()
  const newWords = ({ patternWords }: Sentence) => patternWords.filter((word) => !shown.has(word)).length
  while (chosen.length < Math.min(most, own.length)) {
    const left = own.filter((sentence) => !chosen.includes(sentence) && !chosen.some(({ id }) => isPairIn(notTogether, id, sentence.id)))
    if (left.length === 0) break
    const easy = left.filter(isEasy)
    // The last ones written say the most, so they win a tie.
    const best = (easy.length > 0 ? easy : left).reduce((a, b) => (newWords(b) >= newWords(a) ? b : a))
    chosen.push(best)
    best.patternWords.forEach((word) => shown.add(word))
  }
  return own.filter((sentence) => chosen.includes(sentence))
}
