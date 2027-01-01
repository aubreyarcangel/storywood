import type { ChapterStory } from '../../content/chapter-books'
import type { AfterChapter } from './ChapterPages'

/**
 * What a child can do after a chapter. They go on in order, or to the first one they skipped. The chapter that completes the book ends it,
 * whichever it is. Read `again`, a finished book goes on to its last chapter.
 */
export function afterChapter(chapters: readonly ChapterStory[], { chapter }: ChapterStory, read: readonly string[], again: boolean, open: (id: string) => void): AfterChapter {
  const unread = chapters.filter(({ id }) => !read.includes(id))
  const following = chapters[chapter.number]
  const next = unread.length === 0 ? (again ? following : undefined) : following && unread.includes(following) ? following : unread[0]
  return { bookIsRead: next === undefined, next: next?.chapter.number, onNext: () => next && open(next.id) }
}
