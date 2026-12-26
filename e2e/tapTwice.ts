import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Two taps in one place as a child makes them, the second on whatever has come there. It counts the time between them inside the page.
 * With `dblclick` the second is so fast that the next screen has not opened yet, or, on a busy machine, over a second late.
 *
 * With `standStill` the page is busy for longer than a new screen waits before it takes taps, as an old iPad can be, and the second tap,
 * made meanwhile, is handled after that. `at` is how far across and down the button to tap, for one whose middle lies between two others.
 */
export async function tapTwice(button: Locator, { standStill = false, at = 0.5 } = {}): Promise<void> {
  await button.click({ trial: true })
  await button.evaluate(async (first, { standStill, at }) => {
    const { x, y, width, height } = first.getBoundingClientRect()
    const tap = () => document.elementFromPoint(x + width * at, y + height * at)?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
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
  }, { standStill, at })
}

/**
 * From here on every tap is a double tap. The second may do again what the first did, but it must not reach a button that has come, or that
 * has become about something else, in between. Call it before the page opens.
 */
export async function tapEverythingTwice(page: Page) {
  const hits: string[] = []
  await page.exposeFunction('hitSomethingNew', (what: string) => hits.push(what))
  await page.addInitScript(() => {
    const touched = (x: number, y: number) => {
      const element = document.elementFromPoint(x, y)
      const button = element?.closest<HTMLElement>('button, [role="button"]')
      return { element, button, about: button && `${button.getAttribute('aria-label') ?? button.textContent} ${button.dataset.showing ?? ''}` }
    }
    addEventListener(
      'click',
      ({ isTrusted, clientX, clientY }) => {
        if (!isTrusted) return
        const first = touched(clientX, clientY)
        setTimeout(() => {
          const second = touched(clientX, clientY)
          if (second.button && (second.button !== first.button || second.about !== first.about)) {
            void (window as unknown as { hitSomethingNew(what: string): void }).hitSomethingNew(`${second.about} after ${first.about ?? 'nothing'}`)
          }
          second.element?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }))
        }, 150)
      },
      { capture: true },
    )
  })
  return { hitNothingNew: async () => {
    await page.waitForTimeout(200)
    expect(hits).toEqual([])
  } }
}
