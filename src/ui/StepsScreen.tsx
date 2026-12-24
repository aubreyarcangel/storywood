import type { ReactNode } from 'react'
import type { ClearingId } from '../content/types'
import { BackToWood } from './BackToWood'
import { ClearingBehind } from './ClearingBehind'
import './steps.css'
import { Trail } from './Trail'

interface Props {
  clearing: ClearingId
  done: number
  of: number
  /** What the trail counts. */
  name: 'steps' | 'questions'
  onLeave: () => void
  children: ReactNode
}

/** A pattern or a later check: one thing at a time in the pattern's own clearing, with the trail on top. */
export function StepsScreen({ clearing, done, of, name, onLeave, children }: Props) {
  return (
    <main className="in-steps">
      <ClearingBehind clearing={clearing} />
      <header>
        <BackToWood onLeave={onLeave} />
        <Trail done={done} of={of} name={name} />
      </header>
      {children}
    </main>
  )
}
