import { useCallback, useState } from 'react'
import type { Word } from '../content/types'
import { saySound, sayWord, type Speech } from '../voice/speech'
import { canSay, say, type Heard } from '../voice/voice'

/** Which part of a word is being said: a place in its `parts`, or all of it. */
export type Sounding = number | 'whole' | null

/** A word sounded out and then said whole, for when its letters are not on screen. */
export const soundsOf = (word: Word): Speech[] => [
  ...word.parts.map((part) => saySound(part.sound)).filter(canSay),
  sayWord(word),
]

/** Sounds a word out, one spelling at a time and then whole, and says where it has got to so the letters can light. */
export function useSoundOut() {
  const [sounding, setSounding] = useState<Sounding>(null)

  const soundOut = useCallback(async (word: Word, ...before: readonly Speech[]): Promise<Heard> => {
    if (before.length > 0) {
      setSounding(null)
      const heard = await say(...before)
      if (heard !== 'heard') return heard
    }
    for (const [index, part] of word.parts.entries()) {
      const sound = saySound(part.sound)
      if (!canSay(sound)) continue
      setSounding(index)
      const heard = await say(sound)
      if (heard === 'cut') return heard
    }
    setSounding('whole')
    const heard = await say(sayWord(word))
    if (heard !== 'cut') setSounding(null)
    return heard
  }, [])

  const settle = useCallback(() => setSounding(null), [])
  return { sounding, soundOut, settle }
}
