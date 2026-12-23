import { useSyncExternalStore } from 'react'

/** Where the child is. Each place has its own address, so the browser's back button works. */
export type Route =
  | { place: 'wood' }
  | { place: 'pattern'; id: string }
  /** `id` is the pattern to start with, when the child came from one. */
  | { place: 'sentences'; id?: string }
  | { place: 'story'; id: string }

export function parseRoute(hash: string): Route {
  const [place, id] = hash.replace(/^#\/?/, '').split('/')
  if (place === 'pattern' && id) return { place, id }
  if (place === 'story' && id) return { place, id }
  if (place === 'sentences') return id ? { place, id } : { place }
  return { place: 'wood' }
}

export function addressOf(route: Route): string {
  if (route.place === 'wood') return '#/'
  return 'id' in route && route.id ? `#/${route.place}/${route.id}` : `#/${route.place}`
}

export const go = (route: Route): void => {
  location.hash = addressOf(route)
}

function subscribe(onChange: () => void) {
  addEventListener('hashchange', onChange)
  return () => removeEventListener('hashchange', onChange)
}

export const useRoute = (): Route => parseRoute(useSyncExternalStore(subscribe, () => location.hash))
