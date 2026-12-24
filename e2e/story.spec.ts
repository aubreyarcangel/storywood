import { expect, test, type Page } from '@playwright/test'
import gotYou from '../content/stories/got-you.json' with { type: 'json' }
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'

const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()

/** Goes on this many times, looking at each screen on the way. */
async function readTo(page: Page, times: number) {
  for (let i = 0; i < times; i++) {
    await expectReadable(page)
    await tap(page, 'Next')
  }
}

test('a child reads a story to someone, answers, sees the pictures and finds it on the shelf', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await tap(page, 'Treehouse')
  await page.getByRole('button', { name: /The Cake/ }).click()
  await expectReadable(page)
  await page.getByRole('button', { name: 'I found someone' }).click()

  // The Cake has six tricky words, each taught before the first page.
  await expect(page.getByRole('heading', { name: 'a', exact: true })).toBeVisible()
  await readTo(page, 6)

  await tap(page, 'pig')
  await expect.poll(voice.spoken).toContain('/i/')
  await expect(page.getByText('The pictures come when you have read the story.')).toBeVisible()
  await expect(page.getByRole('img')).toHaveCount(0)
  await readTo(page, 4)
  await tap(page, 'I read it!')

  await expect.poll(voice.spoken).toContain('Who made the cake?')
  await tap(page, 'hen')
  await expectReadable(page)
  await page.getByRole('button', { name: 'Look back' }).click()
  await expect(page.getByText('made a big cake')).toBeVisible()
  await expectReadable(page)
  await tap(page, 'Close the story')
  await tap(page, 'pig')
  await tap(page, 'Next')
  await tap(page, 'dish')
  await tap(page, 'Next')
  await tap(page, 'hen')
  await tap(page, 'Next')

  // The made picture, loaded, and not the stand-in.
  await expect(page.getByRole('img')).toHaveJSProperty('tagName', 'IMG')
  await expect.poll(() => page.getByRole('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await readTo(page, 5)
  await expectReadable(page)
  await tap(page, 'With a little help')
  await tap(page, 'To the treehouse')
  await page.reload()
  await expect(page.getByText('Read a story and it will live here.')).toBeHidden()
})

test('a page whose picture is not made yet is filled by its stand-in', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await tap(page, 'Treehouse')
  await page.getByRole('button', { name: gotYou.title }).click()
  await page.getByRole('button', { name: 'Read by myself' }).click()
  const question = page.getByRole('heading', { name: gotYou.questions[0]!.ask })
  const next = page.getByRole('button', { name: /^(Next|I read it!)$/ })
  while (!(await question.isVisible())) await next.click()
  for (const { answer } of gotYou.questions) {
    await tap(page, answer)
    await tap(page, 'Next')
  }
  const [frame, leaf] = await Promise.all([page.getByRole('img').boundingBox(), page.locator('.is-picture').boundingBox()])
  expect(frame!.width).toBeGreaterThan(leaf!.width * 0.8)
})

test('leaving a story partway loses nothing', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await tap(page, 'Treehouse')
  await page.getByRole('button', { name: /The Cake/ }).click()
  await page.getByRole('button', { name: 'Read by myself' }).click()
  await readTo(page, 7)
  await expect(page.getByText('2 of 5')).toBeVisible()
  await tap(page, 'Back to the wood')
  await page.reload()
  await tap(page, 'Treehouse')
  await page.getByRole('button', { name: /The Cake/ }).click()
  await expect(page.getByText('2 of 5')).toBeVisible()
})

test('having no sound does not keep a child from reading, and teaches no tricky words', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await voice.silence(true)
  await tap(page, 'Treehouse')
  await page.getByRole('button', { name: /The Cake/ }).click()
  await page.getByRole('button', { name: 'I found someone' }).click()
  await readTo(page, 6)
  await expect(page.getByText('The pictures come when you have read the story.')).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('storywood') ?? '{}'))
  expect(saved.children[0].record.trickyWords).toEqual({})
})
