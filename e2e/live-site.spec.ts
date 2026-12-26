import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { build, preview, type PreviewServer } from 'vite'
import homepage from '../content/homepage.json' with { type: 'json' }
import { showsNow } from './shows'
import { giveVoice } from './fakeVoice'
import { button } from './play'

// The other tests play the app with its drafts. This one builds the site that children have now.
let site: PreviewServer | undefined
let folder: string

test.beforeAll(async ({ browserName }, info) => {
  // One build is enough, in one engine.
  if (info.project.name !== 'ipad' || browserName !== 'chromium') return
  folder = mkdtempSync(join(tmpdir(), 'storywood-live-'))
  process.env.VERCEL_ENV = 'production'
  await build({ logLevel: 'error', build: { outDir: folder, emptyOutDir: true } })
  delete process.env.VERCEL_ENV
  site = await preview({ logLevel: 'error', build: { outDir: folder }, preview: { port: 0 } })
})

test.afterAll(async () => {
  await site?.close()
  if (folder) rmSync(folder, { recursive: true })
})

test('the live site has Start until the way to the letters is approved, and a new child begins with words', async ({ page }, info) => {
  test.skip(info.project.name !== 'ipad', 'Only the iPad has the build')
  await giveVoice(page)
  const address = site!.resolvedUrls!.local[0]!
  await page.goto(address)
  // The homepage comes first once it is approved.
  if (homepage.approval === 'approved') await page.getByRole('link', { name: homepage.start }).first().click()
  await page.getByLabel('Name').fill('Ada')
  if (showsNow) {
    await expect(button(page, 'Start')).toHaveCount(0)
    await button(page, 'Yes').click()
  } else {
    await expect(button(page, 'Not yet')).toHaveCount(0)
    await button(page, 'Start').click()
  }
  await expect(page).toHaveURL(/#\/starting-check$/)
  await expect(page.locator('.word-choice').first()).toBeEnabled()
  if (!showsNow) {
    await page.goto(`${address}#/letter-check`)
    await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  }
})
