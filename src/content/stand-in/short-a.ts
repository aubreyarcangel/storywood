import type { Pattern } from '../types'
import { word } from '../word'

/** STAND-IN until the approved words arrive in `content/`. */
export const shortA: Pattern = {
  id: 'short-a',
  approval: 'draft',
  clearing: 'short-vowels',
  label: 'a',
  spokenName: 'Short a',
  example: word('c a t'),
  sounds: ['a'],
  lesson: {
    lines: ['Listen for the sound in the middle.', 'You can hear it in all of these words. Tap one to hear it again.'],
    words: [word('c a t'), word('m a p'), word('b a g')],
  },
  pairs: [
    { word: word('c a t'), other: word('c u t') },
    { word: word('h a t'), other: word('h o t') },
    { word: word('p a n'), other: word('p i n') },
    { word: word('b a g'), other: word('b i g') },
  ],
  chains: [
    {
      start: word('c a t'),
      steps: [
        { word: word('h a t'), decoy: 'n' },
        { word: word('h a m'), decoy: 'd' },
        { word: word('j a m'), decoy: 'y' },
      ],
    },
    {
      start: word('m a n'),
      steps: [
        { word: word('m a p'), decoy: 't' },
        { word: word('c a p'), decoy: 'g' },
        { word: word('n a p'), decoy: 'm' },
      ],
    },
  ],
  spelling: [
    { word: word('c a t'), tiles: ['t', 'o', 'a', 'c'] },
    { word: word('m a p'), tiles: ['p', 'a', 'u', 'm'] },
    { word: word('b a g'), tiles: ['g', 'e', 'b', 'a'] },
    { word: word('j a m'), tiles: ['m', 'i', 'a', 'j'] },
  ],
  sentence: 'cat-sat-on-the-mat',
}
