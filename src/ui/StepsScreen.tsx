import type { ReactNode } from 'react'
import { BackToWood } from './BackToWood'
import { ClearingBehind, type Place } from './ClearingBehind'
import './steps.css'
import { Trail } from './Trail'
import { useTop } from './useTop'

interface Props {
  clearing: Place
  done: number
  of: number
  /** What the trail counts. */
  name: 'steps' | 'questions'
  onLeave: () => void
  /** What the way out is called, if it does not lead to the wood. */
  back?: string | undefined
  children: ReactNode
}

/** A pattern or a later check: one thing at a time in the pattern's own clearing, with the trail on top. */
export function StepsScreen({ clearing, done, of, name, onLeave, back, children }: Props) {
  useTop(done)
  return (
    <main className="in-steps">
      <ClearingBehind clearing={clearing} />
      <header>
        <BackToWood onLeave={onLeave} name={back} />
        <Trail done={done} of={of} name={name} />
      </header>
      {children}
    </main>
  )
}
