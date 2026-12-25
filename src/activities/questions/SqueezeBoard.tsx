import { type CSSProperties, type Ref } from 'react'
import type { SqueezedWord } from '../../content/types'
import { Tile } from '../../ui/Tile'

interface Props {
  squeezed: SqueezedWord
  /** The letter is out: the little mark stands in its place, and the two words have closed up. */
  made: boolean
  /** The places of letters that were tried and stay in the word. */
  wrong: readonly number[]
  /** Shows which letter comes out. */
  hinted: boolean
  /** A letter was dragged off the board, or tapped. */
  onChoose: (place: number) => void
  ref?: Ref<HTMLDivElement>
}

/** Two words side by side. Every letter can come off, so nothing but the words says which one does. */
export function SqueezeBoard({ squeezed: { word, from, outAt }, made, wrong, hinted, onChoose, ref }: Props) {
  const [first, second] = from
  const letters = [...first.text + second.text]
  const place = (at: number) =>
    made ? (
      <span className="board-letter" key={at} data-lit={at === outAt || undefined}>
        {word.text[at]}
      </span>
    ) : (
      <Tile key={at} letters={letters[at]!} comesOff wrong={wrong.includes(at)} hinted={hinted && at === outAt} onChoose={() => onChoose(at)} />
    )
  const places = letters.map((_, at) => at)

  return (
    <div
      ref={ref}
      className="board reading squeezes"
      data-drop
      data-made={made || undefined}
      role="group"
      aria-label={made ? word.text : `${first.text} ${second.text}`}
      // The room between the words takes about as much as a letter.
      style={{ '--count': letters.length + 1 } as CSSProperties}
    >
      {places.slice(0, first.text.length).map(place)}
      <span className="between-words" />
      {places.slice(first.text.length).map(place)}
    </div>
  )
}
