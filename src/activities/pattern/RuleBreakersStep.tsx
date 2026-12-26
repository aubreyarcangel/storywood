import { useState, type CSSProperties } from 'react'
import type { RuleBreaker, RuleBreakers } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { OddLetters } from '../../ui/OddLetters'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'

interface Props {
  breakers: RuleBreakers
  onDone: () => void
}

/** Words that break the pattern's rule. The child hears each one, and nothing is asked. */
export function RuleBreakersStep({ breakers: { line, words }, onDone }: Props) {
  const [tapped, setTapped] = useState<ReadonlySet<string>>(new Set())
  const allHeard = tapped.size === words.length
  const letters = words.reduce((sum, { text }) => sum + text.length, 0)
  const { heard, unheard, ask } = usePrompt([sayLine(line)], allHeard)
  useReady(words.map(sayWord))

  async function hear(word: RuleBreaker) {
    // The line says how they break the rule, so a tap does not cut it short.
    if (!heard && !unheard) return
    if ((await say(sayWord(word))) === 'heard') setTapped((before) => new Set(before).add(word.text))
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <div className="lesson-words rule-breakers" style={{ '--letters': letters } as CSSProperties}>
        {words.map((word) => (
          <div className="lesson-word" key={word.text} data-tapped={tapped.has(word.text) || undefined}>
            <button type="button" className="sounded-word" aria-label={word.text} onClick={() => void hear(word)}>
              <OddLetters {...word} />
            </button>
          </div>
        ))}
      </div>
      <div className="next-place">{allHeard && <NextButton onNext={onDone} />}</div>
    </div>
  )
}
