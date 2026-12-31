import { useEffect, useRef, useState } from 'react'
import { checkLines } from '../../content/lines'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, type Speech } from '../../voice/speech'
import './hear-and-pick.css'

interface Props {
  ask: readonly Speech[]
  /** The word or letter that was asked for. */
  answer: string
  choices: readonly string[]
  /** Letters are shown larger than words. */
  big?: boolean
  /** Said once, before the question. */
  opening?: string | undefined
  onAnswer(answer: 'right' | 'missed'): void
}

/** How long the tapped choice stays lit before the next question. */
const PAUSE_MS = 500

/**
 * Hear a word or a sound, and tap it. The choices wait until it has been heard. It does not say whether the tap was right, because this
 * only finds out what a child knows. In a lesson or a later check, `PairQuestion` does say.
 */
export function HearAndPick({ ask: question, answer, choices, big = false, opening, onAnswer }: Props) {
  const [picked, setPicked] = useState<string>()
  const { heard, unheard, ask, retry } = usePrompt(question, picked !== undefined, opening ? sayLine(opening) : undefined)
  const next = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(next.current), [])

  function pick(choice: string) {
    if (retry) return retry()
    if (!heard || picked) return
    setPicked(choice)
    next.current = setTimeout(() => onAnswer(choice === answer ? 'right' : 'missed'), PAUSE_MS)
  }

  return (
    <>
      <HearButton onHear={ask} unheard={unheard} />
      {unheard && <p className="sign" role="alert">{checkLines.noSound}</p>}
      <div className="word-choices" data-count={choices.length} data-big={big || undefined}>
        {choices.map((choice) => (
          <button
            type="button"
            key={choice}
            className="word-choice reading"
            aria-pressed={choice === picked}
            aria-disabled={!heard}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
    </>
  )
}
