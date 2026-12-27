import { expect, test } from 'vitest'
import type { Story } from '../../content/story'
import { arrange } from './arrange'

const stories = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }) as Story)
const ids = (books: readonly Story[]) => books.map(({ id }) => id).join('')
const placed = (finished: string, toRead: string) => {
  const { first, choices, onShelf, more } = arrange(stories, [...finished], [...toRead])
  return { first, choices: ids(choices), onShelf: ids(onShelf), more: ids(more) }
}

test('up to three ready books come first, easiest first, and each book is in one place', () => {
  expect(placed('b', 'acde')).toEqual({ first: 'ready', choices: 'acd', onShelf: 'b', more: 'ef' })
  expect(placed('b', 'e')).toEqual({ first: 'ready', choices: 'e', onShelf: 'b', more: 'acdf' })
})

test('with nothing ready yet, the three easiest are for reading with a grown-up', () => {
  expect(placed('', '')).toEqual({ first: 'with a grown-up', choices: 'abc', onShelf: '', more: 'def' })
})

test('once every ready book is read, the shelf comes first', () => {
  expect(placed('ab', '')).toEqual({ first: undefined, choices: '', onShelf: 'ab', more: 'cdef' })
  expect(placed('abcdef', '')).toEqual({ first: undefined, choices: '', onShelf: 'abcdef', more: '' })
})
