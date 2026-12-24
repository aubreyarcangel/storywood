import { useEffect, useRef } from 'react'
import type { Pattern } from '../../content/types'
import { buttons, line } from '../../content/lines'
import { Letters } from '../../ui/Letters'
import { AgainIcon } from '../../ui/icons'
import { celebrate } from '../../ui/celebrate'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'

interface Props {
  pattern: Pattern
  onAgain: () => void
  onLeave: () => void
}

/** The end of a sitting. The creature hatches where the child goes next, in the clearing. */
export function EndStep({ pattern, onAgain, onLeave }: Props) {
  const word = useRef<HTMLParagraphElement>(null)
  usePrompt([sayLine(line('done'))])
  useEffect(() => celebrate(word.current, 'finish'), [])
  return (
    <div className="question">
      <h1 className="sign done">{line('done')}</h1>
      <p className="end-word" ref={word}>
        <Letters word={pattern.example} lit={pattern} />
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
