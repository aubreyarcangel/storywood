import trickyFile from '../../content/tricky-words.json'
import plain from '../../content/words.json'
import shortA from '../../content/patterns/short-a.json'
import shortVowels from '../../content/patterns/short-vowels.json'
import sh from '../../content/patterns/sh.json'
import magicA from '../../content/patterns/a_e.json'
import magicO from '../../content/patterns/o_e.json'
import ou from '../../content/patterns/ou.json'
import type { PatternId, Word } from './types'
import { graphemesOf, word } from './word'

export interface TrickyWord {
  word: Word
  /** What the voice says about the letters that do not say what they usually say. */
  line: string
  /** The places of those letters in the word. */
  oddAt: readonly number[]
}

/** How the tricky words are said, part by part. `content/tricky-words.json` holds the rest. */
const TRICKY_PARTS: Readonly<Record<string, string>> = {
  the: 'th:dh e:uh',
  a: 'a:uh',
  and: 'a n d',
  is: 'i s:z',
  his: 'h i s:z',
  has: 'h a s:z',
  to: 't o:oo',
  I: 'I:igh',
  was: 'w a:uh s:z',
  said: 's ai:e d',
  of: 'o:uh f:v',
  you: 'you:you',
  no: 'n o:oh',
  from: 'f r o:uh m',
  are: 'are:ar',
  have: 'h a ve:v',
  some: 's o_e:u m',
}

const allWords: Readonly<Record<string, Word>> = {
  ...Object.fromEntries(Object.entries(plain).map(([text, parts]) => [text, word(parts)])),
  ...Object.fromEntries(Object.entries(TRICKY_PARTS).map(([text, parts]) => [text, word(parts)])),
}

/** The word with its spellings, so it can be sounded out. Throws for a word nobody has written the spellings of. */
export function spelled(text: string): Word {
  const found = Object.hasOwn(allWords, text) ? allWords[text] : undefined
  if (!found) throw new Error(`"${text}" has no spellings in content/`)
  return found
}

export function trickyWord(text: string): TrickyWord {
  const entry = trickyFile.words.find((tricky) => tricky.word === text)
  if (!entry) throw new Error(`"${text}" is not in content/tricky-words.json`)
  const oddAt: number[] = []
  for (const odd of entry.odd) {
    const from = text.indexOf(odd, (oddAt.at(-1) ?? -1) + 1)
    for (let i = 0; i < odd.length; i++) oddAt.push(from + i)
  }
  return { word: spelled(text), line: entry.line, oddAt }
}

const patterns = [shortA, shortVowels, sh, magicA, magicO, ou]

/** The patterns a child uses to read this word. A tricky word shows nothing about a pattern, so it has none. */
export function patternsIn(text: string): PatternId[] {
  if (Object.hasOwn(TRICKY_PARTS, text)) return []
  const graphemes = graphemesOf(spelled(text))
  return patterns.filter((pattern) => graphemes.some((g) => pattern.graphemes.includes(g))).map(({ id }) => id)
}
