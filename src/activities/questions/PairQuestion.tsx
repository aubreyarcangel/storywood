import { useState } from 'react'
import { line } from '../../content/lines'
import type { Pattern, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { Letters } from '../../ui/Letters'
import { NextButton } from '../../ui/NextButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf, useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { sayYes } from './sayYes'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  /** Two words, or four. */
  shown: readonly Word[]
  asked: Word
  /** The pattern being taught. Its letters light up once the child has answered. */
  lit?: Pattern | undefined
  /** What the letters of the other word do. A child who taps it hears this. */
  why?: string | undefined
  /** Goes without the sparkles, the note and the short word. */
  quiet?: boolean
}

/** Hear a word, and tap it. */
export function PairQuestion({ shown, asked, lit, why, quiet = false, onAnswer, onSolved, onDone, onSkip }: Props) {
  const { sounding, soundOut, settle } = useSoundOut()
  const [wrong, setWrong] = useState<readonly string[]>([])
  const missed = wrong.length > 0
  const [found, setFound] = useState(false)
  const { heard, unheard, ask, retry } = usePrompt([sayLine(line('pairAsk', asked))], found)
  useReady([sayLine(line('yes', asked)), ...shown.filter(({ text }) => text !== asked.text).map((word) => sayLine(line('pairMiss', word))), ...soundsOf(asked)])

  async function choose(word: Word, card: Element) {
    if (retry) return retry()
    if (!heard || found) return
    const right = word.text === asked.text
    if (!missed) onAnswer?.(right ? 'right' : 'missed')
    if (right) {
      setFound(true)
      onSolved?.()
      settle()
      if ((await sayYes(asked, card, quiet ? 'quiet' : 'cheer')) !== 'cut') onDone()
      return
    }
    setWrong([...wrong, word.text])
    if ((await soundOut(asked, [sayLine(line('pairMiss', word)), ...(why ? [sayLine(why)] : [])])) !== 'cut') settle()
  }

  function hearAgain() {
    // Asking again stops a word partway through its sounds, with letters still lit.
    settle()
    ask()
  }

  return (
    <div className="question">
      <HearButton onHear={hearAgain} unheard={unheard} disabled={found} />
      <div className="pair" data-count={shown.length}>
        {shown.map((word) => {
          const isAsked = word.text === asked.text
          return (
            <button
              type="button"
              key={word.text}
              className="word-card"
              aria-label={word.text}
              data-found={(isAsked && found) || undefined}
              data-wrong={wrong.includes(word.text) || undefined}
              data-hinted={(isAsked && missed && !found) || undefined}
              aria-disabled={!heard}
              onClick={({ currentTarget }) => void choose(word, currentTarget)}
            >
              <Letters word={word} lit={missed || found ? lit : undefined} sounding={isAsked ? sounding : null} />
            </button>
          )
        })}
      </div>
      {unheard && onSkip && <NextButton onNext={onSkip} />}
    </div>
  )
}
