import { buttons } from '../content/lines'
import { HearIcon } from './icons'

interface Props {
  onHear: () => void
  /** The child could not hear it, so this is the one thing to tap. */
  unheard?: boolean
  disabled?: boolean
}

/** Says the question again. */
export function HearButton({ onHear, unheard = false, disabled = false }: Props) {
  return (
    <button
      type="button"
      className="round-button hear-button"
      aria-label={buttons.hear}
      data-unheard={unheard || undefined}
      disabled={disabled}
      onClick={onHear}
    >
      <HearIcon />
    </button>
  )
}
