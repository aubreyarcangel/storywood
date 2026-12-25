import { useEffect } from 'react'
import { buttons, line } from '../../content/lines'
import { Arriving } from '../../ui/Arriving'
import { AgainIcon } from '../../ui/icons'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'
import { PondArt } from '../../wood/pictures'

interface Props {
  /** How many are on the pond now, and before this set. */
  lilies: number
  before: number
  onAgain: () => void
  onLeave: () => void
}

/** The end of a set of sentences, like the end of a lesson. The set's water lily opens on the pond, until the pond is full. */
export function SetEnd({ lilies, before, onAgain, onLeave }: Props) {
  usePrompt([sayLine(line('done'))])
  // On a small phone the child may have scrolled down to Next.
  useEffect(() => void scrollTo(0, 0), [])
  return (
    <div className="question">
      {/* It takes the place of the silly sentence without a new address, so it waits out a double tap by itself. */}
      <Arriving />
      <h1 className="sign done">{line('done')}</h1>
      <svg viewBox="-160 -98 320 198" className="end-pond" aria-hidden="true" data-lilies={lilies}>
        <PondArt lilies={lilies} opening={lilies > before} />
      </svg>
      <div className="end-choices">
        <button type="button" className="big-button" onClick={onLeave}>
          {buttons.wood}
        </button>
        <button type="button" className="big-button quiet" onClick={onAgain}>
          <AgainIcon />
          {buttons.again}
        </button>
      </div>
    </div>
  )
}
