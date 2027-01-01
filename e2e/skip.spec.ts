import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { arrived } from './arrived'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const written = JSON.parse(readFileSync('content/skip-lines.json', 'utf8')) as { toWood: string; toStory: string }
const train = JSON.parse(readFileSync('content/chapter-books/the-last-bed-on-the-train.json', 'utf8')) as { chapters: { trickyWords: string[] }[] }
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const record = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)

async function look(page: Page, name: string, device: string) {
  await arrived(page)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${device}-${name}.png` })
  await expectReadable(page, name)
}

async function fits(page: Page, name: string, device: string) {
  await look(page, name, device)
  const over = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])
  expect(Math.max(...over), `${name} does not fit`).toBeLessThanOrEqual(0)
}

test('a grown-up skips the starting check, and can still have it later', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await page.goto('/#/children')
  await page.getByLabel('Name').fill('Ada')
  await look(page, 'adding', info.project.name)
  // The smallest phones scroll to it, as they do to "Not sure".
  await expect(button(page, written.toWood)).toBeInViewport({ ratio: 1 })
  await tapTwice(button(page, written.toWood))
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.locator('.who-is-reading')).toBeVisible()
  expect(await voice.spoken()).toEqual([])
  const { startingCheckOn, patterns } = await record(page)
  expect([startingCheckOn, patterns]).toEqual([undefined, {}])
  await page.goto('/#/grown-ups')
  await expect(button(page, 'Find where to start')).toBeVisible()
})

test('a new reader skips the cards before a chapter, and the next chapter offers the words again', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  const skip = button(page, written.toStory)
  await page.goto('/#/story/the-last-bed-on-the-train-1')
  await expect(skip).toHaveCount(0)
  await page.getByRole('button', { name: 'Read by myself' }).click()
  await expect(page.locator('.tricky-word')).toBeVisible()
  await button(page, 'Next').click()
  await expect(page.locator('.tricky-word')).toHaveAttribute('aria-label', train.chapters[0]!.trickyWords[1]!)
  await expect(button(page, 'Next')).toBeVisible()
  await fits(page, 'cards', info.project.name)
  // The second tap of a double tap on Next goes no further than the next card.
  await tapTwice(button(page, 'Next'))
  const third = train.chapters[0]!.trickyWords[2]!
  await expect(page.locator('.tricky-word')).toHaveAttribute('aria-label', third)
  // Left and opened again, it goes on from the same card.
  await page.reload()
  await expect(page.locator('.tricky-word')).toHaveAttribute('aria-label', third)
  // The button does not wait for the voice, and stops it.
  await voice.hold(true)
  await button(page, 'Hear it again').click()
  await tapTwice(skip)
  await expect(page.locator('.story-place')).toHaveText(/^1 of /)
  await expect(page.locator('.tricky-word')).toHaveCount(0)
  await voice.hold(false)
  const before = (await voice.spoken()).length
  await page.waitForTimeout(300)
  expect((await voice.spoken()).length, 'the card talks on over the story').toBe(before)
  // Only the words the child heard and went on from are taught. A skipped one still says itself in the story.
  expect(Object.keys((await record(page)).trickyWords).sort()).toEqual(train.chapters[0]!.trickyWords.slice(0, 2).sort())
  const skipped = train.chapters[0]!.trickyWords.slice(2)
  const onPage = page.locator('.sounded-word').filter({ hasText: new RegExp(`^\\W*(${skipped.join('|')})\\W*$`) }).first()
  const word = (await onPage.textContent())!.replace(/\W/g, '')
  await onPage.click()
  await expect.poll(async () => (await voice.spoken()).slice(before)).toContain(word)
  await page.goto('/#/story/the-last-bed-on-the-train-2')
  await page.getByRole('button', { name: 'Read by myself' }).or(page.locator('.tricky-word')).first().waitFor()
  if (await page.getByRole('button', { name: 'Read by myself' }).isVisible()) await page.getByRole('button', { name: 'Read by myself' }).click()
  await expect(page.locator('.tricky-word')).toBeVisible()
  await expect(skip).toBeVisible()
})

test('the last three cards have no way past them', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/story/the-last-bed-on-the-train-5')
  await page.getByRole('button', { name: 'Read by myself' }).click()
  const words = train.chapters[4]!.trickyWords
  const places: number[] = []
  for (const [i, word] of words.entries()) {
    await expect(page.locator('.tricky-word')).toHaveAttribute('aria-label', word)
    await expect(button(page, written.toStory)).toHaveCount(words.length - i > 3 ? 1 : 0)
    await expect(button(page, 'Next')).toBeVisible()
    places.push((await button(page, 'Next').boundingBox())!.y)
    await button(page, 'Next').click()
  }
  expect(Math.max(...places) - Math.min(...places), 'the cards move when the button goes').toBeLessThan(2)
  await expect(page.locator('.story-place')).toBeVisible()
})
