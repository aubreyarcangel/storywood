import { useSyncExternalStore } from 'react'
import { patterns, sentences } from '../content'
import { openSaving, type Catalog } from '../record'

/** What the rules read of the content. */
export const catalog: Catalog = {
  patterns,
  sentences: sentences.map((sentence) => ({
    id: sentence.id,
    home: sentence.pattern,
    patterns: [sentence.pattern, ...sentence.needs],
    asks: [sentence.pattern],
    // Fill in when sentences list their tricky words.
    trickyWords: [],
  })),
  // Fill in when stories have a content type.
  stories: [],
}

export const saving = openSaving({ catalog, shelf: () => window.localStorage })

addEventListener('storage', saving.refresh)

// On a home screen this asks the device not to clear progress when it runs short of space. In a browser tab it could
// show the child a permission question, so it is left out there.
if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist?.()

export const useSaving = () => useSyncExternalStore(saving.subscribe, saving.getState)
