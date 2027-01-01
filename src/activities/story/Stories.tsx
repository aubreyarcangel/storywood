import { useState } from 'react'
import type { Route } from '../../app/route'
import { chapterBooks, chaptersOf, type ChapterBook, type ChapterStory } from '../../content/chapter-books'
import type { Story } from '../../content/story'
import type { Grade } from '../../content/types'
import { patternsIn } from '../../content/spellings'
import { stories } from '../../content/stories'
import { isBookBegun, nextChapter, readinessOf, shelfOf, type PatternId, type StoryId } from '../../record'
import { wordComingBack } from '../questions/ComeBack'
import type { ActivityProps } from '../types'
import { offerBooks } from './arrange'
import { afterChapter } from './afterChapter'
import { Chapters } from './Chapters'
import { answersOf, type StorySession } from './session'
import { StoryActivity } from './StoryActivity'
import { Treehouse } from './Treehouse'

/** Each book in chapters, with its chapters as the stories that the record knows. */
const books: readonly { book: ChapterBook; chapters: readonly ChapterStory[] }[] = chapterBooks.map((book) => ({ book, chapters: chaptersOf(book) }))

interface Props extends ActivityProps {
  /** The open story, chapter or book in chapters, or null in the treehouse. */
  storyId: string | null
  /** How many words are in the word book. */
  wordsMade: number
  /** True when the child has a book of their own to write in. */
  hasOwnBook: boolean
  /** The stories the child can read alone and has not read, in the order to offer them. */
  toRead: readonly StoryId[]
  /** The patterns whose nests show. Only these can come back for practice. */
  showing: readonly PatternId[]
  /** The grades "More stories" lists. Undefined lists every grade. */
  grades: readonly Grade[] | undefined
  onGrades: (grades: readonly Grade[] | undefined) => void
  /** True when a finished book opens to be read, and not at its pictures. */
  readAgain: boolean
  go: (route: Route) => void
}

/** The treehouse, and whichever story the child has open. */
export function Stories({ record, report, onLeave, storyId, wordsMade, hasOwnBook, toRead, showing, grades, onGrades, readAgain, go }: Props) {
  // Who the child reads to, by book. It is forgotten when they leave the treehouse, so it is asked once a sitting.
  const [readingTo, setReadingTo] = useState<Readonly<Record<string, { to: 'someone' | 'nobody'; ready: boolean }>>>({})
  // A chapter opened with "Read chapter 2" opens to be read, also when it is on the shelf.
  const [goingOn, setGoingOn] = useState<string>()
  const read = shelfOf(record)
  const isReady = (one: Story) => readinessOf(record, one).ready
  const openBook = books.find(({ book, chapters }) => book.id === storyId || chapters.some(({ id }) => id === storyId))
  const story = stories.find(({ id }) => id === storyId) ?? openBook?.chapters.find(({ id }) => id === storyId)
  const open = (id: string) => {
    setGoingOn(undefined)
    go({ place: 'story', id })
  }
  const toTreehouse = () => go({ place: 'treehouse' })

  if (openBook && !story) {
    return <Chapters {...openBook} read={read} next={nextChapter(record, openBook.chapters, isReady)} onOpen={({ id }) => open(id)} onTreehouse={toTreehouse} />
  }

  if (!story) {
    return (
      <Treehouse
        stories={stories}
        books={books.map(({ book, chapters }) => {
          const next = nextChapter(record, chapters, isReady)
          const begun = isBookBegun(record, chapters)
          // A new book is ready when all of it is. One that is begun goes on as far as the child can read.
          return { ...book, next: next?.chapter.number, begun, ready: chapters.every(isReady) || (begun && next !== undefined && isReady(next)) }
        })}
        finished={[...read, ...books.filter(({ chapters }) => chapters.every(({ id }) => read.includes(id))).map(({ book }) => book.id)]}
        toRead={offerBooks(toRead, (id) => books.find(({ chapters }) => chapters.some((one) => one.id === id))?.book.id)}
        isReady={isReady}
        grades={grades}
        onGrades={onGrades}
        onOpen={({ id }) => open(id)}
        wordsMade={wordsMade}
        onWords={() => go({ place: 'words' })}
        onOwnBook={hasOwnBook ? () => go({ place: 'my-book' }) : undefined}
        onLeave={onLeave}
      />
    )
  }

  const { ready, trickyWordsToTeach } = readinessOf(record, story)
  const listener = openBook && readingTo[openBook.book.id]
  const chapter = openBook?.chapters.find(({ id }) => id === story.id)
  const helped = (session: StorySession) => [...new Set(session.helped.flatMap((word) => patternsIn(word)))]

  return (
    <StoryActivity
      key={story.id}
      story={story}
      opensAtPictures={read.includes(story.id) && !readAgain && goingOn !== story.id}
      ready={ready}
      taught={story.trickyWords.filter((word) => !trickyWordsToTeach.includes(word))}
      saved={record.bookmarks[story.id]}
      onPause={(bookmark) => report({ type: 'story paused', story: story.id, bookmark })}
      report={report}
      back={trickyWordsToTeach.length === 0 ? wordComingBack(record) : undefined}
      onWordTaught={(word) => report({ type: 'tricky word taught', word })}
      onFinish={(session) =>
        report({
          type: 'story finished',
          story: story.id,
          answers: answersOf(session),
          helped: helped(session),
          showing,
          // Someone listening to a story that is ready may only listen, and can say how it went. For one that is not
          // ready, the child was asked to find a grown-up to read it with.
          withGrownUp: !ready && session.readingTo === 'someone',
        })
      }
      onMark={(mark, session) => report({ type: 'reading marked', story: story.id, mark, helped: helped(session) })}
      onTreehouse={toTreehouse}
      onLeave={onLeave}
      {...(openBook && chapter && {
        inBook: {
          isRead: read.includes(story.id),
          // The first chapter that is too hard to read alone asks for a grown-up, whoever was there before.
          readingTo: listener && (ready || !listener.ready) ? listener.to : null,
          onBegin: (to) => setReadingTo({ ...readingTo, [openBook.book.id]: { to, ready } }),
          after: (again) =>
            afterChapter(openBook.chapters, chapter, read, again, (id) => {
              setGoingOn(id)
              go({ place: 'story', id })
            }),
          onChapters: () => go({ place: 'story', id: openBook.book.id }),
        },
      })}
    />
  )
}
