import { type CSSProperties, type Ref } from 'react'
import type { SqueezedWord } from '../../content/types'
import { Tile } from '../../ui/Tile'

interface Props {
  squeezed: SqueezedWord
  /** The letters are out: the little mark stands in their place, and the two words have closed up. */
  made: boolean
  /** The places of letters that were tried and stay in the word. */
  wrong: readonly number[]
  /** False until the child has heard what to do. */
  heard: boolean
  /** From `usePrompt`. */
  retry: (() => void) | undefined
  /** Shows which letters come out. */
  hinted: boolean
  /** A letter was dragged off the board, or tapped. */
  onChoose: (place: number) => void
  ref?: Ref<HTMLDivElement>
}

/**
 * Two words side by side. The first is only read, and stays as it is. Every letter of the second can come off. If those of the first could
 * too, *is not* would show another word without its *i*. Letters that come out together share a tile, because *will* without its *w* is
 * another word as well.
 */
export function SqueezeBoard({ squeezed: { word, from, out, outAt }, made, wrong, heard, retry, hinted, onChoose, ref }: Props) {
  const [first, second] = from
  const start = first.text.length
  // Each tile has the place in `word` of what is there afterwards.
  const tiles = [...second.text.slice(0, outAt - start), out, ...second.text.slice(outAt - start + out.length)]

  return (
    <div
      ref={ref}
      className="board reading squeezes"
      data-drop
      data-made={made || undefined}
      role="group"
      aria-label={made ? word.text : `${first.text} ${second.text}`}
      // The room between the words takes about as much as a letter, and letters that share a tile sit close together.
      style={{ '--count': word.text.length + 1 + (out.length - 1) / 2 } as CSSProperties}
    >
      {[...first.text].map((letter, at) => (
        <span className="board-letter" key={at}>
          {letter}
        </span>
      ))}
      <span className="between-words" />
      {tiles.map((letters, i) => {
        const at = start + i
        if (!made) return <Tile key={at} letters={letters} ready={heard} retry={retry} comesOff wrong={wrong.includes(at)} hinted={hinted && at === outAt} onChoose={() => onChoose(at)} />
        return (
          <span className="board-letter" key={at} data-lit={at === outAt || undefined}>
            {word.text[at]}
          </span>
        )
      })}
    </div>
  )
}
