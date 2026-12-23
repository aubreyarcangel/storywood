import type { Pattern } from '../../content/types'
import { buttons, line } from '../../content/lines'
import { Letters } from '../../ui/Letters'
import { AgainIcon } from '../../ui/icons'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'

interface Props {
  pattern: Pattern
  onAgain: () => void
  onLeave: () => void
}

/** The end of a sitting. PLACEHOLDER for the creature that hatches here. */
export function EndStep({ pattern, onAgain, onLeave }: Props) {
  usePrompt(sayLine(line('done')))
  return (
    <div className="question">
      <h1 className="done">{line('done')}</h1>
      <p className="pattern-letters">
        <Letters word={pattern.example} lit={pattern.sounds} />
      </p>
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
