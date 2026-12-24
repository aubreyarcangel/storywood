import { useEffect, useRef, useState } from 'react'
import { buttons, checkLines } from '../../content/lines'
import type { Pattern, Word } from '../../content/types'
import { hasPassed, type Answer } from '../../record'
import { StepsScreen } from '../../ui/StepsScreen'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { ChainQuestion } from '../questions/ChainQuestion'
import { PairQuestion } from '../questions/PairQuestion'
import { SpellingQuestion } from '../questions/SpellingQuestion'
import type { ActivityProps } from '../types'
import { checkQuestions, type CheckQuestion } from './questions'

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
    }
    setAt(from + 1)
  }

  const question = at === 'opening' ? undefined : questions[at]
  const done = at === 'opening' ? 0 : at
  return (
    <StepsScreen clearing={pattern.clearing} done={done} of={questions.length} name="questions" onLeave={onLeave}>
      {question ? (
        <Ask
          key={at}
          question={question}
          pattern={pattern}
          onMade={({ text }) => report({ type: 'word made', word: text })}
          onAnswer={(answer) => answers.current.push(answer)}
          onDone={() => next(done)}
        />
      ) : (
        <div className="question">
          {at === 'opening' ? (
            <h1 className="sign">{checkLines.begin}</h1>
          ) : (
            <Result passed={hasPassed(answers.current)} onLeave={onLeave} onPractice={onPractice} />
          )}
        </div>
      )}
    </StepsScreen>
  )
}

function Result({ passed, onLeave, onPractice }: { passed: boolean; onLeave(): void; onPractice(): void }) {
  const result = passed ? checkLines.passed : checkLines.missed
  // Said from here, because the last question hushes the voice as it goes.
  useEffect(() => {
    void say(sayLine(result))
    return hush
  }, [result])
  return (
    <>
      <h1 className="sign">{result}</h1>
      <button type="button" className="big-button" onClick={passed ? onLeave : onPractice}>
        {passed ? buttons.wood : buttons.practice}
      </button>
    </>
  )
}

interface AskProps {
  question: CheckQuestion
  pattern: Pattern
  onAnswer(answer: Answer): void
  onMade(word: Word): void
  onDone(): void
}

function Ask({ question, pattern, onMade, ...calls }: AskProps) {
  switch (question.kind) {
    case 'pair':
      return <PairQuestion shown={question.shown} asked={question.asked} why={question.why} lit={pattern} {...calls} />
    case 'chain':
      return <ChainQuestion from={question.from} step={question.step} pattern={pattern} onSolved={() => onMade(question.step.word)} {...calls} />
    case 'spelling':
      return <SpellingQuestion spelling={question.spelling} pattern={pattern} onSolved={() => onMade(question.spelling.word)} {...calls} />
  }
}
