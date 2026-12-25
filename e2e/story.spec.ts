import { expect, test, type Page } from '@playwright/test'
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
  await expect.poll(voice.spoken).toContain('/p-i-g/')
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

test('pictures that do not load give way to their stand-ins', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.route('**/*.webp', (route) => route.abort())
  await page.goto('/#/story/the-cake')
  await tap(page, 'Read by myself')
  const finished = page.getByRole('button', { name: 'I read it!' })
  while (!(await finished.isVisible())) await tap(page, 'Next')
  await finished.click()
  await expect(page.getByRole('button', { name: 'pig', exact: true })).toHaveText('🐷')
  await expect(page.locator('.story-choice img')).toHaveCount(0)
  for (const answer of ['pig', 'dish', 'hen']) {
    await tap(page, answer)
    await tap(page, 'Next')
  }
  await expect(page.getByRole('img').getByText('🎂')).toBeVisible()
  await readTo(page, 5)
  await tap(page, 'To the treehouse')
  await expect(page.locator('.shelf-book.is-read .shelf-picture')).toContainText('🐷')
})

test('a double tap on Next or Back turns one page', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/story/the-cake')
  await tap(page, 'Read by myself')
  await readTo(page, 6)
  await expect(page.getByText('1 of 5')).toBeVisible()
  const next = page.getByRole('button', { name: 'Next', exact: true })
  await next.dblclick()
  await expect(page.getByText('2 of 5')).toBeVisible()
  await next.dblclick()
  await expect(page.getByText('3 of 5')).toBeVisible()
  await page.getByRole('button', { name: 'Back', exact: true }).dblclick()
  await expect(page.getByText('2 of 5')).toBeVisible()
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

test('Next stays on the screen under the page with the most words', async ({ page }, info) => {
  test.skip(info.project.name.includes('phone'), 'On a phone the words are under the picture, and the child scrolls')
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/story/the-colorful-boat')
  await tap(page, 'I found someone')
  // Straight to the pictures, as if the reading and the questions were done.
  await page.evaluate(() => {
    const file = JSON.parse(localStorage.getItem('storywood')!)
    Object.assign(file.children[0].record.bookmarks['the-colorful-boat'], { stage: 'pictures', page: 6 })
    localStorage.setItem('storywood', JSON.stringify(file))
  })
  await page.reload()
  await expect(page.getByText('7 of 10')).toBeVisible()
  await expect(page.getByRole('img')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeInViewport({ ratio: 1 })
})
