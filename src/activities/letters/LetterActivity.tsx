import { useState } from 'react'
import { aloudIn, aloudLines } from '../../content/letter-aloud'
import { buttons, line } from '../../content/lines'
import { type LetterLesson, letterLines, soundOfLetter } from '../../content/letters'
import type { Word } from '../../content/types'
import { AgainIcon } from '../../ui/icons'
import { StepsScreen } from '../../ui/StepsScreen'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine, saySound } from '../../voice/speech'
import { EachInTurn, EachQuestion } from '../questions/inTurn'
import { ReadStep } from '../questions/ReadStep'
import type { QuestionProps } from '../questions/types'
import type { ActivityProps } from '../types'
import { BigLetterStep } from './BigLetterStep'
import { FillStep } from './FillStep'
import { FirstLetterQuestion, LetterQuestion } from './LetterQuestion'
import './letters.css'
import { MeetStep } from './MeetStep'
import { olderLetters } from './olderLetters'
import { TogetherStep } from './TogetherStep'
import { PictureQuestion } from './PictureQuestion'

interface Props extends Pick<ActivityProps, 'record' | 'report' | 'onLeave'> {
  lesson: LetterLesson
  /** What the way out is called. */
  back: string
}

/** Two letters, from meeting them to reading a word with them. The reading record keeps that it was finished, and how each letter went. */
export function LetterActivity(props: Props) {
  const [sitting, setSitting] = useState(1)
  return <Sitting key={sitting} {...props} onAgain={() => setSitting(sitting + 1)} />
}

function Sitting({ lesson, record, report, back, onLeave, onAgain }: Props & { onAgain: () => void }) {
  // Chosen once, so that an answer does not change the questions still to come.
  const [steps] = useState(() => stepsOf(lesson, olderLetters(lesson, record)))
  const [at, setAt] = useState(0)
  const step = steps[at]

  function finishStep() {
    if (at + 1 === steps.length) report({ type: 'letters finished', lesson: lesson.id })
    setAt(at + 1)
  }

  return (
    <StepsScreen clearing="letter-garden" done={at} of={steps.length} name="steps" onLeave={onLeave} back={back}>
      {step ? <StepScreen key={at} step={step} report={report} onDone={finishStep} /> : <End lesson={lesson} back={back} onAgain={onAgain} onLeave={onLeave} />}
    </StepsScreen>
  )
}

type Step =
  | { kind: 'meet'; letter: LetterLesson['letters'][number]; aloud: boolean }
  | { kind: 'big'; letters: readonly string[] }
  | { kind: 'together'; word: Word }
  | { kind: 'alone'; words: readonly Word[] }
  | { kind: 'find'; items: LetterLesson['find'] }
  | { kind: 'firsts'; items: LetterLesson['firsts'] }
  | { kind: 'makes'; items: LetterLesson['makes'] }
  | { kind: 'read'; items: LetterLesson['read'] }

/** The first lesson has nothing to look back at, and nothing to read yet. */
function stepsOf({ id, letters, lookBack, find, firsts, makes, read }: LetterLesson, older: LetterLesson['find']): Step[] {
  const aloud = aloudIn(id)
  return [
    ...(lookBack.length > 0 ? [{ kind: 'find', items: [...lookBack, ...older] } as const] : []),
    ...letters.map((letter): Step => ({ kind: 'meet', letter, aloud: aloud !== undefined })),
    { kind: 'find', items: find },
    ...(aloud ? [{ kind: 'big', letters: letters.map(({ letter }) => letter) } as const] : []),
    { kind: 'firsts', items: firsts },
    { kind: 'makes', items: makes },
    ...(aloud ? [{ kind: 'together', word: aloud.together } as const] : []),
    ...(aloud && aloud.alone.length > 0 ? [{ kind: 'alone', words: aloud.alone } as const] : []),
    ...(read.length > 0 ? [{ kind: 'read', items: read } as const] : []),
  ]
}

function StepScreen({ step, report, onDone }: { step: Step; report: Props['report']; onDone: () => void }) {
  const keeping = (question: QuestionProps, letter: string): QuestionProps => ({
    ...question,
    onAnswer(answer) {
      question.onAnswer?.(answer)
      report({ type: 'letter answered', letter, answer })
    },
  })
  switch (step.kind) {
    case 'meet':
      return <MeetStep letter={step.letter} aloud={step.aloud} onDone={onDone} />
    case 'big':
      return (
        <EachInTurn items={step.letters} onDone={onDone}>
          {(letter, next) => <BigLetterStep letter={letter} onDone={next} />}
        </EachInTurn>
      )
    case 'together':
      return <TogetherStep word={step.word} onDone={onDone} />
    case 'alone':
      return <ReadStep words={step.words} slowly instruction={aloudLines.readAlone} onDone={onDone} />
    case 'find':
      return (
        <EachQuestion items={step.items} onDone={onDone}>
          {(item, question) => {
            const sound = saySound(soundOfLetter(item.letter))
            return <LetterQuestion {...item} {...keeping(question, item.letter)} ask={[sayLine(letterLines.tap), sound]} yes={[sayLine(letterLines.yes), sound]} />
          }}
        </EachQuestion>
      )
    case 'firsts':
      return (
        <EachQuestion items={step.items} onDone={onDone}>
          {(item, question) => <FirstLetterQuestion {...item} {...keeping(question, item.letter)} />}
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
          {(item, next) => <PictureQuestion {...item} onAnswer={(answer) => report({ type: 'letter word answered', answer })} onDone={next} />}
        </EachInTurn>
      )
  }
}

function End({ lesson, back, onAgain, onLeave }: Omit<Props, 'record' | 'report'> & { onAgain: () => void }) {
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
