import { useState } from 'react'
import { practiceFor } from '../../content/tricky-word-practice'
import { dayOf, trickyWordBack, type Answer, type ReadingRecord, type RecordEvent, type TrickyWordBack } from '../../record'
import { TrickyWordCard } from '../../ui/TrickyWordCard'
import { useTop } from '../../ui/useTop'
import { shuffle } from '../shuffle'
import { PairQuestion } from './PairQuestion'
import { SpellingQuestion } from './SpellingQuestion'

/** The tricky word that comes back before the child reads something, if one is due. */
export const wordComingBack = (record: ReadingRecord): TrickyWordBack | undefined =>
  trickyWordBack(record, (word) => practiceFor(word) !== undefined, dayOf(new Date()))

interface Props {
  back: TrickyWordBack
  report(event: RecordEvent): void
  /** The child goes on to read, whether or not there was any sound. */
  onDone(): void
}

/** One tricky word from an earlier day: found, built, or after a miss, looked at and built again. */
export function ComeBack({ back: { word, how }, report, onDone }: Props) {
  const [practice] = useState(() => practiceFor(word)!)
  const [shown] = useState(() => shuffle([practice.tricky.word, ...practice.others]))
  const [looking, setLooking] = useState(how === 'practice')
  useTop(looking)

  if (looking) return <TrickyWordCard tricky={practice.tricky} onNext={(heard) => (heard ? setLooking(false) : onDone())} />
  const question = {
    // Practice is not asked for as a check, so a slip in it counts for nothing.
    ...(how === 'practice'
      ? { onSolved: () => report({ type: 'tricky word practiced', word }) }
      : { onAnswer: (answer: Answer) => report({ type: 'tricky word asked', word, answer }) }),
    onDone,
    onSkip: onDone,
  }
  return how !== 'find' && practice.spelling ? (
    <SpellingQuestion spelling={practice.spelling} {...question} />
  ) : (
    <PairQuestion shown={shown} asked={practice.tricky.word} {...question} />
  )
}
