import { lines } from './lines'
import { standIn, thingsOn } from './pictures'
import type { Story } from './story'
import './story.css'

interface Props {
  /** Approved stories only. */
  stories: Story[]
  finished: string[]
  isReady: (story: Story) => boolean
  onOpen: (story: Story) => void
}

/** The treehouse's stories: ones to read, and the shelf of ones already read. Nothing is locked. */
export function Shelf({ stories, finished, isReady, onOpen }: Props) {
  const toRead = stories.filter((story) => !finished.includes(story.id))
  const onShelf = stories.filter((story) => finished.includes(story.id))
  return (
    <main className="story shelf">
      {toRead.length > 0 && (
        <section>
          <h1>{lines.newStories}</h1>
          <div className="shelf-row">
            {toRead.map((story) => (
              <button key={story.id} type="button" className="shelf-book" onClick={() => onOpen(story)}>
                <span className="shelf-title">{story.title}</span>
                {!isReady(story) && <span className="shelf-note">{lines.withGrownUp}</span>}
              </button>
            ))}
          </div>
        </section>
      )}
      <section>
        <h1>{lines.shelf}</h1>
        <div className="shelf-row is-shelf">
          {onShelf.length === 0 && <p className="story-line">{lines.emptyShelf}</p>}
          {onShelf.map((story) => (
            <button key={story.id} type="button" className="shelf-book is-read" onClick={() => onOpen(story)}>
              <span className="shelf-picture" aria-hidden="true">
                {thingsOn(story.pages[0]).slice(0, 2).map(standIn).join('')}
              </span>
              <span className="shelf-title">{story.title}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
