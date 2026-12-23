/** Reads `content/patterns/*.json`, and refuses to start the app on a word or sound that does not exist. */
import magicA from '../../content/patterns/a_e.json'
import magicO from '../../content/patterns/o_e.json'
import ouOw from '../../content/patterns/ou.json'
import sh from '../../content/patterns/sh.json'
import shortA from '../../content/patterns/short-a.json'
import shortVowels from '../../content/patterns/short-vowels.json'
import { SOUNDS, type SoundId } from './sounds'
import { CLEARINGS, type Approval, type Pattern, type Sentence } from './types'
import { spelled, spelledInSentence, trickyWord } from './spellings'

interface WrittenPattern {
  id: string
  approval: string
  order: number
  clearing: string
  label: string
  spokenName: string
  example: string
  sounds: string[]
  lesson: { lines: string[]; words: string[] }
  pairs: { word: string; other: string }[]
  chains: { start: string; steps: { word: string; decoy: string | null }[] }[]
  spelling: { word: string; tiles: string[] }[]
  sentences: { id: string; text: string; needs: string[]; trickyWords: string[] }[]
}

const files: WrittenPattern[] = [shortA, shortVowels, sh, magicA, magicO, ouOw]
const written = files.toSorted((a, b) => a.order - b.order)

function oneOf<T extends string>(allowed: readonly T[], value: string): T {
  const found = allowed.find((one) => one === value)
  if (!found) throw new Error(`"${value}" should be one of: ${allowed.join(', ')}`)
  return found
}
const approval = (value: string) => oneOf<Approval>(['draft', 'approved'], value)

export const allPatterns: readonly Pattern[] = written.map((pattern) => ({
  id: pattern.id,
  approval: approval(pattern.approval),
  clearing: oneOf(CLEARINGS, pattern.clearing),
  label: pattern.label,
  spokenName: pattern.spokenName,
  example: spelled(pattern.example),
  sounds: pattern.sounds.map((sound) => oneOf(Object.keys(SOUNDS) as SoundId[], sound)),
  lesson: { lines: pattern.lesson.lines, words: pattern.lesson.words.map(spelled) },
  pairs: pattern.pairs.map(({ word, other }) => ({ word: spelled(word), other: spelled(other) })),
  chains: pattern.chains.map(({ start, steps }) => ({
    start: spelled(start),
    steps: steps.map(({ word, decoy }) => ({ word: spelled(word), decoy })),
  })),
  spelling: pattern.spelling.map(({ word, tiles }) => ({ word: spelled(word), tiles })),
  sentence: pattern.sentences[0]!.id,
}))

export const allSentences: readonly Sentence[] = written.flatMap((pattern) =>
  pattern.sentences.map(({ id, text, needs, trickyWords }) => ({
    id,
    approval: approval(pattern.approval),
    pattern: pattern.id,
    needs,
    text,
    words: text.replace(/[^A-Za-z' ]/g, '').split(' ').map(spelledInSentence),
    trickyWords: trickyWords.map(trickyWord),
  })),
)
