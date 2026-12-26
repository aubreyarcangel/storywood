import { clips } from './clips'
import { clipKey, type Speech } from './speech'

/** Recordings fetched ahead. An iPad fetches one again each time it plays, and the child waits for that. One is about 10 KB. */
const KEEP = 100
/** Few at once, so that pictures are not held up. */
const AT_ONCE = 3
const GIVE_UP_MS = 10_000

/** Each recording's address, and where its fetched copy is. The one used longest ago comes first. */
const copies = new Map<string, string>()
const fetching = new Map<string, AbortController>()
let waiting: string[] = []
/** What is being said now and is still on its way. */
const loading = new Set<symbol>()

/** Fetches what will probably be said soon, the first ones first. A recording that does not come is fetched when it is said, as always. */
export const getReady = (speech: readonly Speech[]): void => fetchAhead(speech.flatMap((one) => clips[clipKey(one)] ?? []))

/** The same, by the addresses of the recordings. */
export function fetchAhead(urls: readonly string[]): void {
  // What a screen asks for again is kept as if it had just come, or the new copies could push it out.
  for (const url of urls) if (copies.has(url)) readiest(url)
  const wanted = urls.filter((url) => !copies.has(url) && !fetching.has(url))
  // What this screen asks for comes before what is left from the one before.
  waiting = [...new Set([...wanted, ...waiting])].slice(0, KEEP)
  fetchNext()
}

/**
 * Nothing is fetched ahead until the returned function is called. On a slow connection it would hold up what is being said now, and the
 * child would hear it late or not at all.
 */
export function letThisLoadFirst(): () => void {
  const mine = Symbol()
  loading.add(mine)
  waiting.unshift(...fetching.keys())
  for (const stop of fetching.values()) stop.abort()
  fetching.clear()
  return () => {
    if (loading.delete(mine)) fetchNext()
  }
}

/** The fetched copy of a recording, or its own address while there is none. */
export function readiest(url: string): string {
  const copy = copies.get(url)
  if (copy === undefined) return url
  copies.delete(url)
  copies.set(url, copy)
  return copy
}

/** For a copy that would not play. */
export function forget(url: string): void {
  const copy = copies.get(url)
  if (copy !== undefined) URL.revokeObjectURL(copy)
  copies.delete(url)
}

function fetchNext(): void {
  while (loading.size === 0 && fetching.size < AT_ONCE) {
    const url = waiting.shift()
    if (url === undefined) return
    const stop = new AbortController()
    fetching.set(url, stop)
    void fetchCopy(url, stop).then((copy) => {
      // Stopped, and perhaps already being fetched again.
      if (fetching.get(url) !== stop) return copy && URL.revokeObjectURL(copy)
      fetching.delete(url)
      if (copy !== undefined) {
        copies.set(url, copy)
        for (const oldest of copies.keys()) {
          if (copies.size <= KEEP) break
          forget(oldest)
        }
      }
      fetchNext()
    })
  }
}

async function fetchCopy(url: string, stop: AbortController): Promise<string | undefined> {
  const timer = setTimeout(() => stop.abort(), GIVE_UP_MS)
  try {
    const response = await fetch(url, { signal: stop.signal })
    // A site can answer a missing file with a page.
    if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/')) return undefined
    return URL.createObjectURL(await response.blob())
  } catch {
    return undefined
  } finally {
    clearTimeout(timer)
  }
}
