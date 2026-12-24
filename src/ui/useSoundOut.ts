import { useCallback, useState } from 'react'
import type { SoundId } from '../content/sounds'
import { isSaidAlready } from '../content/split'
import type { Word } from '../content/types'
import { sayLine, saySound, sayWord, type Speech } from '../voice/speech'
import { canSay, say, type Heard } from '../voice/voice'

/** Which part of a word is being said: a place in its `parts`, or all of it. */
export type Sounding = number | 'whole' | null

/** A word sounded out and then said whole, for when its letters are not on screen. */
export const soundsOf = (word: Word): Speech[] => [
  ...word.parts.filter((_, index) => !isSaidAlready(word, index)).map((part) => saySound(part.sound)).filter(canSay),
  sayWord(word),
]

export interface FirstTry {
  sounds: readonly SoundId[]
  /** Said after it, when it has not made a word. */
  line: string
}

/** Sounds a word out, one spelling at a time and then whole, and says where it has got to so the letters can light. */
export function useSoundOut() {
  const [sounding, setSounding] = useState<Sounding>(null)

  const soundOut = useCallback(async (word: Word, before: readonly Speech[] = [], firstTry?: FirstTry): Promise<Heard> => {
    if (before.length > 0) {
      setSounding(null)
      const heard = await say(...before)
      if (heard !== 'heard') return heard
    }
    const light = async (sounds: readonly SoundId[]): Promise<Heard> => {
      for (const [index, id] of sounds.entries()) {
        const sound = saySound(id)
        if (!canSay(sound) || isSaidAlready(word, index)) continue
        setSounding(index)
        const heard = await say(sound)
        if (heard === 'cut') return heard
      }
      return 'heard'
    }
    if (firstTry) {
      if ((await light(firstTry.sounds)) === 'cut') return 'cut'
      setSounding(null)
      const heard = await say(sayLine(firstTry.line))
      if (heard !== 'heard') return heard
    }
    if ((await light(word.parts.map((part) => part.sound))) === 'cut') return 'cut'
    setSounding('whole')
    const heard = await say(sayWord(word))
    if (heard !== 'cut') setSounding(null)
    return heard
  }, [])

  const settle = useCallback(() => setSounding(null), [])
  return { sounding, soundOut, settle }
}
