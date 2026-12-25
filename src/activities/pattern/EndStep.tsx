import type { Pattern } from '../../content/types'
import { buttons, line, showsWordBook, wordBookLines } from '../../content/lines'
import { Arriving } from '../../ui/Arriving'
import { Letters } from '../../ui/Letters'
import type { ReadingRecord } from '../../record'
import { WordCount } from '../../ui/WordCount'
import { AgainIcon, BookIcon } from '../../ui/icons'
import { usePrompt } from '../../ui/usePrompt'
import { sayLine } from '../../voice/speech'

interface Props {
  pattern: Pattern
  record: ReadingRecord
  onWords: () => void
  onAgain: () => void
  onLeave: () => void
}

/** The end of a sitting. The creature hatches where the child goes next, in the clearing. */
export function EndStep({ pattern, record, onWords, onAgain, onLeave }: Props) {
  usePrompt([sayLine(line('done'))])
  return (
    <div className="question">
      {/* The word book's button comes up where Next was. */}
      <Arriving />
      <h1 className="sign done">{line('done')}</h1>
      <p className="end-word">
        <Letters word={pattern.example} lit={pattern} />
      </p>
      {showsWordBook && (
        <button type="button" className="end-words" onClick={onWords}>
          <BookIcon />
          <span className="visually-hidden">{wordBookLines.title}</span>
          <WordCount pattern={pattern.id} record={record} />
        </button>
      )}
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
