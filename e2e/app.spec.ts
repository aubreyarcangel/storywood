import { expect, test } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'

test('the app opens on an iPad that stops at Safari 15', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    for (const name of ['toSorted', 'toReversed', 'toSpliced', 'with', 'findLast', 'findLastIndex']) Reflect.deleteProperty(Array.prototype, name)
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Who is reading?' })).toBeVisible()
})

test('a child goes from the wood to a pattern, taps its word and comes back', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await page.getByRole('button', { name: 'Short vowels' }).click()
  await expect(page.getByTestId('lantern')).toBeVisible()
  await page.getByRole('button', { name: 'Short a' }).click()
  await page.getByRole('button', { name: 'cat', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).slice(-4)).toEqual(['/k/', '/a/', '/t/', 'cat'])
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('heading', { name: 'Short vowels' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('heading', { name: 'Storywood' })).toBeVisible()
})
