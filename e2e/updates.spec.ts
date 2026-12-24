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
const comeBack = (page: Page) =>
  Promise.all([page.waitForResponse((response) => new URL(response.url()).pathname === '/'), page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))])
const isOldPage = (page: Page) => page.evaluate(() => 'oldPage' in window)

test('a new version waits for the wood, and the child and their progress stay', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/pattern/short-a')
  await publishNewVersion(page)
  await comeBack(page)
  await expect(page.getByRole('button', { name: 'cat', exact: true })).toBeVisible()
  expect(await isOldPage(page)).toBe(true)
  const saved = await page.evaluate(() => localStorage.getItem('storywood'))

  await page.evaluate(() => void (location.hash = '#/'))
  await expect.poll(() => isOldPage(page).catch(() => true)).toBe(false)
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('storywood'))).toBe(saved)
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

test('a browser on an iPad asks for the home screen before play starts', async ({ page }) => {
  await page.addInitScript(() => Object.assign(navigator, { standalone: false }))
  await page.goto('/')
  await expect(page.getByText('First add Storywood to the home screen')).toBeVisible()
  await page.addInitScript(() => Object.assign(navigator, { standalone: true }))
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Who is reading?' })).toBeVisible()
  await expect(page.getByText('First add Storywood to the home screen')).toBeHidden()
})
