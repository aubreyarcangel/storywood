import { useState } from 'react'
import { line } from '../../content/lines'
import type { SoundId } from '../../content/sounds'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { usePrompt } from '../../ui/usePrompt'
import { useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  shown: readonly [Word, Word]
  asked: Word
  /** The pattern's sounds. Their letters light up once the child has answered. */
  lit?: readonly SoundId[]
}

/** Hear a word, and tap it. */
export function PairQuestion({ shown, asked, lit, onAnswer, onDone }: Props) {
  const { sounding, soundOut, settle } = useSoundOut()
  const [missed, setMissed] = useState(false)
  const [found, setFound] = useState(false)
  const { heard, unheard, ask } = usePrompt([sayLine(line('pairAsk', asked))], found)

  async function choose(word: Word) {
    if (!heard || found) return
    const right = word.text === asked.text
    if (!missed) onAnswer?.(right ? 'right' : 'missed')
    if (right) {
      setFound(true)
      settle()
      if ((await say(sayLine(line('yes', asked)))) !== 'cut') onDone()
      return
    }
    setMissed(true)
    if ((await soundOut(asked, [sayLine(line('pairMiss', word))])) !== 'cut') settle()
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={found} />
      <div className="pair">
        {shown.map((word) => {
          const isAsked = word.text === asked.text
          return (
            <button
              type="button"
              key={word.text}
              className="word-card"
              aria-label={word.text}
              data-found={(isAsked && found) || undefined}
              data-wrong={(!isAsked && missed) || undefined}
              data-hinted={(isAsked && missed && !found) || undefined}
              aria-disabled={!heard}
              onClick={() => void choose(word)}
            >
              <Letters word={word} lit={missed || found ? lit : []} sounding={isAsked ? sounding : null} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
