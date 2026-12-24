import { useEffect, useRef, useState } from 'react'
import { checkLines, line } from '../../content/lines'
import type { Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'

interface Props {
  word: Word
  choices: readonly Word[]
  /** Said once, before the word is asked for. */
  opening?: string | undefined
  onAnswer(answer: 'right' | 'missed'): void
}

/** How long the tapped word stays lit before the next question. */
const PAUSE_MS = 500

/**
 * Hear a word and tap it. The words wait until it has been heard. It does not say whether the tap was right, because this
 * only finds out what a child knows. In a lesson or a later check, `PairQuestion` does say.
 */
export function HearAndPick({ word, choices, opening, onAnswer }: Props) {
  const [picked, setPicked] = useState<Word>()
  const { heard, unheard, ask } = usePrompt([sayLine(line('pairAsk', word))], picked !== undefined, opening === undefined ? undefined : sayLine(opening))
  const next = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(next.current), [])

  function pick(choice: Word) {
    if (picked) return
    setPicked(choice)
    next.current = setTimeout(() => onAnswer(choice === word ? 'right' : 'missed'), PAUSE_MS)
  }

  return (
    <>
      <HearButton onHear={ask} unheard={unheard} />
      {unheard && <p className="sign" role="alert">{checkLines.noSound}</p>}
      <div className="word-choices" data-count={choices.length}>
        {choices.map((choice) => (
          <button
            type="button"
            key={choice.text}
            className="word-choice reading"
            aria-pressed={choice === picked}
            disabled={!heard}
            onClick={() => pick(choice)}
          >
            {choice.text}
          </button>
        ))}
      </div>
    </>
  )
}
