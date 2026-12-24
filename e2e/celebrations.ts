import type { Page } from '@playwright/test'

interface Celebration {
  word: string | null
  /** How many of its pieces are animated. */
  moving: number
  letsTapsThrough: boolean
  /** Milliseconds, once it is gone. */
  lasted?: number
}

/** Notes every celebration from now on, and every note played, because they are gone again in about a second. */
export async function watchCelebrations(page: Page): Promise<{ celebrations: () => Promise<Celebration[]>; notes: () => Promise<number> }> {
  await page.evaluate(() => {
    const seen = { celebrations: [] as Celebration[], notes: 0 }
    Object.assign(window, { seen })
    const isOne = (node: Node): node is Element => node instanceof Element && node.matches('.celebration')
    const showing = new Map<Element, { noted: Celebration; since: number }>()
    new MutationObserver((changes) => {
      for (const layer of changes.flatMap(({ addedNodes }) => [...addedNodes]).filter(isOne)) {
        const noted = {
          word: layer.querySelector('.cheer')?.textContent ?? null,
          moving: [...layer.children].filter((piece) => getComputedStyle(piece).animationName !== 'none').length,
          letsTapsThrough: getComputedStyle(layer).pointerEvents === 'none',
        }
        showing.set(layer, { noted, since: performance.now() })
        seen.celebrations.push(noted)
      }
      for (const layer of changes.flatMap(({ removedNodes }) => [...removedNodes]).filter(isOne)) {
        const { noted, since } = showing.get(layer)!
        noted.lasted = performance.now() - since
      }
    }).observe(document.body, { childList: true })
    const createOscillator = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      seen.notes++
      return createOscillator.call(this)
    }
  })
  type Watched = { seen: { celebrations: Celebration[]; notes: number } }
  return {
    celebrations: () => page.evaluate(() => (window as unknown as Watched).seen.celebrations),
    notes: () => page.evaluate(() => (window as unknown as Watched).seen.notes),
  }
}
