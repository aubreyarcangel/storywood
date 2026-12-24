import { useState } from 'react'
import { buttons, line } from '../../content/lines'
import type { Pattern } from '../../content/types'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'
import { QuestionRun } from '../questions/QuestionRun'
import { shuffle } from '../shuffle'
import type { ActivityProps } from '../types'
import { mixQuestions } from './questions'

interface Props extends Omit<ActivityProps, 'record'> {
  /** The finished patterns it mixes, look-alikes side by side. */
  patterns: readonly Pattern[]
  opening: string
}

/** Six questions that go back and forth between patterns the child has finished. It ends without a result. */
export function MixActivity({ patterns, opening, report, onLeave }: Props) {
  // Fixed at the start: finishing the mix changes which patterns the next one asks about.
  const [questions] = useState(() => mixQuestions(patterns, shuffle))
  return (
    <QuestionRun
      // One place for all of it. Moving to each pattern's own clearing would change the whole screen at every question.
      clearing={questions[0]!.pattern.clearing}
      opening={opening}
      questions={questions}
      onFinish={(answers) => report({ type: 'mix finished', answers: answers.map((answer, i) => ({ pattern: questions[i]!.pattern.id, answer })) })}
      onMade={({ text }) => report({ type: 'word made', word: text })}
      onLeave={onLeave}
      end={() => <End onLeave={onLeave} />}
    />
  )
}

function End({ onLeave }: { onLeave(): void }) {
  usePrompt([sayLine(line('done'))])
  return (
    <>
      <h1 className="sign done">{line('done')}</h1>
      <button type="button" className="big-button" onClick={onLeave}>
        {buttons.wood}
      </button>
    </>
  )
}
