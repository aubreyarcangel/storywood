import { sentenceLines } from '../../content/lines'

export function SillyButton({ onSilly }: { onSilly: () => void }) {
  return (
    <button type="button" className="quiet-button" onClick={onSilly}>
      {sentenceLines.makeSilly}
    </button>
  )
}
