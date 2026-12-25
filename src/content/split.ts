import { spelledSame } from './spellings'
import type { SoundId } from './sounds'
import byBeats from '../../content/spelling-by-beats.json'
import type { Pattern, Word } from './types'

/** One side of a long word that has come apart, such as the "rab" of *rabbit*. */
export interface Half {
  /** Its letters' places in the word: from the first up to, and not with, the last. */
  from: number
  to: number
  sounds: readonly SoundId[]
  /** The side as a word of its own, where it is one that sounds the same: the *sun* of *sunset*, not the "ten" of *kitten*. */
  word: Word | undefined
}

/** The place in `parts` where a word comes apart: between its two words, or else between its two beats. */
const splitAt = ({ secondWordAt, beatsAt = [] }: Word): number | undefined => secondWordAt ?? (beatsAt.length === 1 ? beatsAt[0] : undefined)

/** Throws for a word that does not come apart in one place, such as *cat* or *banana*. */
export function halvesOf(word: Word): [Half, Half] {
  const at = splitAt(word)
  const letter = at === undefined ? undefined : word.parts[at]?.at[0]
  if (letter === undefined) throw new Error(`"${word.text}" does not come apart in one place`)
  const half = (from: number, to: number, parts: Word['parts']): Half => {
    const sounds = parts.map(({ sound }) => sound)
    return { from, to, sounds, word: spelledSame(word.text.slice(from, to), sounds) }
  }
  return [half(0, letter, word.parts.slice(0, at)), half(letter, word.text.length, word.parts.slice(at))]
}

/** The two sides of a word that this pattern has the child spell one at a time: only a word that the child takes apart in it, and that is not on the list of those still asked for whole. */
export const halvesToSpell = (word: Word, { spellsByBeats, splitting }: Pattern): [Half, Half] | undefined =>
  spellsByBeats && !byBeats.whole.includes(word.text) && splitting?.words.some((split) => split.word.text === word.text) ? halvesOf(word) : undefined

/** The letters' places where a new beat or a new word begins: 3 in *rabbit* and in *sunset*. */
export const beatStarts = ({ parts, secondWordAt, beatsAt = [] }: Word): number[] =>
  [secondWordAt, ...beatsAt].flatMap((at) => (at === undefined ? [] : (parts[at]?.at[0] ?? [])))

/** Whether a part repeats the sound just before it, across a split: the second b of *rabbit*. Sounding the word out says it once. */
const isSaidAlready = ({ parts, beatsAt = [] }: Word, index: number): boolean => beatsAt.includes(index) && parts[index]?.sound === parts[index - 1]?.sound

/** The places in `parts` of what the voice says when it sounds a word out: all of them, but for the second b of *rabbit*. */
export const partsSaid = (word: Word): number[] => word.parts.map((_, index) => index).filter((index) => !isSaidAlready(word, index))

/** The places between letters where a child may try to split a word. None is inside one spelling, such as the sh of *starfish*. */
export const placesToTry = ({ text, parts }: Word): number[] =>
  [...text].map((_, place) => place).filter((place) => place > 0 && parts.every(({ at }) => at.every((one) => one < place) || at.every((one) => one >= place)))
