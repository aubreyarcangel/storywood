/** A story, or a whole book in chapters. */
interface OnShelf {
  id: string
}

/** A short choice is calmer than a long list. Three is judgement, not evidence. */
export const FIRST_CHOICES = 3

export interface Arranged<Book> {
  /** What the first books are. Undefined when there are none, and then the shelf comes first. */
  first?: 'ready' | 'with a grown-up'
  choices: readonly Book[]
  onShelf: readonly Book[]
  more: readonly Book[]
}

/** Which books stand where in the treehouse. Each book is in one place only. `toRead` holds the ids of those to offer first, in that order. */
export function arrange<Book extends OnShelf>(stories: readonly Book[], finished: readonly string[], toRead: readonly string[], isReady: (story: Book) => boolean): Arranged<Book> {
  const onShelf = stories.filter(({ id }) => finished.includes(id))
  const unread = stories.filter(({ id }) => !finished.includes(id))
  const ready = toRead.flatMap((wanted) => unread.find(({ id }) => id === wanted) ?? []).slice(0, FIRST_CHOICES)
  // Until there is a book the child can read alone, the easiest ones are a better start than the whole list, also after some were read with a grown-up.
  const first = ready.length > 0 ? 'ready' : unread.length > 0 && !onShelf.some(isReady) ? 'with a grown-up' : undefined
  const choices = first === 'with a grown-up' ? unread.slice(0, FIRST_CHOICES) : ready
  return { ...(first && { first }), choices, onShelf, more: unread.filter((story) => !choices.includes(story)) }
}

/**
 * What to offer first, with each chapter as its book. A book in chapters is the hardest there is, so by order alone it would wait until every story is
 * read. So the first one that is ready takes the last of the first choices, and the child chooses between short ones and a long one.
 */
export function offerBooks(toRead: readonly string[], bookOf: (id: string) => string | undefined): string[] {
  const offered = [...new Set(toRead.map((id) => bookOf(id) ?? id))]
  const at = offered.findIndex((id) => !toRead.includes(id))
  if (at < FIRST_CHOICES) return offered
  const [book] = offered.splice(at, 1)
  return [...offered.slice(0, FIRST_CHOICES - 1), book!, ...offered.slice(FIRST_CHOICES - 1)]
}
