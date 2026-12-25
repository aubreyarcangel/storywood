import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'

/** A word sounded out in one stretch, "hhooop". It is named by its sounds, so *meet* and *meat* share one. */
export interface Smooth {
  kind: 'smooth'
  sounds: readonly SoundId[]
}

/** One side of a long word, said by itself. */
export interface Beat {
  kind: 'beat'
  sounds: readonly SoundId[]
}

/** One thing the voice says. Each is recorded whole. */
export type Speech = { kind: 'word'; text: string } | { kind: 'line'; text: string } | { kind: 'sound'; sound: SoundId } | Beat | Smooth

export const sayWord = (word: Pick<Word, 'text'>): Speech => ({ kind: 'word', text: word.text })
export const sayLine = (text: string): Speech => ({ kind: 'line', text })
export const saySound = (sound: SoundId): Speech => ({ kind: 'sound', sound })
export const saySmooth = (sounds: readonly SoundId[]): Smooth => ({ kind: 'smooth', sounds })

/** One beat of a long word, such as the "rab" of *rabbit*. It is named by its sounds, because the el of *camel* is not the el of *elbow*. */
export const sayBeat = (sounds: readonly SoundId[]): Beat => ({ kind: 'beat', sounds })

/** The name of a recording: "word/cat", "sound/sh", "beat/r-a-b", "smooth/k-a-t", "line/the-cat-sat". */
export function clipKey(speech: Speech): string {
  if (speech.kind === 'sound') return `sound/${speech.sound}`
  if (speech.kind === 'beat' || speech.kind === 'smooth') return `${speech.kind}/${speech.sounds.join('-')}`
  const slug = speech.text
    .toLowerCase()
    // "we'll" and "we're" are not "well" and "were".
    .replace(/['’](?=(ll|re|d)\b)/g, '-')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${speech.kind}/${slug}`
}
