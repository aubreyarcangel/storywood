import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'

/** The site now serves a page with a differently named script. Reloading gets the real one again. */
async function publishNewVersion(page: Page) {
  await page.route('/', async (route) => {
    if (route.request().resourceType() === 'document') return route.continue()
    await route.fulfill({ contentType: 'text/html', body: '<script type="module" src="/assets/index-newer.js"></script>' })
  })
  await page.evaluate(() => Object.assign(window, { oldPage: true }))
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

test('a new version waits for the wood, and the child and their progress stay', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/pattern/short-a')
  await publishNewVersion(page)
  await comeBack(page)
  await expect(page.locator('.board')).toBeVisible()
  expect(await isOldPage(page)).toBe(true)
  const saved = await page.evaluate(() => localStorage.getItem('storywood'))

  await page.evaluate(() => void (location.hash = '#/'))
  await expect.poll(() => isOldPage(page).catch(() => true)).toBe(false)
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
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect.poll(() => isOldPage(page).catch(() => true)).toBe(false)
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
  await page.route('/', (route) => route.abort())
  const looked = page.waitForEvent('requestfailed')
  await page.evaluate(() => void (location.hash = '#/'))
  await looked
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  expect(await isOldPage(page)).toBe(true)
})
