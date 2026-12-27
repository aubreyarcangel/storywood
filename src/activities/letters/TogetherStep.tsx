import { useCallback, useEffect, useRef, useState } from 'react'
import { aloudLines } from '../../content/letter-aloud'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { useAskAgain } from '../../ui/useAskAgain'
import { useReady } from '../../ui/useReady'
import { soundsOf, useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'

/** A breath before the word, and time to finish saying it before it comes again. */
const BREATH_MS = 700
const BETWEEN_MS = 1200

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The child sounds a word out along with the voice, twice, as its letters light. The app cannot hear them, so nothing is scored. */
export function TogetherStep({ word, onDone }: { word: Word; onDone: () => void }) {
  const { sounding, soundOut } = useSoundOut()
  const [ended, setEnded] = useState<'heard' | 'unheard'>()
  useReady(soundsOf(word))
  // Which asking is the newest, because one that was cut off may be waiting to go on.
  const newest = useRef(0)

  const ask = useCallback(async () => {
    const mine = ++newest.current
    setEnded((before) => (before === 'unheard' ? undefined : before))
    let result = await say(sayLine(aloudLines.sayWithMe))
    for (const wait of [BREATH_MS, BETWEEN_MS]) {
      if (result !== 'heard') break
      await pause(wait)
      if (mine !== newest.current) return 'cut'
      result = await soundOut(word)
    }
    if (result !== 'cut') setEnded(result)
    return result
  }, [soundOut, word])
  useEffect(() => {
    void ask()
    return () => {
      newest.current++
      hush()
    }
  }, [ask])
  useAskAgain(ask, ended === 'heard')

  return (
    <div className="question">
      <HearButton onHear={() => void ask()} unheard={ended === 'unheard'} />
      <p className="end-word together">
        <Letters word={word} sounding={sounding} />
      </p>
      {/* Nothing is asked here, so having no sound must not stop the child. */}
      <div className="next-place">{ended && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
