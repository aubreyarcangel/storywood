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

/** The end of a sitting. The creature hatches where the child goes next, in the clearing. */
export function EndStep({ pattern, onAgain, onLeave }: Props) {
  usePrompt([sayLine(line('done'))])
  return (
    <div className="question">
      <h1 className="sign done">{line('done')}</h1>
      <p className="end-word">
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
