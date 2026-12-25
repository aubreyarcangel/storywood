import { useRef, useState } from 'react'
import { findPattern, patterns, sentences, wordsIn } from '../../content'
import type { Pattern, Word } from '../../content/types'
import { dayOf, hasMade, hasMet, placeIn, warmUpFor, type Misses, type Place, type ReadingRecord } from '../../record'
import { StepsScreen } from '../../ui/StepsScreen'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { pictureOf } from '../pieces/pieces'
import { PairQuestion } from '../questions/PairQuestion'
import { SpellingQuestion } from '../questions/SpellingQuestion'
import { SplitQuestion } from '../questions/SplitQuestion'
import { TwoMoveQuestion } from '../questions/TwoMoveQuestion'
import type { ActivityProps } from '../types'
import { EndStep } from './EndStep'
import { ChainScreen, EachInTurn, EachQuestion } from './inTurn'
import { LessonStep, OtherSoundStep } from './LessonStep'
import { RuleBreakersStep } from './RuleBreakersStep'
import { lastSentence, planSteps, stepAfter, type Step } from './plan'
import { ReadStep } from './ReadStep'
import { SentenceStep } from './SentenceStep'
import { shuffle } from '../shuffle'

interface Props extends ActivityProps {
  pattern: Pattern
  /** Opens the word book at this pattern. */
  onWords: () => void
}

/** One pattern, from its lesson to a sentence that uses it. Each sitting picks its chains and words afresh. */
export function PatternActivity(props: Props) {
  const [sitting, setSitting] = useState(1)
  return <Sitting key={sitting} {...props} onAgain={() => setSitting(sitting + 1)} />
}

function Sitting({ pattern, record, report, onLeave, onWords, onAgain }: Props & { onAgain: () => void }) {
  // A child who stopped partway today goes on from there.
  const [place] = useState(() => placeIn(record, pattern.id, dayOf(new Date())))
  // Planned once, so that what the child does along the way does not change the steps under them.
  const [steps] = useState(() => plan(pattern, record, place?.chains))
  const lessonAt = steps.findIndex(({ kind }) => kind === 'lesson')
  const chains = steps.flatMap((step) => {
    if (step.kind === 'two-moves') return step.words.map((word) => pattern.twoMoves!.words.indexOf(word))
    return step.kind === 'chain' ? pattern.chains.indexOf(step.chain) : []
  })
  const [at, setAt] = useState(place ? Math.min(lessonAt + 1 + place.stepsDone, steps.length - 1) : 0)
  const misses = useRef<Misses>(place?.misses ?? { pair: 0, chain: 0 })
  const step = steps[at]

  /** Reported at once, because a child who leaves before the step is done would otherwise start again with none. */
  function miss(part: keyof Misses) {
    misses.current = { ...misses.current, [part]: misses.current[part] + 1 }
    report({ type: 'pattern paused', pattern: pattern.id, stepsDone: at - lessonAt - 1, chains, misses: misses.current })
  }

  function finishStep() {
    const next = stepAfter(steps, at, misses.current)
    if (step?.kind === 'lesson') report({ type: 'pattern taught', pattern: pattern.id })
    else if (next >= steps.length) report({ type: 'pattern finished', pattern: pattern.id })
    else if (at > lessonAt) report({ type: 'pattern paused', pattern: pattern.id, stepsDone: next - lessonAt - 1, chains, misses: misses.current })
    setAt(next)
  }

  return (
    <StepsScreen clearing={pattern.clearing} done={at} of={steps.length} name="steps" onLeave={onLeave}>
      {step ? (
        <StepScreen
          key={at}
          step={step}
          pattern={pattern}
          onTrickyTaught={(word) => report({ type: 'tricky word taught', word })}
          onMiss={miss}
          onMade={({ text }) => report({ type: 'word made', word: text })}
          onDone={finishStep}
        />
      ) : (
        <EndStep pattern={pattern} record={record} onWords={onWords} onAgain={onAgain} onLeave={onLeave} />
      )}
    </StepsScreen>
  )
}

function plan(pattern: Pattern, record: ReadingRecord, chosen: Place['chains']): Step[] {
  const warmUpFrom = warmUpFor(record, { patterns, sentences: [], stories: [] }, pattern.id).flatMap(
    (id) => findPattern(id) ?? [],
  )
  return planSteps({
    pattern,
    warmUpFrom,
    ...lastSentence(pattern, sentences, (id) => hasMet(record, id)),
    isTaught: (word) => Object.hasOwn(record.trickyWords, word),
    toMake: wordsIn(pattern.id).map(({ text }) => text).filter((text) => !hasMade(record, text)),
    chosen,
    shuffle,
  })
}

interface StepProps {
  step: Step
  pattern: Pattern
  onTrickyTaught: (word: string) => void
  onMiss: (part: keyof Misses) => void
  onMade: (word: Word) => void
  onDone: () => void
}

function StepScreen({ step, pattern, onTrickyTaught, onMiss, onMade, onDone }: StepProps) {
  switch (step.kind) {
    case 'warm-up':
    case 'pair':
      return (
        <EachQuestion items={step.items} onMiss={step.kind === 'pair' ? () => onMiss('pair') : undefined} onDone={onDone}>
          {(item, question) => (
            // Spell Book has no warm-up from earlier patterns, so celebrating here would make it more frequent than there.
            <PairQuestion {...item} {...question} lit={step.kind === 'pair' ? pattern : undefined} quiet={step.kind === 'warm-up'} />
          )}
        </EachQuestion>
      )
    case 'lesson':
      return <LessonStep pattern={pattern} onMade={onMade} onDone={onDone} />
    case 'chain':
      return <ChainScreen chain={step.chain} pattern={pattern} onMiss={() => onMiss('chain')} onMade={onMade} onDone={onDone} />
    case 'two-moves':
      return (
        <EachInTurn items={step.words} onDone={onDone}>
          {(move, next) => (
            <TwoMoveQuestion
              move={move}
              content={pattern.twoMoves!}
              onAnswer={(answer) => answer === 'missed' && onMiss('chain')}
              onSolved={() => onMade(move.word)}
              onDone={next}
            />
          )}
        </EachInTurn>
      )
    case 'read':
      return <ReadStep words={step.words} lit={pattern} onDone={onDone} />
    case 'split':
      return (
        <EachQuestion items={[step.first, ...step.words]} onDone={onDone}>
          {(split, question) => <SplitQuestion split={split} shown={split === step.first} {...question} />}
        </EachQuestion>
      )
    case 'spelling':
      return (
        <EachQuestion items={step.words} onDone={onDone}>
          {(spelling, question) => <SpellingQuestion spelling={spelling} pattern={pattern} {...question} onSolved={() => onMade(spelling.word)} />}
        </EachQuestion>
      )
    case 'other-sound':
      return <OtherSoundStep other={step.other} onDone={onDone} />
    case 'rule-breakers':
      return <RuleBreakersStep breakers={step.breakers} onDone={onDone} />
    case 'tricky':
      return (
        <EachInTurn items={step.words} onDone={onDone}>
          {(tricky, next) => (
            <TrickyWordCard
              tricky={tricky}
              picture={pictureOf(tricky)}
              onNext={(heard) => {
                if (heard) onTrickyTaught(tricky.word.text)
                next()
              }}
            />
          )}
        </EachInTurn>
      )
    case 'sentence':
      return <SentenceStep sentence={step.sentence} together={step.together} lit={pattern} onDone={onDone} />
  }
}
