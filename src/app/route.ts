import { useSyncExternalStore } from 'react'

/** Where the child is. Each place has its own address, so the browser's back button works. */
export type Route =
  | { place: 'wood' }
  | { place: 'clearing'; id: string }
  | { place: 'pattern'; id: string }
  | { place: 'sentences' }
  | { place: 'treehouse' }
  | { place: 'story'; id: string }
  /** The later checks of one pattern. */
  | { place: 'check'; id: string }
  | { place: 'starting-check' }
  | { place: 'children' }
  | { place: 'grown-ups' }

export function parseRoute(hash: string): Route {
  const [place, id] = hash.replace(/^#\/?/, '').split('/')
  if (place === 'clearing' && id) return { place, id }
  if (place === 'pattern' && id) return { place, id }
  if (place === 'story' && id) return { place, id }
  if (place === 'check' && id) return { place, id }
  if (place === 'sentences' || place === 'treehouse' || place === 'starting-check' || place === 'children' || place === 'grown-ups') return { place }
  return { place: 'wood' }
}

export function addressOf(route: Route): string {
  if (route.place === 'wood') return '#/'
  return 'id' in route ? `#/${route.place}/${route.id}` : `#/${route.place}`
}

export const go = (route: Route): void => {
  location.hash = addressOf(route)
}

function subscribe(onChange: () => void) {
  addEventListener('hashchange', onChange)
  return () => removeEventListener('hashchange', onChange)
}

export const useRoute = (): Route => parseRoute(useSyncExternalStore(subscribe, () => location.hash))
