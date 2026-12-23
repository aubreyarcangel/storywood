import type { Sentence } from '../types'
import { word } from '../word'

/** STAND-IN until the approved sentences arrive in `content/`. */
export const sentences: readonly Sentence[] = [
  {
    id: 'cat-sat-on-the-mat',
    approval: 'draft',
    pattern: 'short-a',
    needs: ['short-vowels'],
    text: 'The cat sat on the mat.',
    words: [word('th:dh e:uh'), word('c a t'), word('s a t'), word('o n'), word('th:dh e:uh'), word('m a t')],
    trickyWords: [{ text: 'the', odd: ['e'], line: 'The e says uh.' }],
    patternWords: ['cat', 'sat', 'mat'],
    picture: { kind: 'drawn', id: 'cat-sat-on-mat' },
    wrong: [
      { from: 'cat', to: 'rat', picture: { kind: 'drawn', id: 'rat-sat-on-mat' } },
      { from: 'cat', to: 'bat', picture: { kind: 'drawn', id: 'bat-sat-on-mat' } },
      { from: 'mat', to: 'van', picture: { kind: 'drawn', id: 'cat-sat-on-van' } },
    ],
  },
]
