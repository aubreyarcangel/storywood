import { lines } from '../../content/stories'
import { showsWordBook, wordBookLines, wordsMadeLine } from '../../content/lines'
import type { Story } from '../../content/story'
import { BackToWood } from '../../ui/BackToWood'
import { BookIcon } from '../../ui/icons'
import { MadePicture } from './MadePicture'
import { pictureOfPage, standIn, thingsOn } from './pictures'
import './story.css'

interface Props {
  stories: readonly Story[]
  /** Ids of the stories the child has finished. */
  finished: readonly string[]
  isReady: (story: Story) => boolean
  onOpen: (story: Story) => void
  /** How many words the child has made. */
  wordsMade: number
  onWords: () => void
  onLeave: () => void
}

/** Where stories live: ones to read, and the shelf of ones already read. Nothing is locked. */
export function Treehouse({ stories, finished, isReady, onOpen, wordsMade, onWords, onLeave }: Props) {
  const toRead = stories.filter((story) => !finished.includes(story.id))
  const onShelf = stories.filter((story) => finished.includes(story.id))
  return (
    <main className="story treehouse">
      <BackToWood onLeave={onLeave} />
      <h1 className="visually-hidden">{lines.treehouse}</h1>
      {showsWordBook && (
        <button type="button" className="word-book-cover" onClick={onWords}>
          <BookIcon />
          <span>
            <span className="word-book-title">{wordBookLines.title}</span>
            {wordsMade > 0 && <span className="shelf-note">{wordsMadeLine(wordsMade)}</span>}
          </span>
        </button>
      )}
      {toRead.length > 0 && (
        <section>
          <h2>{lines.newStories}</h2>
          <div className="shelf-row">
            {toRead.map((story) => (
              <button key={story.id} type="button" className="shelf-book" onClick={() => onOpen(story)}>
                <span className="shelf-title">{story.title}</span>
                {!isReady(story) && (
                  <span className="shelf-note">
                    {/* STAND-IN for a grown-up and a child, as animals. */}
                    <span className="shelf-people" aria-hidden="true">
                      <span>🦉</span>
                      <span>🐥</span>
                    </span>
                    {lines.withGrownUp}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2>{lines.shelf}</h2>
        <div className="shelf-row is-shelf">
          {onShelf.length === 0 && <p className="story-line">{lines.emptyShelf}</p>}
          {onShelf.map((story) => (
            <button key={story.id} type="button" className="shelf-book is-read" onClick={() => onOpen(story)}>
              <MadePicture className="shelf-cover" src={pictureOfPage(story, 0)} alt="">
                <span className="shelf-picture" aria-hidden="true">
                  {story.pages.flatMap(thingsOn).slice(0, 2).map(standIn).join('')}
                </span>
              </MadePicture>
              <span className="shelf-title">{story.title}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
