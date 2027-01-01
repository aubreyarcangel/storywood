import { useEffect, useMemo, useRef, useState } from 'react'
import { findPattern, patterns } from '../../content'
import { buttons, checkLines, line } from '../../content/lines'
import { nextInStartingCheck, type StartingCheckAnswer } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { useTop } from '../../ui/useTop'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import type { ActivityProps } from '../types'
import { HearAndPick } from '../questions/HearAndPick'
import { startingQuestion } from './questions'
import { wordsAreTooSoon } from './tooSoon'

const catalog = { patterns, sentences: [], stories: [] }

interface Props extends Omit<ActivityProps, 'record'> {
  /** Goes to letters in place of more words. Only for a child who may turn out not to read yet. */
  onTooSoon?: (() => void) | undefined
  /** The child has a pattern, or came to the end, so words are where they belong. It is told at once, as they may leave early. */
  onReads?: (() => void) | undefined
  /** What the way out says, if not the wood. */
  back?: string | undefined
}

/** Finds where a new child begins. Leaving early keeps what it has found. */
export function StartingCheck({ report, onLeave, onTooSoon, onReads, back }: Props) {
  const [answers, setAnswers] = useState<readonly StartingCheckAnswer[]>([])
  const step = useMemo(() => nextInStartingCheck(catalog, answers), [answers])
  const reported = useRef(false)

  useTop(answers.length)

  function finish() {
    // A child who left before the first answer has not had the check, so it can still be offered.
    if (reported.current || answers.length === 0) return
    reported.current = true
    report({ type: 'starting check finished', found: step.found })
    if (step.done || step.found.length > 0) onReads?.()
  }

  // Each certain find is kept at once, because an iPad can close the app without a word. The rest wait for the end, or for
  // the child to leave, because a later answer can still take them back.
  const { length: certainFinds } = step.certain
  useEffect(() => {
    if (certainFinds > 0) {
      report({ type: 'starting check found', found: step.certain })
      onReads?.()
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [certainFinds])

  useEffect(() => {
    if (!step.done) return
    finish()
    void say(sayLine(checkLines.startingDone))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [step.done])

  function onAnswer(given: StartingCheckAnswer) {
    const now = [...answers, given]
    // Nothing is reported, so the check can still be had later.
    if (onTooSoon && wordsAreTooSoon(now)) return onTooSoon()
    setAnswers(now)
  }

  const pattern = step.done ? undefined : findPattern(step.ask)
  const question = step.done || !pattern ? undefined : startingQuestion(pattern, step.question)
  return (
    <main className="screen is-in-clearing">
      <ClearingBehind clearing="short-vowels" />
      <BackToWood
        name={back}
        onLeave={() => {
          finish()
          onLeave()
        }}
      />
      {pattern && question ? (
        <HearAndPick
          key={answers.length}
          ask={[sayLine(line('pairAsk', question.word))]}
          answer={question.word.text}
          choices={question.choices.map(({ text }) => text)}
          opening={answers.length === 0 ? checkLines.startingBegin : undefined}
          onAnswer={(answer) => onAnswer({ pattern: pattern.id, answer })}
        />
      ) : (
        <>
          <h1 className="sign">{checkLines.startingDone}</h1>
          <button type="button" className="big-button" onClick={onLeave}>
            {buttons.wood}
          </button>
        </>
      )}
    </main>
  )
}
