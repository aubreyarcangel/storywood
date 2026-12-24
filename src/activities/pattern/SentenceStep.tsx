import { useState } from 'react'
import { buttons, line, sentenceLines } from '../../content/lines'
import type { SoundId } from '../../content/sounds'
import type { Sentence } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { SoundedWord } from '../../ui/SoundedWord'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'

interface Props {
  sentence: Sentence
  /** It has a pattern the child has not met. */
  together: boolean
  lit: readonly SoundId[]
  onDone: () => void
}

/** The child reads one sentence out loud, then hears it to check. Nothing is scored. */
export function SentenceStep({ sentence, together, lit, onDone }: Props) {
  const [state, setState] = useState<'reading' | 'checking' | 'checked' | 'failed'>('reading')
  const { unheard, ask } = usePrompt(
    [...(together ? [sayLine(sentenceLines.readTogether)] : []), sayLine(line('sentenceAsk'))],
    state === 'checked',
  )
  const written = sentence.text.split(' ')

  async function check() {
    setState('checking')
    const result = await say(sayLine(sentence.text))
    // Tapping a word while the sentence is being said cuts it short, and the child may check again.
    setState(result === 'heard' ? 'checked' : result === 'cut' ? 'reading' : 'failed')
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard || state === 'failed'} />
      {together && <p className="sign ask">{sentenceLines.readTogether}</p>}
      <p className="sentence">
        {sentence.words.map((word, place) => (
          <SoundedWord key={place} word={word} shown={written[place]} lit={state === 'checked' ? lit : []} />
        ))}
      </p>
      <div className="next-place">
        {state === 'checked' ? (
          <NextButton onNext={onDone} />
        ) : (
          <button type="button" className="big-button" disabled={state === 'checking'} onClick={() => void check()}>
            {buttons.readIt}
          </button>
        )}
      </div>
    </div>
  )
}
