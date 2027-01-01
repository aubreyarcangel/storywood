import { useEffect, useLayoutEffect, useState } from 'react'
import type { Route } from '../../app/route'
import { patterns } from '../../content'
import { showsWriting } from '../../content/writing'
import { hasMet, type ReadingRecord } from '../../record'
import type { ActivityProps } from '../types'
import { MyBook } from './MyBook'
import { OnePage } from './OnePage'
import { booksOf, PAGES_IN_A_BOOK, scenesFor } from './pages'
import { PageToPrint } from './PageToPrint'
import { WritePage } from './WritePage'
import '../sentence/sentence.css'
import './writing.css'

/** Where in the writing the child is. */
export type WritingRoute = Extract<Route, { place: 'my-book' | 'write' | 'page' | 'page-to-print' }>

export const isWriting = (route: Route): route is WritingRoute => ['my-book', 'write', 'page', 'page-to-print'].includes(route.place)

interface Props extends Pick<ActivityProps, 'record' | 'report'> {
  route: WritingRoute
  go: (route: Route) => void
  /** Goes there so that Back does not return here. */
  goInstead: (route: Route) => void
}

const scenesToWrite = (record: ReadingRecord) => scenesFor(new Set(patterns.map(({ id }) => id).filter((id) => hasMet(record, id))))

/** Whether the treehouse has the child's own book: once they can write a page, or have written one. */
export const hasOwnBook = (record: ReadingRecord): boolean =>
  showsWriting && (booksOf(record.pagesWritten ?? []).length > 0 || scenesToWrite(record).length > 0)

/** The child's own book, the page being written, one page of the book, and that page on paper. */
export function Writing({ record, report, route, go, goInstead }: Props) {
  const books = booksOf(record.pagesWritten ?? [])
  const scenes = scenesToWrite(record)
  const open = 'id' in route ? books.flat().find(({ id }) => id === route.id) : undefined
  // The book opens where the child left it, at the page they looked at.
  const [lookedAt, setLookedAt] = useState<string>()
  useLayoutEffect(() => void scrollTo(0, 0), [route.place])

  // An empty book has nothing to show, so it opens at its first page. A page that is not here any more leads back to the book.
  const instead: Route | undefined =
    books.length === 0 && scenes.length === 0 ? { place: 'treehouse' }
    : route.place === 'my-book' && books.length === 0 ? { place: 'write' }
    : (route.place === 'write' && scenes.length === 0) || ('id' in route && !open) ? { place: 'my-book' }
    : undefined
  const toPlace = instead?.place
  useEffect(() => {
    if (toPlace) goInstead({ place: toPlace } as Route)
  }, [toPlace, goInstead])
  if (instead) return null

  const toBook = () => go({ place: 'my-book' })
  if (route.place === 'write') return <NewPage inBook={books} scenes={scenes} report={report} go={go} />
  if (route.place === 'page' && open) return <OnePage key={open.id} page={open} onPrint={() => go({ place: 'page-to-print', id: open.id })} onBack={toBook} />
  if (route.place === 'page-to-print' && open) return <PageToPrint key={open.id} page={open} onBack={toBook} />
  return (
    <MyBook
      books={books}
      onWrite={
        scenes.length > 0
          ? () => {
              setLookedAt(undefined)
              go({ place: 'write' })
            }
          : undefined
      }
      lookedAt={lookedAt}
      onOpen={(id) => {
        setLookedAt(id)
        go({ place: 'page', id })
      }}
      onLeave={() => go({ place: 'treehouse' })}
    />
  )
}

/** The book as it was when the page was begun, so that finishing the page changes nothing on the screen. */
function NewPage({ inBook, scenes, report, go }: { inBook: ReturnType<typeof booksOf>; scenes: ReturnType<typeof scenesFor> } & Pick<Props, 'report' | 'go'>) {
  const [begun] = useState(() => {
    const last = inBook.at(-1) ?? []
    return { isFirst: inBook.length === 0, used: last.length < PAGES_IN_A_BOOK ? last.map(({ scene }) => scene) : [] }
  })
  return (
    <WritePage
      scenes={scenes}
      used={begun.used}
      back={begun.isFirst ? 'treehouse' : 'book'}
      onWritten={({ who, relation, place }, id) => report({ type: 'page written', page: { id, who: who.id, relation, place: place.id } })}
      onBook={() => go({ place: 'my-book' })}
      onLeave={() => go({ place: begun.isFirst ? 'treehouse' : 'my-book' })}
    />
  )
}
