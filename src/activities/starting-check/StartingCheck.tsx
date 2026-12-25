import { useEffect, useMemo, useRef, useState } from 'react'
import { findPattern, patterns } from '../../content'
import { buttons, checkLines } from '../../content/lines'
import { nextInStartingCheck, type StartingCheckAnswer } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import type { ActivityProps } from '../types'
import { HearAndPick } from './HearAndPick'
import { startingQuestion } from './questions'
import './starting-check.css'

const catalog = { patterns, sentences: [], stories: [] }

/** Finds where a new child begins. Leaving early keeps what it has found. */
export function StartingCheck({ report, onLeave }: Omit<ActivityProps, 'record'>) {
  const [answers, setAnswers] = useState<readonly StartingCheckAnswer[]>([])
  const step = useMemo(() => nextInStartingCheck(catalog, answers), [answers])
  const reported = useRef(false)

  function finish() {
    // A child who left before the first answer has not had the check, so it can still be offered.
    if (reported.current || answers.length === 0) return
    reported.current = true
    report({ type: 'starting check finished', found: step.found })
  }

  // Each certain find is kept at once, because an iPad can close the app without a word. The rest wait for the end, or for
  // the child to leave, because a later answer can still take them back.
  const { length: certainFinds } = step.certain
  useEffect(() => {
    if (certainFinds > 0) report({ type: 'starting check found', found: step.certain })
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [certainFinds])

  useEffect(() => {
    if (!step.done) return
    finish()
    void say(sayLine(checkLines.startingDone))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [step.done])

  const pattern = step.done ? undefined : findPattern(step.ask)
  return (
    <main className="screen is-in-clearing">
      <ClearingBehind clearing="short-vowels" />
      <BackToWood
        onLeave={() => {
          finish()
          onLeave()
        }}
      />
      {!step.done && pattern ? (
        <HearAndPick
          key={answers.length}
          {...startingQuestion(pattern, step.question)}
          opening={answers.length === 0 ? checkLines.startingBegin : undefined}
          onAnswer={(answer) => setAnswers((before) => [...before, { pattern: pattern.id, answer }])}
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
