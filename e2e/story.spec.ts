import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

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

for (const standStill of [false, true]) {
  test(`a double tap on Next or Back turns one page${standStill ? ', also when the iPad stands still' : ''}`, async ({ page }) => {
    await giveVoice(page)
    await addChild(page, 'Ada')
    await page.goto('/#/story/the-cake')
    await tap(page, 'Read by myself')
    await readTo(page, 6)
    await expect(page.getByText('1 of 5')).toBeVisible()
    const next = page.getByRole('button', { name: 'Next', exact: true })
    await tapTwice(next, { standStill })
    await expect(page.getByText('2 of 5')).toBeVisible()
    await tapTwice(next, { standStill })
    await expect(page.getByText('3 of 5')).toBeVisible()
    await tapTwice(page.getByRole('button', { name: 'Back', exact: true }), { standStill })
    await expect(page.getByText('2 of 5')).toBeVisible()
  })
}

test('no button in a story takes the second tap of a double tap on the screen before', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/story/the-cake')
  await tap(page, 'Read by myself')
  await readTo(page, 10)
  // What a finger would touch on each button, just after a tap has brought it.
  const touchedAfter = (name: string) =>
    page.getByRole('button', { name, exact: true }).evaluate(async (first) => {
      ;(first as HTMLElement).click()
      await new Promise((done) => setTimeout(done, 150))
      const buttons = [...document.querySelectorAll('.story button:not(:disabled)')]
      return [...new Set(buttons.map((button) => {
        button.scrollIntoView({ block: 'center' })
        const { x, y, width, height } = button.getBoundingClientRect()
        return document.elementFromPoint(x + width / 2, y + height / 2)?.className
      }))]
    })
  for (const name of ['I read it!', 'hen', 'Look back', 'Close the story', 'pig', 'Next', 'dish', 'Next', 'hen', 'Next']) {
    await page.getByRole('button', { name, exact: true }).click({ trial: true })
    const wrong = name === 'hen' && (await page.getByText('Who made the cake?').isVisible())
    // A wrong answer opens no new screen, and the child may try again at once.
    expect(await touchedAfter(name), name).toEqual(wrong ? expect.not.arrayContaining(['arriving']) : ['arriving'])
  }
  await expect(page.getByText('1 of 5')).toBeVisible()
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
