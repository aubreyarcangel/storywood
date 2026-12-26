import { useEffect, useState } from 'react'
import { buttons, checkLines } from '../../content/lines'
import type { Pattern } from '../../content/types'
import { hasPassed } from '../../record'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { QuestionRun } from '../questions/QuestionRun'
import type { ActivityProps } from '../types'
import { checkQuestions } from './questions'

interface Props extends Omit<ActivityProps, 'record'> {
  pattern: Pattern
  /** Which check this is, so that the words change from one to the next. */
  round: number
  onPractice(): void
  /** Missed so often in a row that something else comes first. It turns true as the last answer is saved. */
  isHard: boolean
}

/** What a child remembers of a pattern on a later day. There is no lesson first. Leaving early counts for nothing. */
export function CheckActivity({ pattern, round, report, onLeave, onPractice, isHard }: Props) {
  // Fixed at the start: finishing the check changes the record, and must not change the questions.
  const [questions] = useState(() => checkQuestions(pattern, round).map((question) => ({ question, pattern })))
  return (
    <QuestionRun
      clearing={pattern.clearing}
      opening={checkLines.begin}
      questions={questions}
      onMade={({ text }) => report({ type: 'word made', word: text })}
      onFinish={(answers) => report({ type: 'check finished', pattern: pattern.id, answers })}
      onLeave={onLeave}
      end={(answers) => <Result passed={hasPassed(answers)} onLeave={onLeave} onPractice={isHard ? undefined : onPractice} />}
    />
  )
}

function Result({ passed, onLeave, onPractice }: { passed: boolean; onLeave(): void; onPractice: (() => void) | undefined }) {
  const result = passed ? checkLines.passed : onPractice ? checkLines.missed : checkLines.rest
  const practice = passed ? undefined : onPractice
  // Said from here, because the last question hushes the voice as it goes.
  useEffect(() => {
    void say(sayLine(result))
    return hush
  }, [result])
  return (
    <>
      <h1 className="sign">{result}</h1>
      <button type="button" className="big-button" onClick={practice ?? onLeave}>
        {practice ? buttons.practice : buttons.wood}
      </button>
    </>
  )
}
