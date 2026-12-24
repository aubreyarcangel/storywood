import { useRef, useState } from 'react'
import { emptySpace, line } from '../../content/lines'
import { beatStarts } from '../../content/split'
import type { Pattern, SpellingWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sayYes } from './sayYes'
import { isSpelled, litTile, startSpelling, tryTile } from './spelling'
import type { QuestionProps } from './types'
import { whyNot } from './whyNot'

interface Props extends QuestionProps {
  spelling: SpellingWord
  /** The pattern being taught. Without one, a wrong tile gets no reason. */
  pattern?: Pattern
}

/** Hear a word, and build it from wooden letters. */
export function SpellingQuestion({ spelling: { word, tiles }, pattern, onAnswer, onSolved, onDone, onSkip }: Props) {
  const [spelling, setSpelling] = useState(() => startSpelling(word.text, tiles, beatStarts(word)))
  const [justMissed, setJustMissed] = useState<number | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const spelled = isSpelled(spelling)
  const { heard, unheard, ask } = usePrompt([sayLine(line('spellAsk', word))], spelled)

  async function choose(tile: number) {
    if (!heard || spelled) return
    const after = tryTile(spelling, tile)
    setSpelling(after)
    if (after.misses > spelling.misses) {
      setJustMissed(tile)
      if (after.misses === 1) onAnswer?.('missed')
      const at = spelling.landed.length
      const tried = tiles[tile]!
      const why = pattern ? whyNot({ pattern, word, at, tried, comesLater: word.text.includes(tried, at + 1), first: after.misses === 1 }) : []
      await say(...why, sayLine(line('listen')), ...soundsOf(word))
      return
    }
    setJustMissed(null)
    if (!isSpelled(after)) return
    if (after.misses === 0) onAnswer?.('right')
    onSolved?.()
    if ((await sayYes(word, board.current, 'cheer')) !== 'cut') onDone()
  }

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} disabled={spelled} />
      <div
        ref={board}
        className="board reading"
        data-drop
        data-made={spelled || undefined}
        role="img"
        aria-label={spelling.landed.map((tile) => tiles[tile]).join('') || emptySpace}
      >
        {[...word.text].map((_, place) => {
          const landed = spelling.landed[place]
          return (
            <span
              className="board-letter slot"
              key={place}
              data-filled={landed !== undefined || undefined}
              data-next={place === spelling.landed.length || undefined}
            >
              {landed === undefined ? '' : tiles[landed]}
            </span>
          )
        })}
      </div>
      <div className="tray">
        {tiles.map((letter, tile) => (
          <Tile
            // A new key plays the wobble again when the same wrong tile is tried twice.
            key={tile === justMissed ? `${tile}-${spelling.misses}` : tile}
            letters={letter}
            gone={spelling.landed.includes(tile)}
            bounced={tile === justMissed}
            hinted={tile === litTile(spelling)}
            onChoose={() => void choose(tile)}
          />
        ))}
      </div>
      {unheard && onSkip && <NextButton onNext={onSkip} />}
    </div>
  )
}
