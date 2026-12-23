import { expect, it } from 'vitest'
import { addressOf, parseRoute, type Route } from './route'

it('reads back every address it writes', () => {
  const routes: Route[] = [
    { place: 'wood' },
    { place: 'pattern', id: 'short-a' },
    { place: 'sentences' },
    { place: 'sentences', id: 'sh' },
    { place: 'story', id: 'the-fox' },
  ]
  for (const route of routes) expect(parseRoute(addressOf(route))).toEqual(route)
})

it('sends an address it does not know to the wood', () => {
  for (const hash of ['', '#', '#/nowhere', '#/pattern']) expect(parseRoute(hash)).toEqual({ place: 'wood' })
})
