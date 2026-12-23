import type { Picture, Pieces, Relation, Sentence } from './types'

// PLACEHOLDERS, for building the activity. Not approved for a child to read: the real ones replace this file.

export const placeholderPieces: Pieces = {
  who: [
    { id: 'cat', word: 'cat', kind: 'animal', pattern: 'short-a' },
    { id: 'rat', word: 'rat', kind: 'animal', pattern: 'short-a' },
    { id: 'bat', word: 'bat', kind: 'animal', pattern: 'short-a' },
    { id: 'man', word: 'man', kind: 'person', pattern: 'short-a' },
    { id: 'fan', word: 'fan', kind: 'thing', pattern: 'short-a' },
    { id: 'can', word: 'can', kind: 'thing', pattern: 'short-a' },
  ],
  places: [
    { id: 'hat', word: 'hat', in: ['animal', 'thing'], on: ['animal', 'thing'], pattern: 'short-a' },
    { id: 'mat', word: 'mat', in: [], on: ['person', 'animal', 'thing'], pattern: 'short-a' },
    { id: 'van', word: 'van', in: ['person', 'animal', 'thing'], on: ['animal', 'thing'], pattern: 'short-a' },
    { id: 'bag', word: 'bag', in: ['thing'], on: ['animal', 'thing'], pattern: 'short-a' },
  ],
}

const scene = (who: string, relation: Relation, place: string): Picture => ({ kind: 'scene', who, relation, place })
const shared = { pattern: 'short-a', needs: ['short-a'] }

export const placeholderSentences: readonly Sentence[] = [
  {
    ...shared,
    id: 'placeholder-cat-on-mat',
    text: 'The cat is on the mat.',
    patternWords: ['cat', 'mat'],
    trickyWords: ['the', 'is', 'on'],
    picture: scene('cat', 'on', 'mat'),
    wrong: [
      { from: 'cat', to: 'rat', picture: scene('rat', 'on', 'mat') },
      { from: 'cat', to: 'can', picture: scene('can', 'on', 'mat') },
      { from: 'mat', to: 'hat', picture: scene('cat', 'on', 'hat') },
    ],
  },
  {
    ...shared,
    id: 'placeholder-rat-in-van',
    text: 'The rat is in the van.',
    patternWords: ['rat', 'van'],
    trickyWords: ['the', 'is', 'in'],
    picture: scene('rat', 'in', 'van'),
    wrong: [
      { from: 'rat', to: 'bat', picture: scene('bat', 'in', 'van') },
      { from: 'in', to: 'on', picture: scene('rat', 'on', 'van') },
      { from: 'van', to: 'hat', picture: scene('rat', 'in', 'hat') },
    ],
  },
  {
    ...shared,
    id: 'placeholder-fan-in-bag',
    text: 'The fan is in the bag.',
    patternWords: ['fan', 'bag'],
    trickyWords: ['the', 'is', 'in'],
    picture: scene('fan', 'in', 'bag'),
    wrong: [
      { from: 'fan', to: 'can', picture: scene('can', 'in', 'bag') },
      { from: 'in', to: 'on', picture: scene('fan', 'on', 'bag') },
      { from: 'bag', to: 'van', picture: scene('fan', 'in', 'van') },
    ],
  },
]
