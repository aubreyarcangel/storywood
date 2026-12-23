import { useEffect, useRef, useState } from 'react'
import { buttons, checkLines } from '../../content/lines'
import type { Pattern } from '../../content/types'
import { hasPassed, type Answer } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { ChainQuestion } from '../questions/ChainQuestion'
import { PairQuestion } from '../questions/PairQuestion'
import { SpellingQuestion } from '../questions/SpellingQuestion'
import type { ActivityProps } from '../types'
import { checkQuestions, type CheckQuestion } from './questions'
import '../pattern/pattern.css'

interface Props extends Omit<ActivityProps, 'record'> {
  pattern: Pattern
  /** Which check this is, so that the words change from one to the next. */
  round: number
  onPractice(): void
}

/** What a child remembers of a pattern on a later day. There is no lesson first. Leaving early counts for nothing. */
export function CheckActivity({ pattern, round, report, onLeave, onPractice }: Props) {
  // Fixed at the start: finishing the check changes the record, and must not change the questions.
  const [questions] = useState(() => checkQuestions(pattern, round))
  const [at, setAt] = useState<number | 'opening'>('opening')
  const answers = useRef<Answer[]>([])

  useEffect(() => {
    let here = true
    // With no sound it still goes on, and the first question then waits to be heard.
    void say(sayLine(checkLines.begin)).then(() => here && setAt(0))
    return () => {
      here = false
    }
  }, [])

  function next(from: number) {
    if (from === questions.length - 1) {
      report({ type: 'check finished', pattern: pattern.id, answers: answers.current })
      void say(sayLine(hasPassed(answers.current) ? checkLines.passed : checkLines.missed))
    }
    setAt(from + 1)
  }

  const question = at === 'opening' ? undefined : questions[at]
  const done = at === 'opening' ? 0 : at
  return (
    <main className="pattern-activity">
      <header>
        <BackToWood onLeave={onLeave} />
        <ol className="trail" role="img" aria-label={`${done} of ${questions.length} questions done`}>
          {questions.map((_, i) => (
            <li key={i} data-done={i < done || undefined} data-now={i === at || undefined} />
          ))}
        </ol>
      </header>
      {question ? (
        <Ask
          key={at}
          question={question}
          pattern={pattern}
          onAnswer={(answer) => answers.current.push(answer)}
          onDone={() => next(done)}
        />
      ) : (
        <div className="question">
          {at === 'opening' ? (
            <h1>{checkLines.begin}</h1>
          ) : hasPassed(answers.current) ? (
            <>
              <h1>{checkLines.passed}</h1>
              <button type="button" className="big-button" onClick={onLeave}>
                {buttons.wood}
              </button>
            </>
          ) : (
            <>
              <h1>{checkLines.missed}</h1>
              <button type="button" className="big-button" onClick={onPractice}>
                {buttons.practice}
              </button>
            </>
          )}
        </div>
      )}
    </main>
  )
}

interface AskProps {
  question: CheckQuestion
  pattern: Pattern
  onAnswer(answer: Answer): void
  onDone(): void
}

function Ask({ question, pattern, ...calls }: AskProps) {
  switch (question.kind) {
    case 'pair':
      return <PairQuestion shown={question.shown} asked={question.asked} lit={pattern.sounds} {...calls} />
    case 'chain':
      return <ChainQuestion from={question.from} step={question.step} {...calls} />
    case 'spelling':
      return <SpellingQuestion spelling={question.spelling} {...calls} />
  }
}
