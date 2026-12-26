import type { CSSProperties } from 'react'
import { buttons } from '../../content/lines'
import { readToLines } from '../../content/read-to-someone'
import type { Word } from '../../content/types'
import { SoundedWord } from '../../ui/SoundedWord'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'

/** A few of the lesson's words, large, for the child to read to someone. A tap on one helps. Nothing is asked, scored or saved. */
export function ReadToSomeone({ words, onLeave }: { words: readonly Word[]; onLeave: () => void }) {
  usePrompt([sayLine(readToLines.ask)])
  useReady(words.flatMap(soundsOf))
  return (
    <div className="question read-to">
      <h1 className="sign">{readToLines.ask}</h1>
      <div className="read-to-words" style={{ '--letters': words.reduce((sum, { text }) => sum + text.length, 0) } as CSSProperties}>
        {words.map((word) => (
          <div key={word.text} className="lesson-word">
            <SoundedWord word={word} />
          </div>
        ))}
      </div>
      <button type="button" className="big-button" onClick={onLeave}>
        {buttons.wood}
      </button>
    </div>
  )
}
