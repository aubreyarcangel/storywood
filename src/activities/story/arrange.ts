import type { Story } from '../../content/story'

/** A short choice is calmer than a long list. Three is judgement, not evidence. */
export const FIRST_CHOICES = 3

export interface Arranged {
  /** What the first books are. Undefined when there are none, and then the shelf comes first. */
  first?: 'ready' | 'with a grown-up'
  choices: readonly Story[]
  onShelf: readonly Story[]
  more: readonly Story[]
}

/** Which books stand where in the treehouse. Each book is in one place only. `toRead` holds the ids of those to offer first, in that order. */
export function arrange(stories: readonly Story[], finished: readonly string[], toRead: readonly string[], isReady: (story: Story) => boolean): Arranged {
  const onShelf = stories.filter(({ id }) => finished.includes(id))
  const unread = stories.filter(({ id }) => !finished.includes(id))
  const ready = toRead.flatMap((wanted) => unread.find(({ id }) => id === wanted) ?? []).slice(0, FIRST_CHOICES)
  // Until there is a book the child can read alone, the easiest ones are a better start than the whole list, also after some were read with a grown-up.
  const first = ready.length > 0 ? 'ready' : unread.length > 0 && !onShelf.some(isReady) ? 'with a grown-up' : undefined
  const choices = first === 'with a grown-up' ? unread.slice(0, FIRST_CHOICES) : ready
  return { ...(first && { first }), choices, onShelf, more: unread.filter((story) => !choices.includes(story)) }
}
