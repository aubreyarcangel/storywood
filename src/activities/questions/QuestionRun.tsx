import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { ClearingId, Pattern, Word } from '../../content/types'
import type { Answer } from '../../record'
import { StepsScreen } from '../../ui/StepsScreen'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { ChainQuestion } from './ChainQuestion'
import { GapQuestion } from './GapQuestion'
import { PairQuestion } from './PairQuestion'
import { SpellingQuestion } from './SpellingQuestion'
import { TwoMoveQuestion } from './TwoMoveQuestion'
import type { Question, QuestionProps } from './types'

/** A question, and the pattern it asks about. */
export interface PatternQuestion {
  question: Question
  pattern: Pattern
}

interface Props {
  /** The clearing it all happens in. */
  clearing: ClearingId
  /** Said and shown before the first question. */
  opening: string
  /** They must not change while they are being asked. */
  questions: readonly PatternQuestion[]
  /** The first answer to each question, in order. A child who leaves early never gets here. */
  onFinish(answers: readonly Answer[]): void
  /** A word the child made from letters, whether or not there was a miss on the way. */
  onMade(word: Word): void
  onLeave(): void
  /** What shows after the last question. */
  end(answers: readonly Answer[]): ReactNode
}

/** A few questions one after another, each asked once, with no lesson first. */
export function QuestionRun({ clearing, opening, questions, onFinish, onMade, onLeave, end }: Props) {
  const [at, setAt] = useState<number | 'opening'>('opening')
  const answers = useRef<Answer[]>([])

  useEffect(() => {
    let here = true
    // With no sound it still goes on, and the first question then waits to be heard.
    void say(sayLine(opening)).then(() => here && setAt(0))
    return () => {
      here = false
    }
  }, [opening])

  function next(from: number) {
    if (from === questions.length - 1) onFinish(answers.current)
    setAt(from + 1)
  }

  const asked = at === 'opening' ? undefined : questions[at]
  const done = at === 'opening' ? 0 : at
  return (
    <StepsScreen clearing={clearing} done={done} of={questions.length} name="questions" onLeave={onLeave}>
      {asked ? (
        <Ask key={at} {...asked} onMade={onMade} onAnswer={(answer) => answers.current.push(answer)} onDone={() => next(done)} />
      ) : (
        <div className="question">{at === 'opening' ? <h1 className="sign">{opening}</h1> : end(answers.current)}</div>
      )}
    </StepsScreen>
  )
}

function Ask({ question, pattern, onMade, ...calls }: PatternQuestion & QuestionProps & Pick<Props, 'onMade'>) {
  switch (question.kind) {
    case 'pair':
      return <PairQuestion shown={question.shown} asked={question.asked} why={question.why} lit={pattern} {...calls} />
    case 'chain':
      return <ChainQuestion from={question.from} step={question.step} pattern={pattern} onSolved={() => onMade(question.step.word)} {...calls} />
    case 'two moves':
      return <TwoMoveQuestion move={question.move} content={question.content} onSolved={() => onMade(question.move.word)} {...calls} />
    case 'gap':
      return <GapQuestion pair={question.pair} asked={question.asked} hint={question.hint} lit={pattern} {...calls} />
    case 'spelling':
      return <SpellingQuestion spelling={question.spelling} pattern={pattern} onSolved={() => onMade(question.spelling.word)} {...calls} />
  }
}
