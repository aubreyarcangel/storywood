import { useSyncExternalStore } from 'react'

/** Where the child is. Each place has its own address, so the browser's back button works. */
export type Route =
  | { place: 'wood' }
  | { place: 'clearing'; id: string }
  | { place: 'pattern'; id: string }
  /** `id` is the pattern to start with, when the child came from one. */
  | { place: 'sentences'; id?: string }
  | { place: 'treehouse' }
  /** The words a child has made: every page, or one pattern's. */
  | { place: 'words'; id?: string }
  | { place: 'story'; id: string }
  /** The child's own book. */
  | { place: 'my-book' }
  /** A new page of it, being written. */
  | { place: 'write' }
  /** One page of it, and that page on paper. */
  | { place: 'page'; id: string }
  | { place: 'page-to-print'; id: string }
  /** The later checks of one pattern. */
  | { place: 'check'; id: string }
  /** Questions from several finished patterns. */
  | { place: 'mix' }
  /** Where a child learns letters, before the first pattern. */
  | { place: 'letter-garden' }
  /** A lesson on two letters, in the letter garden. */
  | { place: 'letters'; id: string }
  | { place: 'starting-check' }
  /** A few letters, for a child who does not read yet. */
  | { place: 'letter-check' }
  | { place: 'children' }
  | { place: 'grown-ups' }
  /** A grown-up listens to the child read. */
  | { place: 'read-to-me'; id: string }
  /** The homepage, which says what Storywood is. */
  | { place: 'about' }
  /** The reading sheets to print, or one of them. */
  | { place: 'sheets'; id?: string }

export function parseRoute(hash: string): Route {
  const [place, id] = hash.replace(/^#\/?/, '').split('/')
  if (place === 'clearing' && id) return { place, id }
  if (place === 'pattern' && id) return { place, id }
  if (place === 'story' && id) return { place, id }
  if (place === 'letters' && id) return { place, id }
  if ((place === 'page' || place === 'page-to-print') && id) return { place, id }
  if (place === 'sentences' || place === 'words' || place === 'sheets') return id ? { place, id } : { place }
  if (place === 'read-to-me' && id) return { place, id }
  if (place === 'check' && id) return { place, id }
  if (place === 'treehouse' || place === 'my-book' || place === 'write' || place === 'mix' || place === 'starting-check' || place === 'letter-check' || place === 'letter-garden' || place === 'children' || place === 'grown-ups' || place === 'about') return { place }
  return { place: 'wood' }
}

export function addressOf(route: Route): string {
  if (route.place === 'wood') return '#/'
  return 'id' in route && route.id ? `#/${route.place}/${route.id}` : `#/${route.place}`
}

export const go = (route: Route): void => {
  location.hash = addressOf(route)
}

/** Goes there in place of the address now, so that Back does not return to it. */
export const goInstead = (route: Route): void => location.replace(addressOf(route))

function subscribe(onChange: () => void) {
  addEventListener('hashchange', onChange)
  return () => removeEventListener('hashchange', onChange)
}

/** Whether the app was opened with no address, as from the home screen, so that it can choose where the child begins. */
export const hasNoAddress = (): boolean => location.hash === ''

export const useRoute = (): Route => parseRoute(useSyncExternalStore(subscribe, () => location.hash))
