import homepage from '../content/homepage.json' with { type: 'json' }
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { giveVoice } from './fakeVoice'
import { button } from './play'

test('the privacy policy opens at /privacy without a script, and leads back to Storywood', async ({ browser, baseURL }, info) => {
  const context = await browser.newContext({ ...info.project.use, baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy')
  // Wider than the screen would mean sliding sideways to read.
  const main = (await page.locator('main').boundingBox())!
  expect(main.x + main.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.getByRole('link', { name: 'Back to Storywood' }).click()
  await expect(page).toHaveURL(`${baseURL}/`)
  await context.close()
  // The preview server finds privacy.html for /privacy by itself. Vercel does so only with this setting.
  expect(JSON.parse(readFileSync('vercel.json', 'utf8')).cleanUrls).toBe(true)
})

test('the page for grown-ups links to the privacy policy', async ({ page }) => {
  await page.goto('/#/grown-ups')
  await page.getByRole('link', { name: 'Privacy policy' }).click()
  await expect(page).toHaveURL(/\/privacy$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy')
})

// If this fails, either undo what changed or change privacy.html, and its date, before it goes live.
test('what the privacy policy says is true: a name and progress stay on the device, with no cookies and nobody else asked', async ({ page, context, baseURL }) => {
  const asked: { address: string; sent: string }[] = []
  context.on('request', (request) => asked.push({ address: request.url(), sent: `${request.method()} ${request.url()} ${request.postData() ?? ''}` }))
  await giveVoice(page)
  await page.goto('/')
  await page.getByRole('link', { name: homepage.ending.anyway }).click()
  await page.getByLabel('Name').fill('Zebratest')
  await button(page, 'Yes').click()
  await expect(page).toHaveURL(/#\/starting-check$/)
  await expect(page.locator('.word-choice').first()).toBeEnabled()
  await page.locator('.word-choice').first().click()
  for (const place of ['pattern/short-a', 'treehouse', 'sheets', 'grown-ups']) {
    await page.goto(`/#/${place}`)
    await expect(page.locator('button').first()).toBeVisible()
  }
  await page.goto('/privacy')
  const kept = await page.evaluate(() => ({ local: { ...localStorage }, session: sessionStorage.length }))
  expect(Object.keys(kept.local)).toEqual(['storywood'])
  expect(kept.local.storywood).toContain('Zebratest')
  expect(kept.session).toBe(0)
  expect(await context.cookies()).toEqual([])
  expect(asked.length).toBeGreaterThan(5)
  expect(asked.filter(({ address }) => /^(https?|wss?):/.test(address) && new URL(address).origin !== baseURL)).toEqual([])
  expect(asked.filter(({ sent }) => !sent.startsWith('GET ') || sent.includes('Zebratest'))).toEqual([])
})
