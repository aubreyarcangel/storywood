import { expect, test } from 'vitest'
import type { Story } from '../../content/story'
import { arrange, offerBooks } from './arrange'

const stories = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }) as Story)
const ids = (books: readonly Story[]) => books.map(({ id }) => id).join('')
const placed = (finished: string, toRead: string, ready = toRead) => {
  const { first, choices, onShelf, more } = arrange(stories, [...finished], [...toRead], ({ id }) => ready.includes(id))
  return { first, choices: ids(choices), onShelf: ids(onShelf), more: ids(more) }
}

test('up to three ready books come first, in the order given, and each book is in one place', () => {
  expect(placed('b', 'acde')).toEqual({ first: 'ready', choices: 'acd', onShelf: 'b', more: 'ef' })
  expect(placed('b', 'e')).toEqual({ first: 'ready', choices: 'e', onShelf: 'b', more: 'acdf' })
  // The order is the reading record's: a book the child has outgrown is last, and then it is one of the others.
  expect(placed('b', 'cdea')).toEqual({ first: 'ready', choices: 'cde', onShelf: 'b', more: 'af' })
})

test('with nothing ready yet, the three easiest are for reading with a grown-up', () => {
  expect(placed('', '')).toEqual({ first: 'with a grown-up', choices: 'abc', onShelf: '', more: 'def' })
  // They go on after one is read, until the child can read one alone.
  expect(placed('a', '')).toEqual({ first: 'with a grown-up', choices: 'bcd', onShelf: 'a', more: 'ef' })
})

test('a child whose only ready books rest still has three to start with', () => {
  expect(placed('', '', 'ab')).toMatchObject({ first: 'with a grown-up', choices: 'abc' })
})

test('once every ready book is read, the shelf comes first', () => {
  expect(placed('ab', '', 'ab')).toEqual({ first: undefined, choices: '', onShelf: 'ab', more: 'cdef' })
  expect(placed('abcdef', '', 'ab')).toEqual({ first: undefined, choices: '', onShelf: 'abcdef', more: '' })
})

test('a ready book in chapters takes the last of the first places, and one begun comes first', () => {
  const offer = (...toRead: string[]) => offerBooks(toRead, (id) => (id.startsWith('long') ? 'long' : undefined)).join(' ')
  expect(offer('a', 'b', 'c', 'd', 'long-1')).toBe('a b long c d')
  expect(offer('a', 'b', 'long-1')).toBe('a b long')
  expect(offer('a', 'long-1')).toBe('a long')
  expect(offer('long-1')).toBe('long')
  // The reading record puts the next chapter of a begun book before everything else.
  expect(offer('long-2', 'a', 'b', 'c')).toBe('long a b c')
  expect(offer('a', 'b', 'c', 'd')).toBe('a b c d')
})
