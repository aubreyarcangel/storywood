import { useRef, useState } from 'react'
import { findPattern, patterns, sentences, wordsIn } from '../../content'
import type { Pattern, SoundAlikePair, Word } from '../../content/types'
import { dayOf, hasMade, hasMet, placeIn, warmUpFor, type Misses, type Place, type ReadingRecord } from '../../record'
import { StepsScreen } from '../../ui/StepsScreen'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { pictureOf } from '../pieces/pieces'
import { EachInTurn, EachQuestion } from '../questions/inTurn'
import { GapQuestion } from '../questions/GapQuestion'
import { PairQuestion } from '../questions/PairQuestion'
import { SpellingQuestion } from '../questions/SpellingQuestion'
import { SplitQuestion } from '../questions/SplitQuestion'
import { TwoMoveQuestion } from '../questions/TwoMoveQuestion'
import { ReadStep } from '../questions/ReadStep'
import type { ActivityProps } from '../types'
import { ChainScreen } from './ChainScreen'
import { EndStep } from './EndStep'
import { LessonStep, OtherSoundStep } from './LessonStep'
import { MeetPair } from './MeetPair'
import { RuleBreakersStep } from './RuleBreakersStep'
import { alikesIn, chosenIn, fittingPlace, lastSentence, planSteps, stepAfter, type Step } from './plan'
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
  const [place] = useState(() => fittingPlace(pattern, placeIn(record, pattern.id, dayOf(new Date()))))
  // Planned once, so that what the child does along the way does not change the steps under them.
  const [steps] = useState(() => plan(pattern, record, place))
  const lessonAt = steps.findIndex(({ kind }) => kind === 'lesson')
  const chosen = chosenIn(pattern, steps)
  const [at, setAt] = useState(place ? Math.min(lessonAt + 1 + place.stepsDone, steps.length - 1) : 0)
  const misses = useRef<Misses>(place?.misses ?? { pair: 0, chain: 0 })
  const missed = useRef<readonly string[]>(place?.missed ?? [])
  const step = steps[at]

  /** Reported at once, because a child who leaves before the step is done would otherwise start again with none. */
  function miss(part: keyof Misses | 'spelling', asked: string) {
    const question = `${part} ${asked}`
    // Asked again because the child left and came back.
    if (missed.current.includes(question)) return
    missed.current = [...missed.current, question]
    // Spelling misses are kept, but do not bring more practice in the lesson.
    if (part !== 'spelling') misses.current = { ...misses.current, [part]: misses.current[part] + 1 }
    report({ type: 'pattern paused', pattern: pattern.id, stepsDone: at - lessonAt - 1, ...chosen, misses: misses.current, missed: missed.current })
  }

  function finishStep() {
    const next = stepAfter(steps, at, misses.current)
    if (step?.kind === 'lesson') report({ type: 'pattern taught', pattern: pattern.id })
    else if (next >= steps.length) report({ type: 'pattern finished', pattern: pattern.id, ...(pattern.soundAlikes && { alikesMet: alikesIn(steps).map(([first]) => first.word.text) }) })
    else if (at > lessonAt) report({ type: 'pattern paused', pattern: pattern.id, stepsDone: next - lessonAt - 1, ...chosen, misses: misses.current, missed: missed.current })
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

function plan(pattern: Pattern, record: ReadingRecord, place: Place | undefined): Step[] {
  const warmUpFrom = warmUpFor(record, { patterns, sentences: [], stories: [] }, pattern.id).flatMap(
    (id) => findPattern(id) ?? [],
  )
  return planSteps({
    pattern,
    warmUpFrom,
    ...lastSentence(pattern, sentences, (id) => hasMet(record, id)),
    isTaught: (word) => Object.hasOwn(record.trickyWords, word),
    toMake: wordsIn(pattern.id).map(({ text }) => text).filter((text) => !hasMade(record, text)),
    alikesMet: record.patterns[pattern.id]?.alikesMet,
    place,
    shuffle,
  })
}

/** The voice teaches with the first pair. */
function MeetPairs({ pairs, lines, lit, onDone }: { pairs: readonly SoundAlikePair[]; lines: readonly string[]; lit: Pattern; onDone: () => void }) {
  return (
    <EachInTurn items={pairs} onDone={onDone}>
      {(pair, next) => <MeetPair pair={pair} lines={pair === pairs[0] ? lines : []} lit={lit} onDone={next} />}
    </EachInTurn>
  )
}

interface StepProps {
  step: Step
  pattern: Pattern
  onTrickyTaught: (word: string) => void
  /** `asked` tells the question from the others of its part. */
  onMiss: (part: keyof Misses | 'spelling', asked: string) => void
  onMade: (word: Word) => void
  onDone: () => void
}

function StepScreen({ step, pattern, onTrickyTaught, onMiss, onMade, onDone }: StepProps) {
  switch (step.kind) {
    case 'warm-up':
    case 'pair':
      return (
        <EachQuestion items={step.items} onMiss={step.kind === 'pair' ? ({ pair }) => onMiss('pair', pair.text) : undefined} onDone={onDone}>
          {(item, question) => (
            // Spell Book has no warm-up from earlier patterns, so celebrating here would make it more frequent than there.
            <PairQuestion {...item} {...question} lit={step.kind === 'pair' ? pattern : undefined} quiet={step.kind === 'warm-up'} />
          )}
        </EachQuestion>
      )
    case 'lesson':
      if (step.meets) return <MeetPairs pairs={step.meets} lines={pattern.lesson.lines} lit={pattern} onDone={onDone} />
      return <LessonStep pattern={pattern} onMade={onMade} onDone={onDone} />
    case 'meet':
      return <MeetPairs pairs={step.pairs} lines={[]} lit={pattern} onDone={onDone} />
    case 'gaps':
      return (
        <EachQuestion items={step.asked} onMiss={({ asked }) => onMiss('pair', asked.word.text)} onDone={onDone}>
          {(item, question, isFirst) => <GapQuestion {...item} hint={pattern.soundAlikes!.hint} lit={pattern} opening={step.isFirst && isFirst ? pattern.soundAlikes!.begin : undefined} {...question} />}
        </EachQuestion>
      )
    case 'chain':
      return <ChainScreen chain={step.chain} pattern={pattern} onMiss={({ from, step }) => onMiss('chain', `${from.text} ${step.word.text}`)} onMade={onMade} onDone={onDone} />
    case 'two-moves':
      return (
        <EachInTurn items={step.words} onDone={onDone}>
          {(move, next) => (
            <TwoMoveQuestion
              move={move}
              content={pattern.twoMoves!}
              onAnswer={(answer) => answer === 'missed' && onMiss('chain', `${move.from.text} ${move.word.text}`)}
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
        <EachQuestion items={step.words} onMiss={({ word }) => onMiss('spelling', word.text)} onDone={onDone}>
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
