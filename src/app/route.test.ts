import { expect, it } from 'vitest'
import { addressOf, parseRoute, type Route } from './route'

it('reads back every address it writes', () => {
  const routes: Route[] = [
    { place: 'wood' },
    { place: 'clearing', id: 'magic-e' },
    { place: 'pattern', id: 'short-a' },
    { place: 'sentences' },
    { place: 'sentences', id: 'sh' },
    { place: 'words' },
    { place: 'words', id: 'sh' },
    { place: 'story', id: 'the-fox' },
    { place: 'my-book' },
    { place: 'write' },
    { place: 'page', id: '1a-2b-3c-4d' },
    { place: 'page-to-print', id: '1a-2b-3c-4d' },
    { place: 'check', id: 'short-a' },
    { place: 'mix' },
    { place: 'letter-garden' },
    { place: 'letters', id: 's-t' },
    { place: 'starting-check' },
    { place: 'children' },
    { place: 'grown-ups' },
    { place: 'read-to-me', id: 'the-frog-song' },
    { place: 'about' },
    { place: 'sheets' },
    { place: 'sheets', id: 'sh' },
  ]
  for (const route of routes) expect(parseRoute(addressOf(route))).toEqual(route)
})

it('sends an address it does not know to the wood', () => {
  for (const hash of ['', '#', '#/nowhere', '#/pattern']) expect(parseRoute(hash)).toEqual({ place: 'wood' })
})
