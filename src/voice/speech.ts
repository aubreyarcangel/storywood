import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'

/** One thing the voice says. Each is recorded whole. */
export type Speech = { kind: 'word'; text: string } | { kind: 'line'; text: string } | { kind: 'sound'; sound: SoundId } | { kind: 'beat'; sounds: readonly SoundId[] }

export const sayWord = (word: Pick<Word, 'text'>): Speech => ({ kind: 'word', text: word.text })
export const sayLine = (text: string): Speech => ({ kind: 'line', text })
export const saySound = (sound: SoundId): Speech => ({ kind: 'sound', sound })

/** One beat of a long word, such as the "rab" of *rabbit*. It is named by its sounds, because the el of *camel* is not the el of *elbow*. */
export const sayBeat = (sounds: readonly SoundId[]): Speech => ({ kind: 'beat', sounds })

/** The name of a recording: "word/cat", "sound/sh", "line/the-cat-sat", "beat/r-a-b". */
export function clipKey(speech: Speech): string {
  if (speech.kind === 'sound') return `sound/${speech.sound}`
  if (speech.kind === 'beat') return `beat/${speech.sounds.join('-')}`
  const slug = speech.text
    .toLowerCase()
    // "we'll" and "we're" are not "well" and "were".
    .replace(/['’](?=(ll|re|d)\b)/g, '-')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${speech.kind}/${slug}`
}
