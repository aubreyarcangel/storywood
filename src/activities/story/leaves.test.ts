import { expect, it } from 'vitest'
import { leavesOf, spreadAt, spreadsOf } from './leaves'

const open = (pages: number, across: 1 | 2) => spreadsOf(leavesOf(pages, across), across)
const written = (pages: number, across: 1 | 2) => open(pages, across).map((leaves) => leaves.map(({ page, show }) => `${page} ${show}`).join(' | '))

it('gives an odd chapter a leaf for its title, so that no leaf is empty', () => {
  expect(written(3, 2)).toEqual(['0 title | 0 text', '1 text | 2 text'])
  expect(written(4, 2)).toEqual(['0 title and text | 1 text', '2 text | 3 text'])
  expect(written(3, 1)).toEqual(['0 title and text', '1 text', '2 text'])
})

// The saved place is a page, so that turning the iPad, or going on from a phone, keeps it.
it('shows every page once, and opens where it is', () => {
  for (const across of [1, 2] as const) {
    for (const pages of [1, 2, 7, 8]) {
      const spreads = open(pages, across)
      const text = spreads.flat().filter(({ show }) => show !== 'title').map(({ page }) => page)
      expect(text).toEqual(Array.from({ length: pages }, (_, i) => i))
      for (const page of text) expect(spreads[spreadAt(spreads, page)]!.some((leaf) => leaf.page === page)).toBe(true)
    }
  }
})
