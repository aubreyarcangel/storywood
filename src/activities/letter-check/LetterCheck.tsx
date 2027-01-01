import { useEffect, useMemo, useState } from 'react'
import { letterCheckQuestions, letterStartLines } from '../../content/letter-start'
import { letterLines, soundOfLetter } from '../../content/letters'
import { checkLines } from '../../content/lines'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { NextButton } from '../../ui/NextButton'
import { useTop } from '../../ui/useTop'
import { sayLine, saySound } from '../../voice/speech'
import { say } from '../../voice/voice'
import { HearAndPick } from '../questions/HearAndPick'
import type { ActivityProps } from '../types'
import { nextInLetterCheck } from './rules'

interface Props extends Pick<ActivityProps, 'report' | 'onLeave'> {
  /** The child knows the letters, so it goes on to words. */
  onWords: () => void
  /** What the way out says, if not the wood. */
  back?: string | undefined
}

/** Finds which letters a child knows, a few at most. Like the starting check, it never says whether an answer was right. */
export function LetterCheck({ report, onLeave, onWords, back }: Props) {
  const [answers, setAnswers] = useState<readonly ('right' | 'missed')[]>([])
  const { ask, found, readyForWords } = useMemo(() => nextInLetterCheck(letterCheckQuestions, answers), [answers])

  useTop(answers.length)

  // Kept at once, because an iPad can close the app without a word.
  const { length: known } = found
  useEffect(() => {
    if (known > 0) report({ type: 'letters found', letters: found })
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [known])

  const over = !ask
  useEffect(() => {
    if (!over) return
    if (readyForWords) onWords()
    else void say(sayLine(checkLines.startingDone))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [over])

  return (
    <main className="screen is-in-clearing">
      <ClearingBehind clearing="letter-garden" />
      <BackToWood onLeave={onLeave} name={back} />
      {ask && (
        <HearAndPick
          key={answers.length}
          big
          ask={[sayLine(letterLines.tap), saySound(soundOfLetter(ask.letter))]}
          answer={ask.letter}
          choices={ask.choices}
          opening={answers.length === 0 ? letterStartLines.begin : undefined}
          onAnswer={(answer) => setAnswers((before) => [...before, answer])}
        />
      )}
      {over && !readyForWords && (
        <>
          <h1 className="sign">{checkLines.startingDone}</h1>
          <NextButton onNext={onLeave} />
        </>
      )}
    </main>
  )
}
