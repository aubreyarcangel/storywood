import type { Half } from '../../content/split'
import { sayBeat, saySmooth, saySound, sayWord, type Speech } from '../../voice/speech'
import { canSay } from '../../voice/voice'

/** A side that is a word is said as that word. A beat with no recording is sounded out. */
export function sayHalf({ word, sounds }: Half): Speech[] {
  if (word) return [sayWord(word)]
  const beat = sayBeat(sounds)
  return canSay(beat) ? [beat] : sounds.map(saySound).filter(canSay)
}

/** One side of a long word sounded out, and then said. A side of one sound, such as the e of *even*, is only said. */
export function soundsOfHalf(half: Half): Speech[] {
  if (half.sounds.length === 1) return sayHalf(half)
  const smooth = saySmooth(half.sounds)
  return [...(canSay(smooth) ? [smooth] : half.sounds.map(saySound).filter(canSay)), ...sayHalf(half)]
}
