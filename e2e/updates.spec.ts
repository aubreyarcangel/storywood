import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'

/**
 * The site now serves a page with a differently named script. Reloading gets the real one again. The answer is given inside the page:
 * when Playwright holds the site's page back to change it, the reload itself now and then never arrives in Safari's engine.
 */
async function publishNewVersion(page: Page) {
  await page.evaluate(() => {
    const real = window.fetch
    const site = { gone: false, askedWhileGone: 0, asked: 0, leaving: 0 }
    Object.assign(window, { oldPage: true, site })
    addEventListener('beforeunload', () => (site.leaving += 1))
    window.fetch = async (...asked) => {
      const { pathname } = new URL(asked[0] instanceof Request ? asked[0].url : asked[0], location.href)
      if (pathname !== '/') return real(...asked)
      site.asked += 1
      if (!site.gone) return new Response('<script type="module" src="/assets/index-newer.js"></script>', { headers: { 'Content-Type': 'text/html' } })
      site.askedWhileGone += 1
      throw new TypeError('no connection')
    }
  })
}
/** The child comes back to the app. Done when the app has read what the site answered, and not only when the answer has come. */
const comeBack = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        const text = Response.prototype.text
        Response.prototype.text = async function () {
          Response.prototype.text = text
          const read = await text.call(this)
          setTimeout(done)
          return read
        }
        document.dispatchEvent(new Event('visibilitychange'))
      }),
  )
const isOldPage = (page: Page) => page.evaluate(() => 'oldPage' in window)
/** Does something that starts the new version. It asks the page only once it has loaded, because a question asked during a reload can go unanswered. */
async function startsAgain(page: Page, act: () => Promise<void>) {
  const loaded = page.waitForEvent('load', { timeout: 60_000 })
  await act()
  await loaded.catch(async (error: Error) => {
    // Once in a long while it never loads, and only what the page was doing can say whether the app or the engine stopped it.
    const doing = page.evaluate(() => JSON.stringify({ at: location.hash, showing: document.visibilityState, state: document.readyState, ...(window as unknown as { site?: object }).site }))
    const answer = await Promise.race([doing.catch(String), new Promise((done) => setTimeout(done, 5_000, 'no answer from the page'))])
    throw new Error(`${error.message}\nThe page: ${answer}`)
  })
  expect(await isOldPage(page)).toBe(false)
}

test('a new version waits for the wood, and the child and their progress stay', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/pattern/short-a')
  await publishNewVersion(page)
  await comeBack(page)
  await expect(page.locator('.board')).toBeVisible()
  await page.waitForTimeout(300)
  expect(await isOldPage(page)).toBe(true)
  const saved = await page.evaluate(() => localStorage.getItem('storywood'))

  await startsAgain(page, () => page.evaluate(() => void (location.hash = '#/')))
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('storywood'))).toBe(saved)
})

test('a new version starts in the letter garden too, where a child who learns letters opens the app', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.getByRole('button', { name: 'Letters', exact: true }).click()
  await page.getByRole('button', { name: 'Letter garden', exact: true }).click()
  await expect(page.locator('.wood-inside')).toBeVisible()
  await publishNewVersion(page)
  await startsAgain(page, () => page.evaluate(() => void document.dispatchEvent(new Event('visibilitychange'))))
})

test('a new version does not start while progress cannot be saved', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await addChild(page, 'Ada')
  await publishNewVersion(page)
  await comeBack(page)
  await page.waitForTimeout(300)
  expect(await isOldPage(page)).toBe(true)
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
})

test('a new version found earlier does not start once the connection is gone', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/pattern/short-a')
  await publishNewVersion(page)
  await comeBack(page)
  await page.evaluate(() => {
    ;(window as unknown as { site: { gone: boolean } }).site.gone = true
    location.hash = '#/'
  })
  await expect.poll(() => page.evaluate(() => (window as unknown as { site?: { askedWhileGone: number } }).site?.askedWhileGone)).toBe(1)
  await page.waitForTimeout(300)
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  expect(await isOldPage(page)).toBe(true)
})
