import { useState } from 'react'
import type { Pattern } from '../../content/types'
import { buttons, line, showsWordBook, wordBookLines } from '../../content/lines'
import { readToLines, wordsToReadTo } from '../../content/read-to-someone'
import { Letters } from '../../ui/Letters'
import type { ReadingRecord } from '../../record'
import { WordCount } from '../../ui/WordCount'
import { AgainIcon, BookIcon, SpeechIcon } from '../../ui/icons'
import { usePrompt } from '../../ui/usePrompt'
import { useTop } from '../../ui/useTop'
import { sayLine } from '../../voice/speech'
import { ReadToSomeone } from './ReadToSomeone'

interface Props {
  pattern: Pattern
  record: ReadingRecord
  onWords: () => void
  onAgain: () => void
  onLeave: () => void
}

/** The end of a sitting. The creature hatches where the child goes next, in the clearing. */
export function EndStep(props: Props) {
  const [reading, setReading] = useState(false)
  useTop(reading)
  const words = wordsToReadTo(props.pattern.id)
  if (reading) return <ReadToSomeone words={words} onLeave={props.onLeave} />
  return <End {...props} onRead={words.length > 0 ? () => setReading(true) : undefined} />
}

/** `onRead` is there when the lesson has words to read to someone. */
function End({ pattern, record, onWords, onAgain, onLeave, onRead }: Props & { onRead: (() => void) | undefined }) {
  usePrompt([sayLine(line('done'))])
  return (
    <div className="question" data-reads-to={onRead ? '' : undefined}>
      <h1 className="sign done">{line('done')}</h1>
      <p className="end-word">
        <Letters word={pattern.example} lit={pattern} />
      </p>
      <div className="end-extras">
        {showsWordBook && (
          <button type="button" className="end-extra end-words" onClick={onWords}>
            <BookIcon />
            <span className="visually-hidden">{wordBookLines.title}</span>
            <WordCount pattern={pattern.id} record={record} />
          </button>
        )}
        {onRead && (
          <button type="button" className="end-extra" onClick={onRead}>
            <SpeechIcon />
            {readToLines.button}
          </button>
        )}
      </div>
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
