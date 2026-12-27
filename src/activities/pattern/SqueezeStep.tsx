import { useEffect, useState } from 'react'
import { lessonLines } from '../../content/lines'
import type { Pattern, SqueezedWord, Squeezing, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { OffPlace } from '../../ui/OffPlace'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { sayLine, sayWord, type Speech } from '../../voice/speech'
import { say } from '../../voice/voice'
import { SqueezeBoard } from '../questions/SqueezeBoard'

interface Props {
  pattern: Pattern
  squeezing: Squeezing
  onMade: (word: Word) => void
  onDone: () => void
}

/** The child squeezes two words into one, sees the little mark take the place of the letters, and then hears the rule. Nothing is scored. */
export function SqueezeStep({ pattern, squeezing: { lesson }, onMade, onDone }: Props) {
  const [at, setAt] = useState(0)
  const squeezed = lesson[at]
  if (!squeezed) return null
  return (
    <SqueezeTurn
      key={at}
      squeezed={squeezed}
      rule={at === 0 ? pattern.lesson.lines : []}
      onMade={() => onMade(squeezed.word)}
      onDone={() => (at + 1 < lesson.length ? setAt(at + 1) : onDone())}
    />
  )
}

interface TurnProps {
  squeezed: SqueezedWord
  /** Said after the word is made. */
  rule: readonly string[]
  onMade: () => void
  onDone: () => void
}

function SqueezeTurn({ squeezed, rule, onMade, onDone }: TurnProps) {
  const { word, from, outAt, ask } = squeezed
  const [heard, setHeard] = useState(false)
  const [made, setMade] = useState(false)
  const [wrong, setWrong] = useState<readonly number[]>([])
  useReady([sayWord(word), sayLine(lessonLines.stays), ...rule.map(sayLine)])

  function choose(place: number) {
    if (!heard || made || wrong.includes(place)) return
    if (place === outAt) {
      setMade(true)
      onMade()
      return
    }
    setWrong([...wrong, place])
    void say(sayLine(lessonLines.stays), sayLine(ask))
  }

  return (
    <div className="question" data-teaches>
      {made ? (
        <Says key="made" speech={[sayWord(word), ...rule.map(sayLine)]} onHeard={onDone} />
      ) : (
        <Says key="ask" speech={[...from.map(sayWord), sayLine(ask)]} answered={false} onHeard={() => setHeard(true)} />
      )}
      <SqueezeBoard squeezed={squeezed} made={made} wrong={wrong} heard={heard} hinted={heard} onChoose={choose} />
      <div className="tray">
        <OffPlace holds={made ? squeezed.out : undefined} room={squeezed.out} next={heard && !made} />
      </div>
    </div>
  )
}

/** Says something as soon as it is there, and holds the button to hear it again. The board stays while what is said changes. */
function Says({ speech, answered, onHeard }: { speech: readonly Speech[]; answered?: boolean; onHeard: () => void }) {
  const { heard, unheard, ask } = usePrompt(speech, answered)
  useEffect(() => {
    if (heard) onHeard()
    // Once, when it has been heard. `onHeard` is new each time this renders.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [heard])
  return <HearButton onHear={ask} unheard={unheard} />
}
