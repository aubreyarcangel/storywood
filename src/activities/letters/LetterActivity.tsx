import { useState } from 'react'
import { buttons, line } from '../../content/lines'
import { type LetterLesson, letterLines, soundOfLetter } from '../../content/letters'
import { AgainIcon } from '../../ui/icons'
import { StepsScreen } from '../../ui/StepsScreen'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, saySound } from '../../voice/speech'
import { EachInTurn, EachQuestion } from '../questions/inTurn'
import type { ActivityProps } from '../types'
import { FillStep } from './FillStep'
import { FirstLetterQuestion, LetterQuestion } from './LetterQuestion'
import './letters.css'
import { MeetStep } from './MeetStep'
import { PictureQuestion } from './PictureQuestion'

interface Props extends Pick<ActivityProps, 'report' | 'onLeave'> {
  lesson: LetterLesson
  /** What the way out is called. */
  back: string
}

/** Two letters, from meeting them to reading a word with them. The reading record keeps only that it was finished. */
export function LetterActivity(props: Props) {
  const [sitting, setSitting] = useState(1)
  return <Sitting key={sitting} {...props} onAgain={() => setSitting(sitting + 1)} />
}

function Sitting({ lesson, report, back, onLeave, onAgain }: Props & { onAgain: () => void }) {
  const steps = stepsOf(lesson)
  const [at, setAt] = useState(0)
  const step = steps[at]

  function finishStep() {
    if (at + 1 === steps.length) report({ type: 'letters finished', lesson: lesson.id })
    setAt(at + 1)
  }

  return (
    <StepsScreen clearing="letter-garden" done={at} of={steps.length} name="steps" onLeave={onLeave} back={back}>
      {step ? <StepScreen key={at} step={step} onDone={finishStep} /> : <End lesson={lesson} back={back} onAgain={onAgain} onLeave={onLeave} />}
    </StepsScreen>
  )
}

type Step =
  | { kind: 'meet'; letter: LetterLesson['letters'][number] }
  | { kind: 'find'; items: LetterLesson['find'] }
  | { kind: 'firsts'; items: LetterLesson['firsts'] }
  | { kind: 'makes'; items: LetterLesson['makes'] }
  | { kind: 'read'; items: LetterLesson['read'] }

/** The first lesson has nothing to look back at, and nothing to read yet. */
const stepsOf = ({ letters, lookBack, find, firsts, makes, read }: LetterLesson): Step[] => [
  ...(lookBack.length > 0 ? [{ kind: 'find', items: lookBack } as const] : []),
  ...letters.map((letter): Step => ({ kind: 'meet', letter })),
  { kind: 'find', items: find },
  { kind: 'firsts', items: firsts },
  { kind: 'makes', items: makes },
  ...(read.length > 0 ? [{ kind: 'read', items: read } as const] : []),
]

function StepScreen({ step, onDone }: { step: Step; onDone: () => void }) {
  switch (step.kind) {
    case 'meet':
      return <MeetStep letter={step.letter} onDone={onDone} />
    case 'find':
      return (
        <EachQuestion items={step.items} onDone={onDone}>
          {(item, question) => {
            const sound = saySound(soundOfLetter(item.letter))
            return <LetterQuestion {...item} {...question} ask={[sayLine(letterLines.tap), sound]} yes={[sayLine(letterLines.yes), sound]} />
          }}
        </EachQuestion>
      )
    case 'firsts':
      return (
        <EachQuestion items={step.items} onDone={onDone}>
          {(item, question) => <FirstLetterQuestion {...item} {...question} />}
        </EachQuestion>
      )
    case 'makes':
      return (
        <EachInTurn items={step.items} onDone={onDone}>
          {(item, next) => <FillStep {...item} onDone={next} />}
        </EachInTurn>
      )
    case 'read':
      return (
        // A missed one does not come back: with one word it would come at once, right after its answer.
        <EachInTurn items={step.items} onDone={onDone}>
          {(item, next) => <PictureQuestion {...item} onDone={next} />}
        </EachInTurn>
      )
  }
}

function End({ lesson, back, onAgain, onLeave }: Omit<Props, 'report'> & { onAgain: () => void }) {
  usePrompt([sayLine(line('done'))])
  return (
    <div className="question">
      <h1 className="sign done">{line('done')}</h1>
      <div className="letters-met">
        {lesson.letters.map(({ letter }) => (
          <p key={letter} className="end-word reading">
            {letter}
          </p>
        ))}
      </div>
      <div className="end-choices">
        <button type="button" className="big-button" onClick={onLeave}>
          {back}
        </button>
        <button type="button" className="big-button quiet" onClick={onAgain}>
          <AgainIcon />
          {buttons.again}
        </button>
      </div>
    </div>
  )
}
