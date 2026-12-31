import { useEffect, type CSSProperties, type ReactNode } from 'react'
import type { Route } from '../../app/route'
import { inKindOrder, patterns, wordsIn } from '../../content'
import { wordBookLines } from '../../content/lines'
import type { Pattern } from '../../content/types'
import { viewPattern, wordsMade, type Day, type ReadingRecord } from '../../record'
import { BackToWood } from '../../ui/BackToWood'
import { ClearingBehind } from '../../ui/ClearingBehind'
import { WordCount } from '../../ui/WordCount'
import { BookIcon, NextIcon } from '../../ui/icons'
import { SoundedWord } from '../../ui/SoundedWord'
import { creatureTop, NestArt, TileArt } from '../../wood/pictures'
import { pagesOf } from './pages'
import './word-book.css'

interface Props {
  record: ReadingRecord
  today: Day
  /** The pattern whose page is open. Without one, every page shows. */
  id: string | undefined
  go: (route: Route) => void
}

/** Every word a child has made, on a page for each pattern they have met, whatever grades the wood shows. */
export function WordBook({ record, today, id, go }: Props) {
  const pages = pagesOf(record)
  const at = pages.findIndex((pattern) => pattern.id === id)
  const open = pages[at]
  const turnTo = (pattern: Pattern) => go({ place: 'words', id: pattern.id })
  useEffect(() => void scrollTo(0, 0), [id])

  return (
    <main className="word-book">
      <ClearingBehind clearing={(open ?? pages[0] ?? patterns[0]!).clearing} />
      {/* To the clearing, as from the lesson, because that is where a new creature is seen to hatch. */}
      <BackToWood onLeave={() => go(open ? { place: 'clearing', id: open.clearing } : { place: 'wood' })} />
      {open ? (
        <Page pattern={open} record={record} today={today}>
          <TurnButton turns="back" to={pages[at - 1]} onTurn={turnTo} />
          <button type="button" className="round-button" aria-label={wordBookLines.allPages} onClick={() => go({ place: 'words' })}>
            <BookIcon />
          </button>
          <TurnButton turns="next" to={pages[at + 1]} onTurn={turnTo} />
        </Page>
      ) : (
        <>
          <h1 className="sign">{wordBookLines.title}</h1>
          {pages.length === 0 && <p className="sign">{wordBookLines.empty}</p>}
          <ul className="word-pages">
            {pages.map((pattern) => (
              <li key={pattern.id}>
                <button type="button" className="word-page-card" onClick={() => turnTo(pattern)}>
                  <Creature pattern={pattern} record={record} today={today} />
                  <WordCount pattern={pattern.id} record={record} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

interface PageProps {
  pattern: Pattern
  record: ReadingRecord
  today: Day
  children: ReactNode
}

/** One pattern's words, in the order they were made, so that they keep their places when another joins them. */
function Page({ pattern, record, today, children }: PageProps) {
  const words = new Map(wordsIn(pattern.id).map((word) => [word.text, word]))
  const made = inKindOrder(wordsMade(record).filter((text) => words.has(text))).map((text) => words.get(text)!)
  return (
    <>
      <header className="word-page-top">
        <h1 className="visually-hidden">{pattern.spokenName}</h1>
        <Creature pattern={pattern} record={record} today={today} />
        <p className="sign">
          <WordCount pattern={pattern.id} record={record} />
        </p>
      </header>
      <ul className="word-page" style={{ '--longest': Math.max(...made.map(({ text }) => text.length)) } as CSSProperties}>
        {made.map((word) => (
          <li key={word.text}>
            <SoundedWord word={word} lit={pattern} />
          </li>
        ))}
      </ul>
      <nav className="word-turns">{children}</nav>
    </>
  )
}

function TurnButton({ turns, to, onTurn }: { turns: 'back' | 'next'; to: Pattern | undefined; onTurn: (pattern: Pattern) => void }) {
  return (
    <button type="button" className="round-button" data-turns={turns} data-showing={to?.id} aria-label={wordBookLines[turns]} disabled={!to} onClick={() => to && onTurn(to)}>
      <NextIcon />
    </button>
  )
}

/** The pattern's nest and tile, as they are in the wood, so that a child who cannot read the tile knows the page. */
function Creature({ pattern, record, today }: Omit<PageProps, 'children'>) {
  const { creature, flowers } = viewPattern(record, pattern.id, today)
  // A tall creature, such as the mule, keeps its ears.
  const top = Math.max(150, Math.ceil(creatureTop(pattern.id, creature)) + 4)
  return (
    <svg className="word-creature" viewBox={`-110 ${-top} 220 ${top + 130}`} role="img" aria-label={pattern.spokenName}>
      <NestArt pattern={pattern.id} stage={creature} flowers={flowers} />
      <g transform="translate(0 44)">
        <TileArt label={pattern.label} />
      </g>
    </svg>
  )
}
