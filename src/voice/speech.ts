import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'

/** A word sounded out in one stretch, "hhooop". It is named by its sounds, so *meet* and *meat* share one. */
export interface Smooth {
  kind: 'smooth'
  sounds: readonly SoundId[]
}

/** One thing the voice says. Each is recorded whole. */
export type Speech = { kind: 'word'; text: string } | { kind: 'line'; text: string } | { kind: 'sound'; sound: SoundId } | Smooth

export const sayWord = (word: Pick<Word, 'text'>): Speech => ({ kind: 'word', text: word.text })
export const sayLine = (text: string): Speech => ({ kind: 'line', text })
export const saySound = (sound: SoundId): Speech => ({ kind: 'sound', sound })
export const saySmooth = (sounds: readonly SoundId[]): Smooth => ({ kind: 'smooth', sounds })

/** The name of a recording: "word/cat", "sound/sh", "smooth/k-a-t", "line/the-cat-sat". */
export function clipKey(speech: Speech): string {
  if (speech.kind === 'sound') return `sound/${speech.sound}`
  if (speech.kind === 'smooth') return `smooth/${speech.sounds.join('-')}`
  const slug = speech.text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${speech.kind}/${slug}`
}
