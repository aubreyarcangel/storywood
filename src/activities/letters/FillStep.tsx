import { useRef, useState } from 'react'
import type { LetterLesson } from '../../content/letters'
import { celebrate } from '../../ui/celebrate'
import { HearButton } from '../../ui/HearButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf, useSoundOut } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'

/** The child puts the new letter into a word, and hears it sounded out. There is no wrong answer here. */
export function FillStep({ word, at, line, onDone }: LetterLesson['makes'][number] & { onDone: () => void }) {
  const [made, setMade] = useState(false)
  const board = useRef<HTMLDivElement>(null)
  const { heard, unheard, ask, retry } = usePrompt([sayLine(line)], made)
  useReady(soundsOf(word))
  const { sounding, soundOut } = useSoundOut()
  const letter = word.text[at]!

  async function put() {
    if (!heard || made) return
    setMade(true)
    const end = celebrate(board.current)
    const said = await soundOut(word)
    end()
    if (said !== 'cut') onDone()
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={made} />
      <div ref={board} className="board reading" data-drop role="img" aria-label={made ? word.text : word.text.slice(0, at) + word.text.slice(at + 1)}>
        {word.parts.map((part, index) =>
          part.at.map((place) => (
            <span
              key={place}
              className={place === at ? 'board-letter slot' : 'board-letter'}
              data-next={(place === at && !made) || undefined}
              data-filled={(place === at && made) || undefined}
              data-sounding={(sounding === 'whole' || (sounding !== null && index <= sounding)) || undefined}
            >
              {(place !== at || made) && word.text[place]}
            </span>
          )),
        )}
      </div>
      <div className="tray">
        <Tile letters={letter} ready={heard} retry={retry} hinted={heard && !made} gone={made} onChoose={() => void put()} />
      </div>
    </div>
  )
}
