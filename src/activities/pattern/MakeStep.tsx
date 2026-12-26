import { useEffect, useState, type CSSProperties } from 'react'
import type { Make, Pattern, Word } from '../../content/types'
import { partsTaught } from '../../content/uses'
import { HearButton } from '../../ui/HearButton'
import { Tile } from '../../ui/Tile'
import { usePrompt } from '../../ui/usePrompt'
import { useReady } from '../../ui/useReady'
import { makeTurns, type Turn } from './makeTurns'

interface Props {
  pattern: Pattern
  makes: readonly Make[]
  onMade: (word: Word) => void
  onDone: () => void
}

/** The child makes the change that the lesson is about, and hears what it does. There is no wrong answer here. */
export function MakeStep({ pattern, makes, onMade, onDone }: Props) {
  const [turns] = useState(() => makeTurns(makes, pattern))
  const [at, setAt] = useState(0)
  const turn = turns[at]
  useReady(turns[at + 1]?.says ?? [])
  if (!turn) return null
  function finishTurn({ does, make }: Turn) {
    if (does === 'put') onMade(make.word)
    if (at + 1 < turns.length) setAt(at + 1)
    else onDone()
  }
  return <TurnScreen key={at} turn={turn} lit={pattern} onDone={() => finishTurn(turn)} />
}

function TurnScreen({ turn: { make, does, says }, lit, onDone }: { turn: Turn; lit: Pattern; onDone: () => void }) {
  const onlyListens = does === 'listen'
  // Asked again after the iPad was locked, until the child has done it. The next turn is a new screen.
  const { heard, unheard, ask } = usePrompt(says, onlyListens ? undefined : false)
  useEffect(() => {
    if (heard && onlyListens) onDone()
    // Once, when it has been heard. `onDone` is new each time this renders.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [heard, onlyListens])

  const { word, letters, at } = make
  const end = at + letters.length
  const litAt = new Set(partsTaught(word, lit).flatMap((part) => word.parts[part]!.at))
  const tile = <Tile letters={letters} hinted={heard} comesOff={does === 'take'} onChoose={() => heard && onDone()} />
  const letterAt = (place: number) => (
    <span className="board-letter" key={place} data-lit={(onlyListens && litAt.has(place)) || undefined}>
      {word.text[place]}
    </span>
  )
  const places = [...word.text].map((_, place) => place)
  const before = make.from?.text ?? word.text.slice(0, at) + word.text.slice(end)
  // For the size of the letters. The ones that share a tile sit closer together than letters on their own.
  const size = { '--count': word.text.length - Math.floor(letters.length / 2) } as CSSProperties

  return (
    <div className="question">
      <HearButton onHear={ask} unheard={unheard} />
      <div
        className="board reading"
        data-drop
        data-does={does}
        style={does === 'take' ? size : undefined}
        role="group"
        aria-label={does === 'put' ? before : word.text}
      >
        {places.slice(0, at).map(letterAt)}
        {does === 'put' && <span className="board-letter slot" data-next />}
        {does === 'take' && tile}
        {onlyListens && places.slice(at, end).map(letterAt)}
        {places.slice(end).map(letterAt)}
      </div>
      <div className="tray">{does === 'put' && tile}</div>
    </div>
  )
}
