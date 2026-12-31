import { useRef, useState } from 'react'
import { lessonLines, line } from '../../content/lines'
import type { SqueezedWord, Squeezing } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { OffPlace } from '../../ui/OffPlace'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, sayWord } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sayYes } from './sayYes'
import { SqueezeBoard } from './SqueezeBoard'
import type { QuestionProps } from './types'

interface Props extends QuestionProps {
  squeezed: SqueezedWord
  squeezing: Squeezing
}

/** Make one word out of two, by taking letters out. */
export function SqueezeQuestion({ squeezed, squeezing, onAnswer, onSolved, onDone }: Props) {
  const { word, from, out, outAt } = squeezed
  const [wrong, setWrong] = useState<readonly number[]>([])
  const [made, setMade] = useState(false)
  // Two tries, or one where only the right letters are left after it.
  const helpAfter = Math.min(2, from[1].text.length - out.length)
  const board = useRef<HTMLDivElement>(null)
  const { heard, unheard, ask, retry } = usePrompt([...from.map(sayWord), sayLine(line('chainAsk', word))], made)
  useReady([sayLine(line('yes', word)), sayLine(lessonLines.stays), sayLine(squeezing.hint), sayLine(squeezed.ask)])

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
    // The rule first. A child who still needs help is told which letters, and they light up.
    await say(sayLine(lessonLines.stays), sayLine(wrong.length + 1 < helpAfter ? squeezing.hint : squeezed.ask))
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={made} />
      <SqueezeBoard ref={board} squeezed={squeezed} made={made} wrong={wrong} heard={heard} retry={retry} hinted={wrong.length >= helpAfter} onChoose={(place) => void choose(place)} />
      <div className="tray">
        <OffPlace holds={made ? squeezed.out : undefined} />
      </div>
    </div>
  )
}
