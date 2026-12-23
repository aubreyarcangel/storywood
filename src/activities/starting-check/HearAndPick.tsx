import { useEffect, useRef, useState } from 'react'
import type { Word } from '../../content/types'
import { HearAgain } from '../../ui/HearAgain'
import { hush, say } from '../../voice/voice'
import { sayLine, sayWord } from '../../voice/speech'

interface Props {
  word: Word
  choices: readonly Word[]
  /** Said before the word. */
  line?: string
  onAnswer(answer: 'right' | 'missed'): void
}

/** How long the tapped word stays lit before the next question. */
const PAUSE_MS = 500

/**
 * Hear a word and tap it. The words wait until it has been heard. It does not say whether the tap was right, because this only finds out
 * what a child knows.
 */
export function HearAndPick({ word, choices, line, onAnswer }: Props) {
  const [sound, setSound] = useState<'saying' | 'heard' | 'unheard'>('saying')
  const [picked, setPicked] = useState<Word>()
  const here = useRef(true)

  async function sayIt(withLine: boolean) {
    const result = await say(...(withLine && line ? [sayLine(line)] : []), sayWord(word))
    // Once heard, a later failure does not take that back.
    if (here.current && result !== 'cut') setSound((before) => (before === 'heard' ? before : result))
  }

  useEffect(() => {
    here.current = true
    void sayIt(true)
    return () => {
      here.current = false
      hush()
    }
    // Each question is a new component, so this runs once.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!picked) return
    const timer = setTimeout(() => onAnswer(picked === word ? 'right' : 'missed'), PAUSE_MS)
    return () => clearTimeout(timer)
    // The first tap decides, whatever changes after it.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [picked])

  return (
    <>
      <HearAgain onHear={() => void sayIt(false)} />
      {sound === 'unheard' && <p role="alert">No sound is playing. Ask a grown-up to check the sound.</p>}
      <div className="word-choices">
        {choices.map((choice) => (
          <button
            type="button"
            key={choice.text}
            className="word-choice reading"
            aria-pressed={choice === picked}
            disabled={sound !== 'heard'}
            onClick={() => setPicked((before) => before ?? choice)}
          >
            {choice.text}
          </button>
        ))}
      </div>
    </>
  )
}
