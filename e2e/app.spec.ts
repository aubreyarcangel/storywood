import { expect, test } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { makeWords } from './play'

test('the app opens on an iPad that stops at Safari 15', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    for (const name of ['toSorted', 'toReversed', 'toSpliced', 'with', 'findLast', 'findLastIndex']) Reflect.deleteProperty(Array.prototype, name)
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Who is reading?' })).toBeVisible()
})

test('the wood shows only the grades that are on, and remembers them for each child', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  const grade = (name: string) => page.getByRole('button', { name })
  await expect(page.getByRole('group', { name: 'Grades to show' }).getByRole('button')).toHaveText(['K', '1st', '2nd'])
  await grade('First grade').click()
  await grade('Second grade').click()
  await expect(grade('First grade')).toHaveAttribute('aria-pressed', 'false')
  // These have nothing for kindergarten. Every clearing but the treehouse has something for second grade.
  await expect(page.getByRole('button', { name: 'Other vowel sounds' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Vowels with r' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Treehouse' })).toBeVisible()
  // The last one stays on.
  await grade('Kindergarten').click()
  await expect(grade('Kindergarten')).toHaveAttribute('aria-pressed', 'true')

  await page.reload()
  await page.getByRole('button', { name: 'Two letters, one sound' }).click()
  await expect(page.getByTestId('lantern')).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()

  // The address of a hidden clearing leads to the wood, and turning its grade on does not open it.
  await page.goto('/#/clearing/vowels-with-r')
  await expect(page).toHaveURL(/#\/$/)
  await grade('First grade').click()
  await expect(page.getByRole('button', { name: 'Vowels with r' })).toBeVisible()

  await addChild(page, 'Ben')
  await expect(grade('Second grade')).toHaveAttribute('aria-pressed', 'true')
})

test('a child goes from the wood to a pattern, taps its word and comes back', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await page.getByRole('button', { name: 'Short vowels' }).click()
  await expect(page.getByTestId('lantern')).toBeVisible()
  await page.getByRole('button', { name: 'Short a' }).click()
  await makeWords(page)
  await page.getByRole('button', { name: 'cat', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).slice(-4)).toEqual(['/k/', '/a/', '/t/', 'cat'])
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('heading', { name: 'Short vowels' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('heading', { name: 'Storywood' })).toBeVisible()
})
