import { spelledSame } from './spellings'
import type { Half, Pattern, Word } from './types'

/** The place in `parts` where a word comes apart: between its two words, or else between its two beats. */
const splitAt = ({ secondWordAt, beatsAt = [] }: Word): number | undefined => secondWordAt ?? (beatsAt.length === 1 ? beatsAt[0] : undefined)

/** The sides of a word that comes apart before these places in its `parts`. */
function sidesBetween(word: Word, places: readonly number[]): Half[] {
  const starts = [0, ...places]
  const letterAt = (part: number) => word.parts[part]?.at[0] ?? word.text.length
  return starts.map((at, i): Half => {
    const next = starts[i + 1] ?? word.parts.length
    const [from, to] = [letterAt(at), letterAt(next)]
    const sounds = word.parts.slice(at, next).map(({ sound }) => sound)
    return { from, to, sounds, word: spelledSame(word.text.slice(from, to), sounds) }
  })
}

/** Throws for a word that does not come apart in one place, such as *cat* or *banana*. */
export function halvesOf(word: Word): [Half, Half] {
  const at = splitAt(word)
  if (at === undefined) throw new Error(`"${word.text}" does not come apart in one place`)
  return sidesBetween(word, [at]) as [Half, Half]
}

/** Every beat of a long word: the "ba", "nan" and "a" of *banana*. */
export const beatsOf = (word: Word): Half[] =>
  sidesBetween(word, [...(word.beatsAt ?? []), ...(word.secondWordAt === undefined ? [] : [word.secondWordAt])].sort((a, b) => a - b))

/** The two sides of a word that this pattern has the child spell one at a time: only a word that the child takes apart in it, and that is not on the list of those still asked for whole. */
export const halvesToSpell = (word: Word, { spellsByBeats, splitting }: Pattern): [Half, Half] | undefined =>
  spellsByBeats && !spellsByBeats.whole.includes(word.text) && splitting?.words.some((split) => split.word.text === word.text) ? halvesOf(word) : undefined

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
