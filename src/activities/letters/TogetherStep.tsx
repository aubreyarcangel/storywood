import { useCallback, useEffect, useState } from 'react'
import { aloudLines } from '../../content/letter-aloud'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { useAskAgain } from '../../ui/useAskAgain'
import { useReady } from '../../ui/useReady'
import { soundsOf, useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { hush } from '../../voice/voice'

/** The child sounds a word out along with the voice, as its letters light. The app cannot hear them, so nothing is scored. */
export function TogetherStep({ word, onDone }: { word: Word; onDone: () => void }) {
  const { sounding, soundOut } = useSoundOut()
  const [ended, setEnded] = useState<'heard' | 'unheard'>()
  useReady(soundsOf(word))

  const ask = useCallback(async () => {
    const result = await soundOut(word, [sayLine(aloudLines.sayWithMe)])
    if (result !== 'cut') setEnded(result)
    return result
  }, [soundOut, word])
  useEffect(() => {
    void ask()
    return hush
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
