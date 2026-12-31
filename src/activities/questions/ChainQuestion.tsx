import { useRef, useState, type CSSProperties } from 'react'
import { line } from '../../content/lines'
import type { ChainStep, Pattern, Word } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { OffPlace } from '../../ui/OffPlace'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { chainMove, comeOff, takesAway } from './chainMove'
import { sayYes } from './sayYes'
import { SqueezeQuestion } from './SqueezeQuestion'
import type { QuestionProps } from './types'
import { whyNot, whyNotEver, whyStays } from './whyNot'

interface Props extends QuestionProps {
  from: Word
  step: ChainStep
  pattern: Pattern
}

/** Change one word into the next. How depends on what the pattern teaches. */
export function ChainQuestion(props: Props) {
  const { pattern: { squeezing }, step, onAnswer, onSolved, onDone } = props
  const squeezed = squeezing?.words.find(({ word }) => word.text === step.word.text)
  if (squeezing && squeezed) return <SqueezeQuestion {...{ squeezing, squeezed, onDone }} {...(onAnswer && { onAnswer })} {...(onSolved && { onSolved })} />
  return <OneMove {...props} />
}

/** By putting a tile on the board or taking a letter off it. */
function OneMove({ from, step, pattern, onAnswer, onSolved, onDone }: Props) {
  const { word, decoy } = step
  const { at, out, letters } = chainMove(from, word)
  const [rightFirst] = useState(() => Math.random() < 0.5)
  const [wrong, setWrong] = useState<readonly string[]>([])
  const board = useRef<HTMLDivElement>(null)
  const [made, setMade] = useState(false)
  const { heard, unheard, ask, retry } = usePrompt([sayLine(line('chainAsk', word))], made)
  useReady([sayLine(line('yes', word)), sayLine(line('listen')), ...(decoy === null ? whyStays(pattern) : whyNotEver(pattern, [decoy])), ...soundsOf(word)])

  /** `choice` names the tile or place, so a wrong one can be shown. */
  async function choose(choice: string, right: boolean) {
    if (!heard || made || wrong.includes(choice)) return
    if (wrong.length === 0) onAnswer?.(right ? 'right' : 'missed')
    if (right) {
      setMade(true)
      onSolved?.()
      if ((await sayYes(word, board.current, 'sparkles')) !== 'cut') onDone()
      return
    }
    setWrong([...wrong, choice])
    const why = decoy === null ? whyStays(pattern) : whyNot({ pattern, word, at, count: letters.length, tried: choice, first: wrong.length === 0 })
    await say(...why, sayLine(line('listen')), ...soundsOf(word))
  }

  const before = from.text.slice(0, at)
  const after = from.text.slice(at + out)
  const tiles = decoy === null ? [] : rightFirst ? [letters, decoy] : [decoy, letters]

  // For the size of the letters, the same before and after the change. The ones that share a place sit closer together than letters on their own.
  const count = Math.max(from.text.length - Math.floor(out / 2), word.text.length - Math.floor(letters.length / 2))
  const size = { '--count': count } as CSSProperties

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={made} />
      {decoy === null && !made ? (
        <div ref={board} className="board reading takes" data-drop data-counted role="group" aria-label={from.text} style={size}>
          {comeOff(from, word).map(({ place, letters }) => (
            <span className="lifts" key={place}>
              <Tile
                letters={letters}
                ready={heard}
                retry={retry}
                comesOff
                wrong={wrong.includes(String(place))}
                hinted={wrong.length > 1 && place === at}
                onChoose={() => void choose(String(place), takesAway(from, word, place))}
              />
              {/* Shows while the tile is off the board, so that the letters left behind never read as another word. */}
              <span className="board-letter slot print" aria-hidden="true">
                {letters}
              </span>
            </span>
          ))}
        </div>
      ) : (
        <div
          ref={board}
          className="board reading"
          data-drop
          data-made={made || undefined}
          data-counted
          role="img"
          aria-label={made ? word.text : from.text}
          style={size}
        >
          {[...before].map((letter, i) => (
            <span className="board-letter" key={`before-${i}`}>
              {letter}
            </span>
          ))}
          {(letters || !made) && (
            <span className="board-letter slot" data-filled={made || undefined}>
              {made ? letters : from.text.slice(at, at + out)}
            </span>
          )}
          {[...after].map((letter, i) => (
            <span className="board-letter" key={`after-${i}`}>
              {letter}
            </span>
          ))}
        </div>
      )}
      <div className="tray">
        {decoy === null && <OffPlace holds={made ? from.text.slice(at, at + out) : undefined} />}
        {tiles.map((tile) => (
          <Tile
            key={tile}
            letters={tile}
            ready={heard}
            retry={retry}
            gone={made && tile === letters}
            wrong={wrong.includes(tile)}
            hinted={wrong.length > 0 && !made && tile === letters}
            onChoose={() => void choose(tile, tile === letters)}
          />
        ))}
      </div>
    </div>
  )
}
