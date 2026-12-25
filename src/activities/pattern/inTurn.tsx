import { Fragment, useRef, useState, type ReactNode } from 'react'
import type { Chain, ChainStep, Pattern, Word } from '../../content/types'
import type { Answer } from '../../record'
import { ChainQuestion } from '../questions/ChainQuestion'
import type { QuestionProps } from '../questions/types'
import { firstAsking, moveOn } from './plan'

interface EachProps<T, Given> {
  items: readonly T[]
  onDone: () => void
  children: (item: T, given: Given) => ReactNode
}

/** Shows things one at a time. */
export function EachInTurn<T>({ items, onDone, children }: EachProps<T, () => void>) {
  const [at, setAt] = useState(0)
  const item = items[at]
  if (item === undefined) return null
  return <Fragment key={at}>{children(item, () => (at + 1 < items.length ? setAt(at + 1) : onDone()))}</Fragment>
}

interface OnMiss<Q> {
  /** This was missed. One that has come back does not count again. */
  onMiss?: ((missed: Q) => void) | undefined
}

/** Asks questions one at a time. A missed one comes back once, after the others. */
export function EachQuestion<Q>({ items, onMiss, onDone, children }: EachProps<Q, QuestionProps> & OnMiss<Q>) {
  const [waiting, setWaiting] = useState(() => firstAsking(items))
  const [asked, setAsked] = useState(0)
  const missed = useRef(false)
  const now = waiting[0]
  if (!now) return null

  function next() {
    const rest = moveOn(waiting, missed.current)
    missed.current = false
    if (rest.length === 0) return onDone()
    setWaiting(rest)
    setAsked(asked + 1)
  }

  const { question, again } = now
  function onAnswer(answer: Answer) {
    missed.current = answer === 'missed'
    if (missed.current && !again) onMiss?.(question)
  }

  return (
    <Fragment key={asked}>
      {children(question, { onAnswer, onDone: next })}
    </Fragment>
  )
}

/** One change of a chain. The same word can be made from another one in a second chain. */
interface Change {
  from: Word
  step: ChainStep
}

/** A chain, one change after another. */
export function ChainScreen({ chain, pattern, onMiss, onMade, onDone }: { chain: Chain; pattern: Pattern; onMade: (word: Word) => void; onDone: () => void } & OnMiss<Change>) {
  return (
    <EachInTurn items={chain.steps.map((step, i) => ({ step, from: chain.steps[i - 1]?.word ?? chain.start }))} onDone={onDone}>
      {({ step, from }, next) => (
        <ChainQuestion
          from={from}
          step={step}
          pattern={pattern}
          onAnswer={(answer) => answer === 'missed' && onMiss?.({ from, step })}
          onSolved={() => onMade(step.word)}
          onDone={next}
        />
      )}
    </EachInTurn>
  )
}
