import { useSyncExternalStore } from 'react'
import { patterns, patternsOf, sentences } from '../content'
import type { PatternId, Sentence } from '../content/types'
import { stories } from '../content/stories'
import { openSaving, type Catalog } from '../record'

/** The patterns in the words that the wrong pictures change. */
function patternsAsked({ words, wrong }: Sentence): PatternId[] {
  const changed = new Set(wrong.map(({ from }) => from))
  return patternsOf(words.filter(({ text }) => changed.has(text)))
}

/** What the rules read of the content. */
export const catalog: Catalog = {
  patterns,
  sentences: sentences.map((sentence) => ({
    id: sentence.id,
    home: sentence.pattern,
    patterns: [sentence.pattern, ...sentence.needs],
    asks: patternsAsked(sentence),
    trickyWords: sentence.trickyWords.map(({ text }) => text),
  })),
  stories,
}

export const saving = openSaving({ catalog, shelf: () => window.localStorage })

addEventListener('storage', saving.refresh)

// On a home screen this asks the device not to clear progress when it runs short of space. In a browser tab it could
// show the child a permission question, so it is left out there.
if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist?.()

export const useSaving = () => useSyncExternalStore(saving.subscribe, saving.getState)
