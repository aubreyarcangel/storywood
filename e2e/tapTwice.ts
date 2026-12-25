import type { Locator } from '@playwright/test'

/**
 * Two taps in one place as a child makes them, the second on whatever has come there. It counts the time between them inside the page.
 * With `dblclick` the second is so fast that the next screen has not opened yet, or, on a busy machine, over a second late.
 *
 * With `standStill` the page is busy for longer than a new screen waits before it takes taps, as an old iPad can be, and the second tap,
 * made meanwhile, is handled after that.
 */
export async function tapTwice(button: Locator, { standStill = false } = {}): Promise<void> {
  await button.click({ trial: true })
  await button.evaluate(async (first, standStill) => {
    const { x, y, width, height } = first.getBoundingClientRect()
    const tap = () => document.elementFromPoint(x + width / 2, y + height / 2)?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    tap()
    if (standStill) {
      setTimeout(() => {
        const until = performance.now() + 800
        while (performance.now() < until);
      }, 100)
    }
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    // This runs out during the standstill, so it is handled right after it, as a waiting tap would be. The finger then takes a moment to lift.
    await wait(standStill ? 700 : 150)
    if (standStill) await wait(20)
    tap()
  }, standStill)
}
