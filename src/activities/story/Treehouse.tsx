import { chapterCount, nextChapterLine, type ChapterBook } from '../../content/chapter-books'
import { lines } from '../../content/stories'
import { patterns } from '../../content'
import { showsWordBook, wordBookLines, wordsMadeLine } from '../../content/lines'
import { writingLines } from '../../content/writing'
import { gradeOf, type Story } from '../../content/story'
import type { Grade } from '../../content/types'
import { BackToWood } from '../../ui/BackToWood'
import { BookIcon, PencilIcon } from '../../ui/icons'
import { useTop } from '../../ui/useTop'
import { GradeButtons } from '../../wood/GradeButtons'
import { gradesOn } from '../../wood/grades'
import { arrange } from './arrange'
import { MadePicture } from './MadePicture'
import { TrueMark } from './TrueMark'
import { coverOf, faceIsAtRight, smallPictureOf, standIn, thingsOn } from './pictures'
import './story.css'

/** A book in chapters, as it stands among the stories. */
export interface BookOnShelf extends ChapterBook {
  /** The chapter to read next. Undefined once every one is read. */
  next: number | undefined
  /** True once the child has read some of it. */
  begun: boolean
  ready: boolean
}

interface Props {
  stories: readonly Story[]
  books: readonly BookOnShelf[]
  /** Ids of the stories the child has finished. */
  finished: readonly string[]
  /** Ids of the stories the child can read alone and has not read, in the order to offer them. */
  toRead: readonly string[]
  isReady: (story: Story) => boolean
  /** The grades "More stories" lists. Undefined lists every grade. */
  grades: readonly Grade[] | undefined
  onGrades: (grades: readonly Grade[] | undefined) => void
  onOpen: (book: { id: string }) => void
  /** How many words the child has made. */
  wordsMade: number
  onWords: () => void
  /** Undefined when there is nothing the child can write yet. */
  onOwnBook: (() => void) | undefined
  onLeave: () => void
}

/** Where stories live: a few to choose from, the shelf of ones already read, and all the others. Nothing is locked. */
export function Treehouse({ stories, books, finished, toRead, isReady, grades, onGrades, onOpen, wordsMade, onWords, onOwnBook, onLeave }: Props) {
  // The book the child comes from may have been scrolled.
  useTop()
  const isReadyBook = (book: Story | BookOnShelf) => ('chapters' in book ? book.ready : isReady(book))
  const { first, choices, onShelf, more } = arrange<Story | BookOnShelf>([...stories, ...books], finished, toRead, isReadyBook)
  const graded = [...stories, ...books].map((story) => ({ id: story.id, grade: gradeOf(story, patterns) }))
  const on = gradesOn(graded, grades)
  const listed = more.filter((story) => on.includes(gradeOf(story, patterns)))
  return (
    <main className="story treehouse">
      <BackToWood onLeave={onLeave} />
      <h1 className="visually-hidden">{lines.treehouse}</h1>
      <div className="own-books">
        {onOwnBook && (
          <button type="button" className="own-book-cover" onClick={onOwnBook}>
            <PencilIcon />
            <span className="own-book-title">{writingLines.title}</span>
          </button>
        )}
        {showsWordBook && (
          <button type="button" className="own-book-cover" onClick={onWords}>
            <BookIcon />
            <span>
              <span className="own-book-title">{wordBookLines.title}</span>
              {wordsMade > 0 && <span className="shelf-note">{wordsMadeLine(wordsMade)}</span>}
            </span>
          </button>
        )}
      </div>
      {first && (
        <section>
          <h2>
            {first === 'ready' ? lines.readyForYou : lines.withGrownUp}
            {first === 'with a grown-up' && <OwlAndChick />}
          </h2>
          <div className="shelf-row">
            {choices.map((story) => (
              <UnreadBook key={story.id} story={story} onOpen={onOpen} />
            ))}
          </div>
        </section>
      )}
      <section>
        <h2>{lines.shelf}</h2>
        <div className="shelf-row is-shelf">
          {onShelf.length === 0 && <p className="story-line">{lines.emptyShelf}</p>}
          {onShelf.map((story) => ('chapters' in story ? (
            <button key={story.id} type="button" className="shelf-book is-thick is-read" onClick={() => onOpen(story)}>
              <MadePicture className="shelf-cover" src={smallPictureOf(`${story.id}-${story.chapters.at(-1)!.pictures.at(-1)!.picture}`)} alt="">
                <span className="shelf-picture" />
              </MadePicture>
              <span className="shelf-title">{story.title}</span>
            </button>
          ) : (
            <button key={story.id} type="button" className={`shelf-book is-read${story.trueLine ? ' is-true' : ''}`} onClick={() => onOpen(story)}>
              <MadePicture className={`shelf-cover${faceIsAtRight(story) ? ' is-face-right' : ''}`} src={coverOf(story)} alt="">
                <span className="shelf-picture" aria-hidden="true">
                  {story.pages.flatMap(thingsOn).slice(0, 2).map(standIn).join('')}
                </span>
              </MadePicture>
              <TrueMark story={story} />
              <span className="shelf-title">{story.title}</span>
            </button>
          )))}
        </div>
      </section>
      {more.length > 0 && (
        <section className="more-stories">
          <div className="more-stories-top">
            <h2>{lines.moreStories}</h2>
            <GradeButtons patterns={graded} chosen={grades} onChoose={onGrades} />
          </div>
          <div className="shelf-row">
            {listed.length === 0 && <p className="story-line">{lines.noMoreStories}</p>}
            {listed.map((story) => (
              <UnreadBook key={story.id} story={story} onOpen={onOpen} withGrownUp={!isReadyBook(story)} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

/** It has no picture yet: the pictures come when the child has read it. */
function UnreadBook({ story, onOpen, withGrownUp = false }: { story: Story | BookOnShelf; onOpen: (book: { id: string }) => void; withGrownUp?: boolean }) {
  const book = 'chapters' in story ? story : undefined
  return (
    <button type="button" className={`shelf-book${book ? ` is-thick${book.begun ? ' is-begun' : ''}` : ''}${'trueLine' in story ? ' is-true' : ''}`} onClick={() => onOpen(story)}>
      {!('chapters' in story) && <TrueMark story={story} />}
      <span className="shelf-title">{story.title}</span>
      {book && <span className="shelf-note">{book.begun && book.next ? nextChapterLine(book.next) : chapterCount(book)}</span>}
      {withGrownUp && (
        <span className="shelf-note">
          <OwlAndChick />
          {lines.withGrownUp}
        </span>
      )}
    </button>
  )
}

/** STAND-IN for a grown-up and a child, as animals. */
function OwlAndChick() {
  return (
    <span className="shelf-people" aria-hidden="true">
      <span>🦉</span>
      <span>🐥</span>
    </span>
  )
}
