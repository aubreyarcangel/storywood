import { sentenceLines } from '../../content/lines'
import { useSettled } from '../../ui/useSettled'

/** Appears where "Back to reading" was, so it waits out the second tap of a double tap. Not `disabled`, which would dim it and then light it up. */
export function SillyButton({ onSilly }: { onSilly: () => void }) {
  const settled = useSettled()
  return (
    <button type="button" className="quiet-button" aria-disabled={!settled} onClick={() => settled && onSilly()}>
      {sentenceLines.makeSilly}
    </button>
  )
}
