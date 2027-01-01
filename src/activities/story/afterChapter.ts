import type { ChapterStory } from '../../content/chapter-books'
import type { AfterChapter } from './ChapterPages'

/** What a child can do after a chapter. They go on in order, or to the first one they skipped. */
export function afterChapter(chapters: readonly ChapterStory[], { chapter }: ChapterStory, read: readonly string[], open: (id: string) => void): AfterChapter {
  const unread = chapters.filter(({ id }) => !read.includes(id))
  const following = chapters[chapter.number]
  const next = following && (unread.length === 0 || unread.includes(following)) ? following : unread[0]
  return { bookIsRead: unread.length === 0 && !following, next: next?.chapter.number, onNext: () => next && open(next.id) }
}
