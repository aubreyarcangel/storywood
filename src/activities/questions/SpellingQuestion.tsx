import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { beatLines, emptySpace, line } from '../../content/lines'
import { beatStarts, halvesToSpell } from '../../content/split'
import type { Pattern, SpellingWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { say } from '../../voice/voice'
import { sayHalf, soundsOfHalf } from './half'
import { sayYes } from './sayYes'
import { isSpelled, litTile, startSpelling, tryTile } from './spelling'
import type { QuestionProps } from './types'
import { whyNot } from './whyNot'

interface Props extends QuestionProps {
  spelling: SpellingWord
  /** The pattern being taught. Without one, a wrong tile gets no reason. */
  pattern?: Pattern
}

/** Between the last letter of a beat and the voice asking for the next one. */
const PAUSE_MS = 300

/** Hear a word, and build it from wooden letters. A long word that the lesson takes apart is asked for one beat at a time. */
export function SpellingQuestion({ spelling: { word, tiles }, pattern, onAnswer, onSolved, onDone, onSkip }: Props) {
  const halves = pattern && halvesToSpell(word, pattern)
  const secondAt = halves?.[1].from
  const [spelling, setSpelling] = useState(() => startSpelling(word.text, tiles, secondAt === undefined ? beatStarts(word) : [secondAt]))
  const [justMissed, setJustMissed] = useState<number | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const spelled = isSpelled(spelling)
  const onSecond = secondAt !== undefined && spelling.landed.length >= secondAt
  const half = halves?.[onSecond ? 1 : 0]
  const askHalf = half ? [sayLine(onSecond ? beatLines.next : beatLines.first), ...sayHalf(half)] : []
  const { heard, unheard, ask } = usePrompt([sayLine(line('spellAsk', word)), ...askHalf], spelled)

  const pause = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(pause.current), [])

  async function choose(tile: number) {
    if (!heard || spelled) return
    const after = tryTile(spelling, tile)
    setSpelling(after)
    if (after.misses > spelling.misses) {
      clearTimeout(pause.current)
      setJustMissed(tile)
      if (after.misses === 1) onAnswer?.('missed')
      const at = spelling.landed.length
      const tried = tiles[tile]!
      const why = pattern ? whyNot({ pattern, word, at, tried, comesLater: word.text.includes(tried, at + 1), first: halves ? after.missesInBeat === 1 : after.misses === 1 }) : []
      await say(...why, sayLine(line('listen')), ...(half ? soundsOfHalf(half) : soundsOf(word)))
      return
    }
    setJustMissed(null)
    if (halves && after.landed.length === secondAt) {
      pause.current = setTimeout(() => void say(sayLine(beatLines.next), ...sayHalf(halves[1])), PAUSE_MS)
    }
    if (!isSpelled(after)) return
    clearTimeout(pause.current)
    if (after.misses === 0) onAnswer?.('right')
    onSolved?.()
    if ((await sayYes(word, board.current, 'cheer')) !== 'cut') onDone()
  }

  function hearAgain() {
    clearTimeout(pause.current)
    ask()
  }

  return (
    <div className="question">
      <HearButton onHear={hearAgain} unheard={unheard} disabled={spelled} />
      <div
        ref={board}
        className="board reading"
        data-beats={halves ? true : undefined}
        data-heard={heard || undefined}
        // One more than its letters, for the gap between its beats.
        style={halves && ({ '--count': word.text.length + 1 } as CSSProperties)}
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
              data-second={place === secondAt || undefined}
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
            key={tile}
            letters={letter}
            gone={spelling.landed.includes(tile)}
            bounced={tile === justMissed ? spelling.misses : 0}
            hinted={tile === litTile(spelling)}
            onChoose={() => void choose(tile)}
          />
        ))}
      </div>
      {unheard && onSkip && <NextButton onNext={onSkip} />}
    </div>
  )
}
