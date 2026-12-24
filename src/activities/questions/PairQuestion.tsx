import { useState } from 'react'
import { line } from '../../content/lines'
import type { Pattern, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { usePrompt } from '../../ui/usePrompt'
import { useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sayYes } from './sayYes'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  shown: readonly [Word, Word]
  asked: Word
  /** The pattern being taught. Its letters light up once the child has answered. */
  lit?: Pattern | undefined
  /** What the letters of the other word do. A child who taps it hears this. */
  why?: string | undefined
  /** Goes without the sparkles, the note and the short word. */
  quiet?: boolean
}

/** Hear a word, and tap it. */
export function PairQuestion({ shown, asked, lit, why, quiet = false, onAnswer, onDone }: Props) {
  const { sounding, soundOut, settle } = useSoundOut()
  const [missed, setMissed] = useState(false)
  const [found, setFound] = useState(false)
  const { heard, unheard, ask } = usePrompt([sayLine(line('pairAsk', asked))], found)

  async function choose(word: Word, card: Element) {
    if (!heard || found) return
    const right = word.text === asked.text
    if (!missed) onAnswer?.(right ? 'right' : 'missed')
    if (right) {
      setFound(true)
      settle()
      const said = await (quiet ? say(sayLine(line('yes', asked))) : sayYes(asked, card, { cheer: true }))
      if (said !== 'cut') onDone()
      return
    }
    setMissed(true)
    if ((await soundOut(asked, [sayLine(line('pairMiss', word)), ...(why ? [sayLine(why)] : [])])) !== 'cut') settle()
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
              onClick={({ currentTarget }) => void choose(word, currentTarget)}
            >
              <Letters word={word} lit={missed || found ? lit : undefined} sounding={isAsked ? sounding : null} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
