import { expect, test, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'

/**
 * Real fingers, each a way from one place to another. Only Chrome's engine lets a test have them. `synthesizePinchGesture` and
 * `synthesizeScrollGesture` did nothing here, even on a page that can be zoomed.
 */
async function moveFingers(page: Page, fingers: { x: number; from: number; to: number }[]) {
  const client = await page.context().newCDPSession(page)
  const at = (part: number) => fingers.map(({ x, from, to }, id) => ({ x, y: from + (to - from) * part, id }))
  // One finger touches first, as in a child's hand.
  for (let down = 1; down <= fingers.length; down++) await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0).slice(0, down) })
  for (let step = 1; step <= 10; step++) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(step / 10) })
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await client.detach()
  await page.waitForTimeout(300)
}

async function spreadTwoFingers(page: Page) {
  const { width, height } = page.viewportSize()!
  const [x, middle] = [width / 2, height / 2]
  await moveFingers(page, [{ x, from: middle - 20, to: middle - 150 }, { x, from: middle + 20, to: middle + 150 }])
  return page.evaluate(() => visualViewport!.scale)
}

/** What lets a finger do more than scroll. A thing a child drags has `none`. */
const letsZoom = (page: Page) =>
  page.evaluate(() =>
    [document.documentElement, ...document.body.querySelectorAll('*')]
      .filter((one) => !['pan-x pan-y', 'none'].includes(getComputedStyle(one).touchAction))
      .map((one) => `${one.tagName} ${one.getAttribute('class')}`),
  )

const PLACES = ['wood', 'clearing/two-letters-one-sound', 'pattern/sh', 'sentences', 'treehouse', 'words', 'children', 'grown-ups', 'sheets', 'about']

test('nothing on any screen zooms in with two fingers or a double tap', async ({ page, browserName }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  for (const place of PLACES) {
    await page.goto(`/#/${place}`)
    await arrived(page)
    // A place that is not there leads to the wood.
    expect(page.url()).toContain(place)
    expect(await letsZoom(page), place).toEqual([])
    if (browserName === 'chromium') expect(await spreadTwoFingers(page), place).toBe(1)
  }
})

test('the privacy policy, which only grown-ups read, can still be zoomed', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome’s engine lets a test use fingers.')
  await page.goto('/privacy.html')
  expect(await spreadTwoFingers(page)).toBeGreaterThan(1.5)
})

test('a finger that starts on a book still scrolls the treehouse', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome’s engine lets a test use fingers.')
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/treehouse')
  await arrived(page)
  const book = page.locator('.shelf-book').first()
  await book.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => scrollY)
  const { x, y, width, height } = (await book.boundingBox())!
  await moveFingers(page, [{ x: x + width / 2, from: y + height / 2, to: y + height / 2 - 200 }])
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(before + 100)
})
