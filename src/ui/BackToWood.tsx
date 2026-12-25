import { buttons } from '../content/lines'
import { BackIcon } from './icons'

/** The way out of every activity, always in the same corner. `name` says where it leads, if not to the wood. */
export function BackToWood({ onLeave, name = buttons.wood }: { onLeave: () => void; name?: string | undefined }) {
  return (
    <button type="button" data-way-out className="round-button back-to-wood" aria-label={name} onClick={onLeave}>
      <BackIcon />
    </button>
  )
}
