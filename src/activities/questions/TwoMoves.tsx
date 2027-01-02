import { useRef, useState, type CSSProperties, type Ref } from 'react'
import type { TwoMoves as Content, TwoMoveWord } from '../../content/types'
import { OffPlace } from '../../ui/OffPlace'
import { Tile } from '../../ui/Tile'
import { hush } from '../../voice/voice'
import { comesOffAt, endingOf, letterOf, onlyDoubles, putsIn, swapsAt, tryMove, tryTaking, type Miss } from './twoMoves'

interface Props {
  move: TwoMoveWord
  /** The tiles, in the order they lie. They must not change while the child is choosing. */
  tiles: readonly string[]
  content: Content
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
export function TwoMoves({ move, tiles, content, heard, retry, shown = false, onMiss, onChanged, onMade, board }: Props) {
  // A word that does not change is ready for its ending from the start.
  const [changed, setChanged] = useState(!move.changes)
  /** The same at once: a letter and an ending that both waited for the voice count one right after the other. */
  const changedNow = useRef(changed)
  /** Set while a letter that had to stay goes back. An ending that waited with it goes back too, or its praise would cut off the reason. */
  const wentBack = useRef(false)
  const [made, setMade] = useState(false)
  /** Counted again after the change, so that help with the first move does not go on into the second. */
  const [misses, setMisses] = useState(0)
  const [early, setEarly] = useState<string | null>(null)
  const [wrong, setWrong] = useState<readonly string[]>([])
  /** The places of letters that were tried and stay in the word. */
  const [stays, setStays] = useState<readonly number[]>([])

  /** `tile` is one from under the board, or the place of a letter on it. */
  function choose(tile: string | number) {
    if (!heard || made || wentBack.current) return
    const does = typeof tile === 'number' ? tryTaking(move, tile) : tryMove(move, changedNow.current, tile)
    if (does === 'changes') {
      // What to do first is done, and would now ask for one more p.
      hush()
      onChanged?.()
      changedNow.current = true
      setChanged(true)
      setMisses(0)
      setEarly(null)
    } else if (does === 'makes') {
      setMade(true)
      onMade()
    } else {
      setMisses(misses + 1)
      // Only the one just tried wobbles.
      setEarly(does === 'early' && typeof tile === 'string' ? tile : null)
      if (typeof tile === 'number' || tile === letterOf(move)) {
        wentBack.current = true
        setTimeout(() => (wentBack.current = false))
      }
      if (typeof tile === 'number') setStays((before) => [...before, tile])
      else if (does !== 'early') setWrong((before) => [...before, tile])
      onMiss(does)
    }
  }

  const { from, between, word } = move
  const [letter, ending] = [putsIn(move), endingOf(move)]
  const takes = content.takes ?? false
  const standing = changed ? between : from.text
  const next = made ? undefined : changed ? ending : letter
  const helps = shown || misses > 0
  const off = comesOffAt(move)
  // The y that turns into i is lit only where the child is helped, because a word that keeps its y looks the same until then.
  const swaps = !changed && helps ? swapsAt(move) : undefined
  const slotIsNext = !made && (onlyDoubles(content) || (helps && (changed || (letter !== undefined && swaps === undefined))))
  // In the lesson only the one that comes off is loose. In a question all of them are, in a word that does not change too, or that would give it away.
  const isLoose = (place: number) => takes && !made && (move.changes ? !changed && (!shown || place === off) : true)
  // For the size of the letters, the same from start to finish. The ending's share a place, so they sit closer together.
  const size = { '--count': Math.max(word.text.length - Math.floor(ending.length / 2), from.text.length + 1) } as CSSProperties
  const letterAt = (place: number) =>
    isLoose(place) ? (
      <span className="lifts" key={place}>
        <Tile
          letters={standing[place]!}
          ready={heard}
          retry={retry}
          comesOff
          wrong={stays.includes(place)}
          hinted={heard && helps && !changed && place === off}
          onChoose={() => choose(place)}
        />
        {/* Shows while the tile is off the board, so that the letters left behind never read as another word. */}
        <span className="board-letter slot print" aria-hidden="true">
          {standing[place]}
        </span>
      </span>
    ) : (
      <span className="board-letter" data-next={place === swaps || undefined} key={place}>
        {standing[place]}
      </span>
    )
  const places = [...standing].map((_, place) => place)

  return (
    <>
      <div
        ref={board}
        className={takes ? 'board reading takes' : 'board reading'}
        data-drop
        data-counted
        data-two-moves
        data-does={shown ? 'put' : undefined}
        data-made={(made && !shown) || undefined}
        role={takes && !made ? 'group' : 'img'}
        aria-label={made ? word.text : standing}
        style={size}
      >
        {places.map(letterAt)}
        <span className="board-letter slot" key="ending" data-filled={made || undefined} data-next={slotIsNext || undefined}>
          {made ? ending : ''}
        </span>
      </div>
      <div className="tray">
        {takes && !(shown && off === undefined) && <OffPlace room={shown && off !== undefined ? from.text[off] : undefined} holds={changed && off !== undefined ? from.text[off] : undefined} next={shown && !changed && heard} />}
        {tiles.map((tile) => (
          <Tile
            key={tile}
            letters={tile}
            changes={tile === letterOf(move)}
            ready={heard}
            retry={retry}
            gone={(changed && move.changes && tile === letter) || (made && tile === ending)}
            bounced={tile === early ? misses : 0}
            wrong={wrong.includes(tile)}
            hinted={heard && tile === next && helps}
            onChoose={() => choose(tile)}
          />
        ))}
      </div>
    </>
  )
}
