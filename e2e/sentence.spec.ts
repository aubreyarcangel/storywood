import { expect, test, type Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'

const RIGHT = 'The cat is on the mat.'

/** Goes past the tricky words to the first short a sentence. */
async function openSentence(page: Page) {
  await page.goto('/#/sentences/short-a')
  for (const word of ['the', 'is', 'on']) {
    await expect(page.getByRole('heading', { name: word, exact: true })).toBeVisible()
    await expectReadable(page)
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await expect(page.getByRole('button', { name: 'mat', exact: true })).toBeVisible()
}

const picture = (page: Page, meaning: string) => page.getByRole('button', { name: meaning })

test('a child reads a sentence, misreads it once, and finds the picture', async ({ page }) => {
  const voice = await giveVoice(page)
  await openSentence(page)
  await expect(picture(page, RIGHT)).toHaveCount(0)

  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, 'The rat is on the mat.').click()
  await expect(page.locator('.sentence-line .is-glowing')).toHaveText('cat')
  await expectReadable(page)
  await expect(picture(page, 'The rat is on the mat.')).toBeDisabled()
  await expect.poll(voice.spoken).toContain('Look at this word again.')

  await picture(page, RIGHT).click()
  await expect.poll(voice.spoken).toContain(RIGHT)
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(picture(page, RIGHT)).toHaveCount(0)

  // The tricky words and the sentence are remembered.
  await page.reload()
  await expect(page.getByRole('button', { name: 'mat', exact: true })).toHaveCount(0)
})

test('if one picture does not load, all four are shown as stand-ins', async ({ page }) => {
  await giveVoice(page)
  await page.route('**/rat-*.webp', (route) => route.abort())
  await openSentence(page)
  await page.getByRole('button', { name: 'I read it!' }).click()
  await expect(picture(page, 'The rat is on the mat.')).toContainText('🐀')
  await expect(picture(page, RIGHT)).toContainText('🐈')
})

test('a double tap on "I read it!" picks nothing', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  const readIt = page.getByRole('button', { name: 'I read it!' })
  await expect(readIt).toBeEnabled()
  const box = (await readIt.boundingBox())!
  const tap = () => page.mouse.click(box.x + 20, box.y + box.height / 2)
  await tap()
  await expect(page.locator('.pictures')).toBeVisible()
  await tap()
  await expect(page.locator('.picture').first()).toBeEnabled()
  await expect(page.locator('.picture.is-faded, .picture.is-right')).toHaveCount(0)
})

test('the voice answers a child who tapped a word for help', async ({ page }) => {
  const voice = await giveVoice(page)
  await openSentence(page)
  await page.getByRole('button', { name: 'mat', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('mat')
  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, 'The rat is on the mat.').click()
  await expect.poll(voice.spoken).toContain('Look at this word again.')
})

/** Misreads *mat*, after tapping it for help or not, and says how many misreadings of short a that left. */
async function misreadMat(page: Page, withHelp: boolean): Promise<number> {
  await giveVoice(page)
  await page.addInitScript(() => {
    const day = '2026-01-01'
    const shortA = {
      metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, steps: 0, gapFrom: day,
      passedCheck: false, wantsPractice: false, readings: [], misreadings: 0,
    }
    const record = { patterns: { 'short-a': shortA }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    const children = [{ id: 'x', name: 'Ada', addedOn: day, record }]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  })
  await openSentence(page)
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeEnabled()
  // Both taps at once, so that "I read it!" cuts the word short.
  await page.evaluate((help) => {
    if (help) document.querySelector<HTMLElement>('.sentence-line [aria-label="mat"]')!.click()
    document.querySelector<HTMLElement>('.step-button')!.click()
  }, withHelp)
  await picture(page, 'The cat is on the hat.').click()
  return page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.patterns['short-a'].misreadings)
}

test('a misreading counts against its pattern', async ({ page }) => {
  expect(await misreadMat(page, false)).toBe(1)
})

test('a word tapped for help never counts, even when it was cut short', async ({ page }) => {
  expect(await misreadMat(page, true)).toBe(0)
})

test('two misses sound the word out and light the answer', async ({ page }) => {
  const voice = await giveVoice(page)
  await openSentence(page)
  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, 'The rat is on the mat.').click()
  await picture(page, 'The cat is on the hat.').click()
  await expect(picture(page, RIGHT)).toHaveClass(/is-glowing/)
  await expect.poll(async () => (await voice.spoken()).slice(-4)).toEqual(['/m/', '/a/', '/t/', 'mat'])
})

test('a double tap on Next does not skip the reading', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, RIGHT).click()
  await page.getByRole('button', { name: 'Next' }).dblclick()
  await expect(page.getByRole('button', { name: 'I read it!' }).or(page.getByRole('button', { name: 'Next' }))).toBeVisible()
  await expect(page.locator('.pictures')).toHaveCount(0)
})

test('a child makes a silly sentence, changes it, and goes back to reading', async ({ page }) => {
  await giveVoice(page)
  // The same words every time. Some have only one place to be, and then the last blank fills itself.
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openSentence(page)
  await page.getByRole('button', { name: 'Make a silly sentence' }).click()
  await expect(page.getByText('Who?')).toBeVisible()
  await page.locator('.word-tile').first().click()
  await expect(page.getByText('In or on?')).toBeVisible()
  await page.locator('.word-tile', { hasText: 'on' }).click()
  await expect(page.getByText('On what?')).toBeVisible()
  await page.locator('.word-tile').first().click()
  await expect(page.getByRole('button', { name: 'Make another' })).toBeVisible()

  await page.getByRole('button', { name: 'Change on' }).click()
  await expect(page.getByText('In or on?')).toBeVisible()
  await page.getByRole('button', { name: 'Back to reading' }).click()
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeVisible()
})

test('nothing runs off the side of the screen', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  expect(await fits()).toBe(true)
  await page.getByRole('button', { name: 'I read it!' }).click()
  expect(await fits()).toBe(true)
})
