import type { SoundId } from '../content/sounds'
import type { Word } from '../content/types'

/** One thing the voice says. Each is recorded whole. */
export type Speech = { kind: 'word'; text: string } | { kind: 'line'; text: string } | { kind: 'sound'; sound: SoundId }

export const sayWord = (word: Pick<Word, 'text'>): Speech => ({ kind: 'word', text: word.text })
export const sayLine = (text: string): Speech => ({ kind: 'line', text })
export const saySound = (sound: SoundId): Speech => ({ kind: 'sound', sound })

/** The name of a recording: "word/cat", "sound/sh", "line/the-cat-sat". */
export function clipKey(speech: Speech): string {
  if (speech.kind === 'sound') return `sound/${speech.sound}`
  const slug = speech.text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${speech.kind}/${slug}`
}
