import { useRef, useState, type CSSProperties } from 'react'
import { beatLines, emptySpace, line } from '../../content/lines'
import { beatStarts, halvesToSpell } from '../../content/split'
import type { Pattern, SpellingWord } from '../../content/types'
import { HearButton } from '../../ui/HearButton'
import { NextButton } from '../../ui/NextButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { soundsOf } from '../../ui/useSoundOut'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { sayHalf, soundsOfHalf } from './half'
import { sayYes } from './sayYes'
import { isSpelled, litTile, startSpelling, tryTile } from './spelling'
import type { QuestionProps } from './types'
import { whyNot, whyNotEver } from './whyNot'

interface Props extends QuestionProps {
  spelling: SpellingWord
  /** The pattern being taught. Without one, a wrong tile gets no reason. */
  pattern?: Pattern
}

/** Between the last letter of a beat and the voice asking for the next one. */
const PAUSE_MS = 300

/** Hear a word, and build it from wooden letters. A long word that the lesson takes apart is asked for one beat at a time. */
export function SpellingQuestion({ spelling: { word, tiles, sentence }, pattern, onAnswer, onSolved, onDone, onSkip }: Props) {
  const halves = pattern && halvesToSpell(word, pattern)
  const secondAt = halves?.[1].from
  const [spelling, setSpelling] = useState(() => startSpelling(word.text, tiles, secondAt === undefined ? beatStarts(word) : [secondAt]))
  const [justMissed, setJustMissed] = useState<number | null>(null)
  /** The help being said, by its number, or 0 when there is none. */
  const helping = useRef(0)
  const ruleSaid = useRef(false)
  const board = useRef<HTMLDivElement>(null)
  const spelled = isSpelled(spelling)
  const onSecond = secondAt !== undefined && spelling.landed.length >= secondAt
  const half = halves?.[onSecond ? 1 : 0]
  const askHalf = half ? [sayLine(onSecond ? beatLines.next : beatLines.first), ...sayHalf(half)] : []
  const { heard, unheard, ask, retry, sayLater, dropLater } = usePrompt([sayLine(line('spellAsk', word)), ...(sentence ? [sayLine(sentence)] : [])], spelled, undefined, askHalf)
  useReady([sayLine(line('yes', word)), sayLine(line('listen')), ...(halves ? [sayLine(beatLines.next), ...sayHalf(halves[1])] : []), ...(pattern ? whyNotEver(pattern, tiles) : []), ...soundsOf(word)])

  async function choose(tile: number) {
    if (!heard || spelled) return
    const after = tryTile(spelling, tile)
    setSpelling(after)
    if (after.misses > spelling.misses) {
      dropLater()
      setJustMissed(tile)
      if (after.misses === 1) onAnswer?.('missed')
      const at = spelling.landed.length
      const tried = tiles[tile]!
      const why = pattern ? whyNot({ pattern, word, at, tried, comesLater: word.text.includes(tried, at + 1), first: !ruleSaid.current, byBeats: !!halves }) : []
      if (why.some((one) => 'text' in one && one.text === pattern?.teaching?.hint)) ruleSaid.current = true
      const mine = after.misses
      helping.current = mine
      await say(...why, sayLine(line('listen')), ...(half ? soundsOfHalf(half) : soundsOf(word)))
      // Help with the next miss may have cut it short.
      if (helping.current === mine) helping.current = 0
      return
    }
    setJustMissed(null)
    // Help for a letter that is there now would send the child looking for another.
    if (helping.current) {
      hush()
      // The miss may have cut the beat's own name short, so it is said again.
      if (half) sayLater(sayHalf(half), PAUSE_MS)
    }
    helping.current = 0
    if (halves && after.landed.length === secondAt) {
      sayLater([sayLine(beatLines.next), ...sayHalf(halves[1])], PAUSE_MS)
    }
    if (!isSpelled(after)) return
    dropLater()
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
        data-beats={halves ? true : undefined}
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
            ready={heard}
            retry={retry}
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
