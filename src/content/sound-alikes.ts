/** Words that sound the same and are spelled two ways: *sea* and *see*. */
import written from '../../content/sound-alikes.json'
import { isShown } from './optional'
import { spelled } from './spellings'
import type { Word } from './types'

export interface SoundAlike {
  word: Word
  /** Said after the word, and after it was tapped for the other. */
  means: string
  /** What the voice reads, in three parts: the child sees a gap in place of the word. */
  sentence: string
  before: string
  after: string
  picture: string
}

export interface SoundAlikePair {
  /** Said as the pair is met, where it is the first. */
  meets?: string | undefined
  words: readonly SoundAlike[]
}

export interface SoundAlikeContent {
  rule: string
  begin: string
  hint: string
  pairs: readonly SoundAlikePair[]
}

function soundAlike({ word, means, sentence, picture }: { word: string; means: string; sentence: string; picture: string }): SoundAlike {
  const [before, after, ...more] = sentence.split(new RegExp(`\\b${word}\\b`))
  if (before === undefined || after === undefined || more.length > 0) throw new Error(`"${sentence}" needs "${word}" once`)
  return { word: spelled(word), means, sentence, before, after, picture }
}

export const allSoundAlikes: SoundAlikeContent = {
  rule: written.rule,
  begin: written.begin,
  hint: written.hint,
  pairs: written.pairs.map(({ meets, words }) => ({ meets, words: words.map(soundAlike) })),
}

/** The live site has none until the owner has approved them. */
export const soundAlikes = isShown('sound-alikes.json') ? allSoundAlikes : undefined
