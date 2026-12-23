/** Reads `content/patterns/*.json`, and refuses to start the app on a word or sound that does not exist. */
import magicA from '../../content/patterns/a_e.json'
import magicO from '../../content/patterns/o_e.json'
import ouOw from '../../content/patterns/ou.json'
import sh from '../../content/patterns/sh.json'
import shortA from '../../content/patterns/short-a.json'
import shortVowels from '../../content/patterns/short-vowels.json'
import { SOUNDS, type SoundId } from './sounds'
import { CLEARINGS, type Approval, type Pattern, type Picture, type Sentence } from './types'
import { findReadingWord, findTrickyWord, findWord } from './words'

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
  sentences: { id: string; text: string; needs: string[]; trickyWords: string[]; patternWords: string[]; picture: WrittenPicture; wrong: WrittenWrong[] }[]
}

type WrittenPicture = { kind: string; id?: string; who?: string; relation?: string; place?: string }
type WrittenWrong = { from: string; to: string; picture: WrittenPicture }

const files: WrittenPattern[] = [shortA, shortVowels, sh, magicA, magicO, ouOw]
const written = files.toSorted((a, b) => a.order - b.order)

function oneOf<T extends string>(allowed: readonly T[], value: string): T {
  const found = allowed.find((one) => one === value)
  if (!found) throw new Error(`"${value}" should be one of: ${allowed.join(', ')}`)
  return found
}
function pictureOf({ kind, id, who, relation, place }: WrittenPicture): Picture {
  if (kind === 'drawn' && id) return { kind, id }
  if (kind === 'scene' && who && relation && place) return { kind, who, relation: oneOf(['in', 'on', 'has'], relation), place }
  throw new Error(`A picture is missing something: ${JSON.stringify({ kind, id, who, relation, place })}`)
}
const approval = (value: string) => oneOf<Approval>(['draft', 'approved'], value)

export const allPatterns: readonly Pattern[] = written.map((pattern) => ({
  id: pattern.id,
  approval: approval(pattern.approval),
  clearing: oneOf(CLEARINGS, pattern.clearing),
  label: pattern.label,
  spokenName: pattern.spokenName,
  example: findWord(pattern.example),
  sounds: pattern.sounds.map((sound) => oneOf(Object.keys(SOUNDS) as SoundId[], sound)),
  lesson: { lines: pattern.lesson.lines, words: pattern.lesson.words.map(findWord) },
  pairs: pattern.pairs.map(({ word, other }) => ({ word: findWord(word), other: findWord(other) })),
  chains: pattern.chains.map(({ start, steps }) => ({
    start: findWord(start),
    steps: steps.map(({ word, decoy }) => ({ word: findWord(word), decoy })),
  })),
  spelling: pattern.spelling.map(({ word, tiles }) => ({ word: findWord(word), tiles })),
  sentence: pattern.sentences[0]!.id,
}))

export const allSentences: readonly Sentence[] = written.flatMap((pattern) =>
  pattern.sentences.map(({ id, text, needs, trickyWords, patternWords, picture, wrong }) => ({
    id,
    approval: approval(pattern.approval),
    pattern: pattern.id,
    needs,
    text,
    words: text.replace(/[^A-Za-z' ]/g, '').split(' ').map(findReadingWord),
    trickyWords: trickyWords.map(findTrickyWord),
    patternWords,
    picture: pictureOf(picture),
    wrong: wrong.map((one) => ({ ...one, picture: pictureOf(one.picture) })),
  })),
)
