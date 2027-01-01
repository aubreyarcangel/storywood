import { useEffect } from 'react'
import { chapterLines, chapterName, type ChapterBook, type ChapterStory } from '../../content/chapter-books'
import { lines } from '../../content/stories'
import { BackToWood } from '../../ui/BackToWood'
import { MadePicture } from './MadePicture'
import { smallPictureOf } from './pictures'
import './story.css'

interface Props {
  book: ChapterBook
  chapters: readonly ChapterStory[]
  /** Ids of the chapters the child has read. */
  read: readonly string[]
  /** The chapter to go on with. Undefined once every one is read. */
  next: ChapterStory | undefined
  onOpen: (chapter: ChapterStory) => void
  onTreehouse: () => void
}

/** A book in chapters, open at its list of them. Any one can be opened, in any order. */
export function Chapters({ book, chapters, read, next, onOpen, onTreehouse }: Props) {
  // The treehouse may have been scrolled far down.
  useEffect(() => void scrollTo(0, 0), [])
  return (
    <main className="story chapters">
      <BackToWood name={lines.leave} onLeave={onTreehouse} />
      <h1 className="story-title">{book.title}</h1>
      <ol className="chapter-list">
        {chapters.map((one) => {
          const isRead = read.includes(one.id)
          const number = <span className="chapter-face">{one.chapter.number}</span>
          return (
            <li key={one.id}>
              <button type="button" className={`chapter-card${isRead ? ' is-read' : ''}${one === next ? ' is-next' : ''}`} onClick={() => onOpen(one)}>
                {isRead ? (
                  <MadePicture className="chapter-face" src={smallPictureOf(one.chapter.pictures.at(-1)!.name)} alt="">
                    {number}
                  </MadePicture>
                ) : (
                  number
                )}
                <span>
                  <span className="chapter-number">{chapterName(one.chapter.number)}</span>
                  <span className="chapter-name">{one.title}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {next && <p className="story-line">{chapterLines.picturesLater}</p>}
    </main>
  )
}
