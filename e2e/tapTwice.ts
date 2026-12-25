import type { Locator } from '@playwright/test'

/**
 * Two taps in one place as a child makes them, the second on whatever has come there. It counts the time between them inside the page.
 * With `dblclick` the second is so fast that the next screen has not opened yet, or, on a busy machine, over a second late.
 */
export async function tapTwice(button: Locator): Promise<void> {
  await button.click({ trial: true })
  await button.evaluate(async (first: HTMLElement) => {
    const { x, y, width, height } = first.getBoundingClientRect()
    first.click()
    await new Promise((done) => setTimeout(done, 150))
    const second = document.elementFromPoint(x + width / 2, y + height / 2)
    second?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}
