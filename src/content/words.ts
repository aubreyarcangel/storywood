import trickyWords from '../../content/tricky-words.json'
import spellings from '../../content/words.json'
import type { TrickyWord, Word } from './types'
import { word } from './word'

const words = new Map(Object.entries(spellings).map(([text, written]) => [text, word(written)]))
const tricky = new Map(
  trickyWords.words.map(({ word: text, odd, line }): [string, TrickyWord] => [text.toLowerCase(), { text, odd, line }]),
)

/** A word the app can sound out. */
export function findWord(text: string): Word {
  const found = words.get(text)
  if (!found) throw new Error(`"${text}" is not in content/words.json`)
  return found
}

export function findTrickyWord(text: string): TrickyWord {
  const found = tricky.get(text.toLowerCase())
  if (!found) throw new Error(`"${text}" is not in content/tricky-words.json`)
  return found
}

/** A word in a sentence. A tricky word has no parts, so it is only ever said whole. */
export function findReadingWord(text: string): Word {
  const lower = text.toLowerCase()
  return words.get(lower) ?? { text: findTrickyWord(lower).text, parts: [] }
}
