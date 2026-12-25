import { useRef, useState } from 'react'
import { lessonLines, line } from '../../content/lines'
import type { Pattern, SqueezedWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sayYes } from './sayYes'
import { SqueezeBoard } from './SqueezeBoard'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  squeezed: SqueezedWord
  pattern: Pattern
}

/** Make one word out of two, by taking a letter out. */
export function SqueezeQuestion({ squeezed, pattern, onAnswer, onSolved, onDone }: Props) {
  const { word, from, outAt } = squeezed
  const [wrong, setWrong] = useState<readonly number[]>([])
  const [made, setMade] = useState(false)
  const board = useRef<HTMLDivElement>(null)
  const { heard, unheard, ask } = usePrompt([...from.map(sayWord), sayLine(line('chainAsk', word))], made)

  async function choose(place: number) {
    if (!heard || made || wrong.includes(place)) return
    const right = place === outAt
    if (wrong.length === 0) onAnswer?.(right ? 'right' : 'missed')
    if (right) {
      setMade(true)
      onSolved?.()
      if ((await sayYes(word, board.current, 'sparkles')) !== 'cut') onDone()
      return
    }
    setWrong([...wrong, place])
    // The rule first. A child who still needs help is told which letter, and it lights up.
    const help = wrong.length === 0 ? pattern.teaching?.hint : pattern.squeezing?.ask
    await say(sayLine(lessonLines.stays), ...(help ? [sayLine(help)] : []))
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={made} />
      <SqueezeBoard ref={board} squeezed={squeezed} made={made} wrong={wrong} hinted={wrong.length > 1} onChoose={(place) => void choose(place)} />
      <div className="tray" />
    </div>
  )
}
