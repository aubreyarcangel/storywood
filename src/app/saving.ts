import { useSyncExternalStore } from 'react'
import { patterns, sentences } from '../content'
import { alikeTo } from '../content/alike'
import { chapterBooks, chaptersOf } from '../content/chapter-books'
import { letterCatalog } from '../content/letters'
import { mixLines } from '../content/lines'
import { patternsIn } from '../content/spellings'
import type { PatternId, Sentence } from '../content/types'
import { stories } from '../content/stories'
import { openSaving, type Catalog } from '../record'

/** The patterns in the words that the wrong pictures change. */
const patternsAsked = ({ pattern, wrong }: Sentence): PatternId[] => [...new Set(wrong.flatMap(({ from }) => patternsIn(from, pattern)))]

/** What the rules read of the content. */
export const catalog: Catalog = {
  patterns: patterns.map((pattern) => ({ ...pattern, alike: alikeTo(pattern.id) })),
  sentences: sentences.map((sentence) => ({
    id: sentence.id,
    home: sentence.pattern,
    patterns: [sentence.pattern, ...sentence.needs],
    // Worked out when a sentence is answered. Doing it for every sentence was most of what opening the app did.
    get asks() {
      return patternsAsked(sentence)
    },
    trickyWords: sentence.trickyWords.map((tricky) => tricky.word.text),
  })),
  stories: [...stories, ...chapterBooks.flatMap(chaptersOf)],
  mixes: mixLines !== undefined,
  letters: letterCatalog,
}

export const saving = openSaving({ catalog, shelf: () => window.localStorage })

addEventListener('storage', saving.refresh)

// On a home screen this asks the device not to clear progress when it runs short of space. In a browser tab it could
// show the child a permission question, so it is left out there.
if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist?.()

export const useSaving = () => useSyncExternalStore(saving.subscribe, saving.getState)
