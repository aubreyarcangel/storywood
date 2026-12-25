import { buttons } from '../content/lines'
import { NextIcon } from './icons'
import { useSettled } from './useSettled'

/** It can appear under the finger that gave the last answer, so it waits out the second tap of a double tap. */
export function NextButton({ onNext }: { onNext: () => void }) {
  const settled = useSettled()
  return (
    <button type="button" className="next-button" aria-label={buttons.next} aria-disabled={!settled} onClick={() => settled && onNext()}>
      <NextIcon />
    </button>
  )
}
