import { useState, type CSSProperties, type Ref } from 'react'
import type { TwoMoveWord } from '../../content/types'
import { Tile } from '../../ui/Tile'
import { hush } from '../../voice/voice'
import { textMove } from './chainMove'
import { endingOf, letterOf, tryMove, type Miss } from './twoMoves'

interface Props {
  move: TwoMoveWord
  /** The tiles, in the order they lie. They must not change while the child is choosing. */
  tiles: readonly string[]
  /** False until the child has heard what to make. Nothing can be moved before that. */
  heard: boolean
  /** From `usePrompt`. */
  retry: (() => void) | undefined
  /** In the lesson, where the next tile is always lit. */
  shown?: boolean
  onMiss: (why: Miss) => void
  onChanged?: () => void
  onMade: () => void
  board?: Ref<HTMLDivElement>
}

/** A board where the word changes first, and then its ending goes on. */
export function TwoMoves({ move, tiles, heard, retry, shown = false, onMiss, onChanged, onMade, board }: Props) {
  // A word that does not change is ready for its ending from the start.
  const [changed, setChanged] = useState(move.spare !== undefined)
  const [made, setMade] = useState(false)
  /** Counted again after the change, so that help with the first move does not go on into the second. */
  const [misses, setMisses] = useState(0)
  const [early, setEarly] = useState<string | null>(null)
  const [wrong, setWrong] = useState<readonly string[]>([])

  function choose(tile: string) {
    if (!heard || made || wrong.includes(tile)) return
    const does = tryMove(move, changed, tile)
    if (does === 'changes') {
      // What to do first is done, and would now ask for one more p.
      hush()
      onChanged?.()
      setChanged(true)
      setMisses(0)
      setEarly(null)
    } else if (does === 'makes') {
      setMade(true)
      onMade()
    } else {
      setMisses(misses + 1)
      if (does === 'early') setEarly(tile)
      else setWrong([...wrong, tile])
      onMiss(does)
    }
  }

  const { from, between, word } = move
  const [letter, ending] = [letterOf(move), endingOf(move)]
  const standing = changed ? between : from.text
  const { at, out } = textMove(standing, changed ? word.text : between)
  const next = made ? undefined : changed ? ending : letter
  // For the size of the letters, the same from start to finish. The ending's share a place, so they sit closer together.
  const size = { '--count': word.text.length - Math.floor(ending.length / 2) } as CSSProperties
  const letterAt = (place: number) => (
    <span className="board-letter" key={place}>
      {standing[place]}
    </span>
  )
  const places = [...standing].map((_, place) => place)

  return (
    <>
      <div
        ref={board}
        className="board reading"
        data-drop
        data-counted
        data-two-moves
        data-does={shown ? 'put' : undefined}
        data-made={(made && !shown) || undefined}
        role="img"
        aria-label={made ? word.text : standing}
        style={size}
      >
        {places.slice(0, at).map(letterAt)}
        <span className="board-letter slot" key={`slot-${at}`} data-filled={made || undefined} data-next={!made || undefined}>
          {made ? ending : standing.slice(at, at + out)}
        </span>
        {places.slice(at + out).map(letterAt)}
      </div>
      <div className="tray">
        {tiles.map((tile) => (
          <Tile
            key={tile}
            letters={tile}
            ready={heard}
            retry={retry}
            gone={(changed && !move.spare && tile === letter) || (made && tile === ending)}
            bounced={tile === early ? misses : 0}
            wrong={wrong.includes(tile)}
            hinted={heard && tile === next && (shown || misses > 0)}
            onChoose={() => choose(tile)}
          />
        ))}
      </div>
    </>
  )
}
