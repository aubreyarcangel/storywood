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

/** What a finger could zoom, by its style. This stands for a double tap too, which no engine here zooms with. Only what a child drags has `none`. */
const letsZoom = (page: Page) =>
  page.evaluate(() =>
    [document.documentElement, ...document.body.querySelectorAll('*')]
      .filter((one) => getComputedStyle(one).touchAction !== (one.matches('.tile') ? 'none' : 'pan-x pan-y'))
      .map((one) => `${one.tagName} ${one.getAttribute('class')}`),
  )

/** Each place, and what is only there. An address that leads nowhere shows the wood. */
const PLACES = {
  wood: '.grade-buttons',
  'clearing/two-letters-one-sound': '.wood .back-to-wood',
  'pattern/sh': '.in-steps .tile',
  sentences: '.sentence-activity',
  treehouse: '.treehouse',
  'story/the-cake': '.story:not(.treehouse)',
  words: '.word-book',
  children: '.screen',
  'grown-ups': '.grown-ups',
  'read-to-me/the-frog-song': '.read-to-me',
  sheets: '.sheets',
  about: '.home-go',
}

test('nothing on any screen can be zoomed', async ({ page, browserName }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  for (const [place, there] of Object.entries(PLACES)) {
    await page.goto(`/#/${place}`)
    await expect(page.locator(there).first(), place).toBeVisible()
    await arrived(page)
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
