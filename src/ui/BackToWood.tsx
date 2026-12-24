import { buttons } from '../content/lines'
import { BackIcon } from './icons'

/** The way out of every activity, always in the same corner. */
export function BackToWood({ onLeave }: { onLeave: () => void }) {
  return (
    <button type="button" data-way-out className="round-button back-to-wood" aria-label={buttons.wood} onClick={onLeave}>
      <BackIcon />
    </button>
  )
}
