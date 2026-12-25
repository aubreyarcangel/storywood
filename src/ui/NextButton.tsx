import { buttons } from '../content/lines'
import { NextIcon } from './icons'

export function NextButton({ onNext }: { onNext: () => void }) {
  return (
    <button type="button" className="next-button" aria-label={buttons.next} onClick={onNext}>
      <NextIcon />
    </button>
  )
}
