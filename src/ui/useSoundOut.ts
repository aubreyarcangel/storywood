import { useCallback, useRef, useState } from 'react'
import type { SoundId } from '../content/sounds'
import { partsSaid } from '../content/split'
import type { Word } from '../content/types'
import { sayLine, saySmooth, saySound, sayWord, type Speech } from '../voice/speech'
import { canSay, say, saySmoothly, type Heard } from '../voice/voice'

/** How far into a word the voice is: the last of its `parts` to start, or all of it said whole. */
export type Sounding = number | 'whole' | null

/** A word sounded out and then said whole, for when no letters light with it. */
export const soundsOf = (word: Word): Speech[] => {
  const sounds = partsSaid(word).map((index) => word.parts[index]!.sound)
  const smooth = saySmooth(sounds)
  return [...(canSay(smooth) ? [smooth] : sounds.map(saySound).filter(canSay)), sayWord(word)]
}

export interface FirstTry {
  sounds: readonly SoundId[]
  /** Said after it, when it has not made a word. */
  line: string
}

/** Sounds a word out in one stretch and then says it whole, and tells where it has got to so the letters can light. */
export function useSoundOut() {
  const [sounding, setSounding] = useState<Sounding>(null)

  const newest = useRef(0)

  const start = useCallback(async (word: Word, before: readonly Speech[] = [], firstTry?: FirstTry): Promise<Heard> => {
    if (before.length > 0) {
      setSounding(null)
      const heard = await say(...before)
      if (heard !== 'heard') return heard
    }
    const light = async (sounds: readonly SoundId[]): Promise<Heard> => {
      const said = partsSaid(word)
      const smooth = saySmooth(said.map((index) => sounds[index]!))
      if (canSay(smooth)) {
        setSounding(null)
        return saySmoothly(smooth, (nth) => setSounding(said[nth]!))
      }
      // Not recorded in one stretch: one sound at a time.
      for (const index of said) {
        const sound = saySound(sounds[index]!)
        if (!canSay(sound)) continue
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

  /** Something else said in the middle of a word puts its letters out, unless that is another word being sounded out. */
  const soundOut = useCallback(async (...asked: Parameters<typeof start>): Promise<Heard> => {
    const mine = ++newest.current
    const heard = await start(...asked)
    if (heard === 'cut' && mine === newest.current) setSounding(null)
    return heard
  }, [start])

  const settle = useCallback(() => setSounding(null), [])
  return { sounding, soundOut, settle }
}
