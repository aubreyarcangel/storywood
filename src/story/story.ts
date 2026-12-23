/** A story as it is written in content/stories/. */
export interface Story {
  id: string
  title: string
  /** Only an approved story is ever shown to a child. The owner approves it. */
  status: 'draft' | 'approved'
  source: string
  patterns: string[]
  tricky: string[]
  pages: StoryPage[]
  questions: StoryQuestion[]
}

export interface StoryPage {
  text: string
  /** What the finished art shows. For whoever makes the picture, and read out by screen readers. */
  picture: string
}

export interface StoryQuestion {
  ask: string
  /** Picture names. Each wrong one is a picture too. */
  answer: string
  wrong: string[]
}

export interface Token {
  text: string
  /** The bare word, lower case, when this token is a word a child can tap. */
  word?: string
}

/** Splits a page into words to tap and the spaces and marks between them. Joining the texts gives the page back. */
export function tokens(text: string): Token[] {
  return text
    .split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/)
    .filter((part) => part !== '')
    .map((part) => (/^[A-Za-z]/.test(part) ? { text: part, word: part.toLowerCase().replace('’', "'") } : { text: part }))
}

/** Every different word in the story's pages, lower case. */
export function wordsIn(story: Story): string[] {
  const all = story.pages.flatMap((page) => tokens(page.text).flatMap((token) => token.word ?? []))
  return [...new Set(all)]
}
