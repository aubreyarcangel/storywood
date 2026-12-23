import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'

const savedChildren = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('storywood') ?? '{"children":[]}').children)

const PATTERNS = ['short-a', 'short-vowels', 'sh', 'a_e', 'o_e', 'ou']

test('a new child answers the starting check by ear, and it finds what they have', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/')
  await page.getByLabel('Name').fill('Ada')
  await page.getByRole('button', { name: 'Start' }).click()
  // Two right answers find each pattern. The first question comes after one line of instruction.
  for (let asked = 2; asked < 2 + 2 * PATTERNS.length; asked++) {
    await expect.poll(async () => (await voice.spoken()).length).toBe(asked)
    await page.getByRole('button', { name: (await voice.spoken()).at(-1)!, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Go to the wood' }).click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  const { patterns } = (await savedChildren(page))[0].record
  expect(PATTERNS.map((id) => patterns[id]?.metBy)).toEqual(PATTERNS.map(() => 'starting check'))
})

test('the starting check waits when there is no sound', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/')
  await voice.silence(true)
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('alert')).toContainText('No sound')
  await expect(page.locator('.word-choice').first()).toBeDisabled()
  await voice.silence(false)
  await page.getByRole('button', { name: 'Hear it again' }).click()
  await expect(page.locator('.word-choice').first()).toBeEnabled()
})

test('two children share a device, and a grown-up renames and removes one', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await addChild(page, 'Ben')
  await page.getByRole('button', { name: 'Change child: Ben' }).click()
  await page.getByRole('button', { name: 'Ada' }).click()
  await page.getByRole('button', { name: 'Change child: Ada' }).click()
  await page.getByRole('button', { name: 'For grown-ups' }).click()

  const ada = page.getByRole('listitem').filter({ hasText: 'Ada' })
  await ada.getByRole('button', { name: 'Rename' }).click()
  await page.getByLabel('New name').fill('Ada B')
  await page.getByRole('button', { name: 'Save name' }).click()
  await page.getByRole('listitem').filter({ hasText: 'Ben' }).getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByRole('button', { name: 'Remove Ben' })).toBeDisabled()
  await page.getByLabel('Type “remove”').fill('Remove')
  await page.getByRole('button', { name: 'Remove Ben' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  expect((await savedChildren(page)).map((c: { name: string }) => c.name)).toEqual(['Ada B'])
})

test('a backup brings a child back, and a wrong file changes nothing', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/grown-ups')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save a backup' }).click()
  const path = await (await download).path()

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByLabel('Restore a backup').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('no') })
  await expect(page.getByRole('status')).toContainText('not a Storywood backup')
  await page.getByLabel('Restore a backup').setInputFiles(path)
  await expect(page.getByRole('status')).toHaveText('Restored 1 child.')
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
})

test('a grown-up is told when the device will not save, and play goes on', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await addChild(page, 'Ada')
  await expect(page.getByRole('alert')).toContainText('not saving progress')
  await expect(page.getByRole('button', { name: 'Short vowels' })).toBeVisible()
})
