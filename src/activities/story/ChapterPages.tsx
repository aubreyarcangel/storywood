import { type ReactNode, useEffect, useSyncExternalStore } from 'react'
import { chapterName, readNextLine, youReadLine } from '../../content/chapter-books'
import { lines } from '../../content/stories'
import type { ChapterParts, Story } from '../../content/story'
import { HearIcon } from '../../ui/icons'
import { sayLine } from '../../voice/speech'
import { hush, say } from '../../voice/voice'
import { leavesOf, spreadAt, spreadsOf } from './leaves'
import { MadePicture } from './MadePicture'
import { pictureOf } from './pictures'
import { StoryText } from './StoryText'

const wide = matchMedia('(min-width: 46.01rem)')
const subscribe = (onChange: () => void) => {
  wide.addEventListener('change', onChange)
  return () => wide.removeEventListener('change', onChange)
}

/** What comes above a chapter's first words. */
export const ChapterTitle = ({ title, chapter }: { title: string; chapter: ChapterParts }) => (
  <>
    <span className="chapter-number">{chapterName(chapter.number)}</span>
    {title}
  </>
)

/** A chapter to read: two pages side by side, or one on a phone. `at` is a page and not a screen, so the place is kept when the device is turned. */
export function ChapterText({ story, chapter, at, onSoundOut, onReadFrom }: { story: Story; chapter: ChapterParts; at: number; onSoundOut: (word: string) => void; onReadFrom: (page: number) => void }) {
  const across = useSyncExternalStore(subscribe, () => wide.matches) ? 2 : 1
  const spreads = spreadsOf(leavesOf(story.pages.length, across), across)
  const open = spreadAt(spreads, at)
  useEffect(() => hush, [open])
  useEffect(() => void scrollTo(0, 0), [open])
  const turnTo = (spread: number) => onReadFrom(spreads[spread]?.[0]?.page ?? story.pages.length)
  return (
    <section className={`story-book chapter-text${across === 2 ? ' is-spread' : ''}`} aria-label={story.title}>
      {spreads[open]!.map(({ page, show }) => (
        <div key={`${page} ${show}`} className={`story-leaf${show === 'title' ? ' is-title' : ''}`}>
          {show !== 'text' && (
            <h1 className="chapter-title">
              <ChapterTitle title={story.title} chapter={chapter} />
            </h1>
          )}
          {show !== 'title' && <StoryText text={story.pages[page]!.text} onSoundOut={onSoundOut} />}
        </div>
      ))}
      <Turning at={open} of={spreads.length} onLast={lines.finishedReading} showing={`reading ${open}`} onTurn={(by) => turnTo(open + by)} />
    </section>
  )
}

/** A chapter's pictures, each with a line from it. */
export function ChapterPictures({ story, chapter, at, nextOnLast, onSoundOut, onTurn }: { story: Story; chapter: ChapterParts; at: number; nextOnLast: string; onSoundOut: (word: string) => void; onTurn: (by: 1 | -1) => void }) {
  useEffect(() => hush, [at])
  useEffect(() => void scrollTo(0, 0), [at])
  const upNext = chapter.pictures[at + 1]
  useEffect(() => {
    const next = upNext && pictureOf(upNext.name)
    if (next) new Image().src = next
  }, [upNext])
  const picture = chapter.pictures[at]
  if (!picture) return null
  const showing = `pictures ${at}`
  return (
    <section className="story-book shows-pictures chapter-pictures" aria-label={story.title}>
      <div className="story-leaf is-picture">
        {/* The line beside it says what it shows. Where it does not load, the line is still there. */}
        <MadePicture key={at} className="story-scene" src={pictureOf(picture.name)} alt={picture.line}>
          <div className="story-frame" />
        </MadePicture>
      </div>
      <div className="story-leaf is-words">
        <StoryText key={picture.line} text={picture.line} onSoundOut={onSoundOut} />
        <button type="button" className="story-button is-small" data-showing={showing} onClick={() => void say(sayLine(picture.line))}>
          <HearIcon /> {lines.hearPage}
        </button>
      </div>
      <Turning at={at} of={chapter.pictures.length} onLast={nextOnLast} showing={showing} onTurn={onTurn} />
    </section>
  )
}

/** These buttons stay when the page turns, so `showing` tells `doubleTaps.ts` that what they do has changed. */
function Turning({ at, of, onLast, showing, onTurn }: { at: number; of: number; onLast: string; showing: string; onTurn: (by: 1 | -1) => void }) {
  return (
    <nav className="story-turn">
      <button type="button" className="story-button" disabled={at === 0} data-showing={showing} onClick={() => onTurn(-1)}>
        {lines.back}
      </button>
      <span className="story-place">{lines.pageOf.replace('{page}', String(at + 1)).replace('{pages}', String(of))}</span>
      <button type="button" className="story-button is-main" data-showing={showing} onClick={() => onTurn(1)}>
        {at === of - 1 ? onLast : lines.next}
      </button>
    </nav>
  )
}

export interface AfterChapter {
  /** True when this chapter ends the book, and every chapter is read. */
  bookIsRead: boolean
  /** The chapter to go on with. None after the last. */
  next: number | undefined
  onNext: () => void
}

export function ChapterDone({ chapter, after, children, onTreehouse }: { chapter: ChapterParts; after: AfterChapter; children: ReactNode; onTreehouse: () => void }) {
  const { bookIsRead, next, onNext } = after
  const said = bookIsRead ? lines.onTheShelf : youReadLine(chapter.number)
  useEffect(() => {
    void say(sayLine(said))
    return hush
  }, [said])
  return (
    <section className="story-done">
      <h1 className="story-title">{bookIsRead ? chapter.bookTitle : said}</h1>
      {bookIsRead && <p className="story-line">{said}</p>}
      {children}
      <div className="story-actions">
        {next !== undefined && (
          <button type="button" className="story-button is-main" onClick={onNext}>
            {readNextLine(next)}
          </button>
        )}
        <button type="button" className="story-button is-main" onClick={onTreehouse}>
          {lines.leave}
        </button>
      </div>
    </section>
  )
}
