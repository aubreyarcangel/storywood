import { lessonLines } from '../../content/lines'
import { USUAL_SOUND } from '../../content/sounds'
import type { Pattern, Word } from '../../content/types'
import { partsTaught } from '../../content/uses'
import { sayLine, saySound, type Speech } from '../../voice/speech'

interface Miss {
  pattern: Pattern
  word: Word
  /** Where in the word a letter was wanted. */
  at: number
  /** How many letters were wanted from there. In a chain a whole ending can go in at once, such as the ger of *bigger*. */
  count?: number
  /** The letters the child chose. */
  tried: string
  /** Its turn comes later in the word. Only in spelling, where a tile can be tried again. */
  comesLater?: boolean
  /** The rule has not been said yet for this question. It is said once. */
  first: boolean
  /** The word is being spelled one beat at a time. A rule that only tells a child to look for a beat is not said then: the voice has just named it. */
  byBeats?: boolean
}

/**
 * Why a letter did not go there, in kind words: that it comes later, or the sound it makes. Then the pattern's rule, if its own letters
 * were wanted. Says nothing for a pattern whose `teaching` is missing.
 */
export function whyNot({ pattern, word, at, count = 1, tried, comesLater = false, first, byBeats = false }: Miss): Speech[] {
  const { teaching } = pattern
  if (!teaching) return []
  const wanted = word.parts.findIndex((part) => part.at.includes(at))
  const about = comesLater ? [sayLine(lessonLines.comesLater)] : aboutSound(tried, word.parts[wanted]?.sound)
  const ruled = partsTaught(word, pattern).some((part) => word.parts[part]!.at.some((place) => place >= at && place < at + count))
  const helps = !byBeats || pattern.spellsByBeats?.saysRule
  return first && ruled && helps ? [...about, sayLine(teaching.hint)] : about
}

/** Everything `whyNot` could say about these letters, to have it ready. */
export const whyNotEver = ({ teaching }: Pattern, tiles: readonly string[]): Speech[] =>
  teaching
    ? [sayLine(lessonLines.thatSays), ...tiles.flatMap((letters) => (USUAL_SOUND[letters] ? [saySound(USUAL_SOUND[letters])] : [])), sayLine(lessonLines.comesLater), sayLine(teaching.hint)]
    : []

function aboutSound(tried: string, wantedSound: string | undefined): Speech[] {
  const sound = USUAL_SOUND[tried]
  // Where both make the same sound, such as c and k, only the rule can tell them apart.
  return sound && sound !== wantedSound ? [sayLine(lessonLines.thatSays), saySound(sound)] : []
}

/** Why a letter should not be taken away. */
export const whyStays = ({ teaching }: Pattern): Speech[] => (teaching ? [sayLine(lessonLines.stays)] : [])
