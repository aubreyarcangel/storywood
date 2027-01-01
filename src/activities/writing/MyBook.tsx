import { useEffect, useRef } from 'react'
import { writingLines } from '../../content/writing'
import { lines as storyLines } from '../../content/stories'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { ScenePicture } from '../sentence/ScenePicture'
import { sillyPicture } from '../sentence/silly'
import { PAGES_IN_A_BOOK, textOf, type PageInBook } from './pages'

interface Props {
  /** Oldest first. The last is the one being written. */
  books: readonly (readonly PageInBook[])[]
  /** Undefined when there is nothing the child can write. */
  onWrite: (() => void) | undefined
  /** The page to open the book at. Without one, it opens at the top. */
  lookedAt: string | undefined
  onOpen: (id: string) => void
  onLeave: () => void
}

/** Every page the child wrote, four to a book, with the newest book on top. */
export function MyBook({ books, onWrite, lookedAt, onOpen, onLeave }: Props) {
  const book = useRef<HTMLElement>(null)
  useEffect(() => {
    if (lookedAt) book.current?.querySelector(`[data-page="${CSS.escape(lookedAt)}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [lookedAt])
  const [newest = [], ...older] = [...books].reverse()
  return (
    <main ref={book} className="writing my-book">
      <ClearingBehind clearing="short-vowels" />
      <BackToWood onLeave={onLeave} name={storyLines.treehouse} />
      <h1 className="sign">{writingLines.title}</h1>
      <Leaves pages={newest} onOpen={onOpen} />
      {onWrite && (
        <button type="button" className="big-button" onClick={onWrite}>
          {newest.length === PAGES_IN_A_BOOK ? writingLines.newBook : writingLines.another}
        </button>
      )}
      {older.map((pages) => (
        <Leaves key={pages[0]!.id} pages={pages} onOpen={onOpen} />
      ))}
    </main>
  )
}

function Leaves({ pages, onOpen }: { pages: readonly PageInBook[]; onOpen: (id: string) => void }) {
  return (
    <ul className="leaves">
      {pages.map(({ id, scene }) => (
        <li key={id}>
          <button type="button" className="leaf reading" data-page={id} onClick={() => onOpen(id)}>
            <span className="leaf-picture">
              <ScenePicture picture={sillyPicture(scene)} />
            </span>
            <span>{textOf(scene)}</span>
          </button>
        </li>
      ))}
      {Array.from({ length: PAGES_IN_A_BOOK - pages.length }, (_, i) => (
        <li key={i} className="leaf is-empty" aria-hidden="true" />
      ))}
    </ul>
  )
}
