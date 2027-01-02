import { Fragment, useRef, useState, type ReactNode } from 'react'
import type { Answer } from '../../record'
import { useTop } from '../../ui/useTop'
import type { QuestionProps } from './types'
import { firstAsking, moveOn } from './waiting'

interface EachProps<T, Given> {
  items: readonly T[]
  onDone: () => void
  children: (item: T, given: Given, isFirst: boolean) => ReactNode
}

/** Shows things one at a time. */
export function EachInTurn<T>({ items, onDone, children }: EachProps<T, () => void>) {
  const [at, setAt] = useState(0)
  useTop(at)
  const item = items[at]
  if (item === undefined) return null
  return <Fragment key={at}>{children(item, () => (at + 1 < items.length ? setAt(at + 1) : onDone()), at === 0)}</Fragment>
}

export interface OnMiss<Q> {
  /** A question was missed. One that has come back does not count again. */
  onMiss?: ((missed: Q) => void) | undefined
}

/** Asks questions one at a time. A missed one comes back once, after the others. */
export function EachQuestion<Q>({ items, onMiss, onDone, children }: EachProps<Q, QuestionProps> & OnMiss<Q>) {
  const [waiting, setWaiting] = useState(() => firstAsking(items))
  const [asked, setAsked] = useState(0)
  useTop(asked)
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
      {children(question, { onAnswer, onDone: next }, asked === 0)}
    </Fragment>
  )
}
