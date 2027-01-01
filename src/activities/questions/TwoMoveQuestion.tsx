import { useRef, useState } from 'react'
import { line } from '../../content/lines'
import { HearButton } from '../../ui/HearButton'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { shuffle } from '../shuffle'
import { sayYes } from './sayYes'
import { TwoMoves } from './TwoMoves'
import { letterOf, type Miss, type TwoMovesFound } from './twoMoves'
import type { QuestionProps } from './types'

type Props = QuestionProps & TwoMovesFound

/** Change a word, and then put its ending on: *hop*, *hopp*, *hopping*, or *hope*, *hop*, *hoping*, or *puppy*, *puppi*, *puppies*. Or only put its ending on, where it does not change. It is one question either way. */
export function TwoMoveQuestion({ move, content, onAnswer, onSolved, onDone }: Props) {
  const { word, first, endings, whyEnding } = move
  const { stays } = content
  const [tiles] = useState(() => shuffle([letterOf(move) ?? [], endings].flat()))
  const [made, setMade] = useState(false)
  const missed = useRef(false)
  const board = useRef<HTMLDivElement>(null)
  const { heard, unheard, ask, retry } = usePrompt([sayLine(line('chainAsk', word))], made)
  useReady([sayLine(line('yes', word)), sayLine(first), ...(whyEnding ? [sayLine(whyEnding)] : []), ...(stays ? [sayLine(stays)] : []), sayLine(line('listen')), ...soundsOf(word)])

  function miss(why: Miss) {
    if (!missed.current) onAnswer?.('missed')
    missed.current = true
    if (why === 'early' || why === 'stays on') void say(sayLine(first))
    else if (why === 'wrong' && whyEnding) void say(sayLine(whyEnding))
    else void say(...(why === 'extra' && stays ? [sayLine(stays)] : []), sayLine(line('listen')), ...soundsOf(word))
  }

  async function finish() {
    setMade(true)
    if (!missed.current) onAnswer?.('right')
    onSolved?.()
    if ((await sayYes(word, board.current, 'sparkles')) !== 'cut') onDone()
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={made} />
      <TwoMoves move={move} tiles={tiles} content={content} heard={heard} retry={retry} onMiss={miss} onMade={() => void finish()} board={board} />
    </div>
  )
}
