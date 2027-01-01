import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { reopen } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapEverythingTwice } from './tapTwice'

interface ChapterFile {
  title: string
  trickyWords: string[]
  pictures: { line: string }[]
  paragraphs: string[]
  questions: { ask: string; answer: string; wrong: string[] }[]
}
const BOOK = 'the-last-bed-on-the-train'
const book = JSON.parse(readFileSync(`content/chapter-books/${BOOK}.json`, 'utf8')) as { title: string; patterns: string[]; chapters: ChapterFile[] }
const at = (chapter: number) => `/#/story/${BOOK}-${chapter}`

const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const title = (page: Page, name: string | RegExp) => page.getByRole('heading', { level: 1, name })

/** A child who can read the whole book, was taught its tricky words today, and has read these chapters. */
async function aReader(page: Page, read: number[] = [], patterns = book.patterns) {
  await page.addInitScript(({ id, read, patterns, trickyWords }) => {
    if (localStorage.getItem('storywood')) return
    const now = new Date()
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
    const met = { metOn: today, metBy: 'lesson', finishedOn: today, steps: 0, gapFrom: today, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
    const record = {
      patterns: Object.fromEntries(patterns.map((one) => [one, met])), sentences: {}, bookmarks: {},
      trickyWords: Object.fromEntries(trickyWords.map((word) => [word, today])),
      stories: Object.fromEntries(read.map((n) => [`${id}-${n}`, { finishedOn: today, lastReadOn: today }])),
    }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: today, record }], current: 'x' }))
  }, { id: BOOK, read, patterns, trickyWords: book.chapters.flatMap((chapter) => chapter.trickyWords) })
}

/** Turns to the end of the chapter, with a look at each screen. */
async function readToTheEnd(page: Page, look: () => Promise<void> = async () => {}) {
  const place = page.locator('.story-place')
  const screens = Number((await place.textContent())!.split(' ').at(-1))
  for (let i = 1; i <= screens; i++) {
    await expect(place).toHaveText(`${i} of ${screens}`)
    await look()
    await tap(page, i === screens ? 'I read it!' : 'Next')
  }
}

/** The name on an answer. How many is answered with a number. */
const shown = (answer: string) => ({ one: '1', three: '3', seven: '7', eight: '8' })[answer] ?? answer

async function answerAll(page: Page, chapter: ChapterFile, look: () => Promise<void> = async () => {}) {
  for (const { ask, answer } of chapter.questions) {
    await expect(title(page, ask)).toBeVisible()
    await look()
    await page.getByRole('button', { name: answer, exact: true }).or(page.getByRole('button', { name: shown(answer), exact: true })).first().click()
    await tap(page, 'Next')
  }
}

async function lookAtPictures(page: Page, chapter: ChapterFile, look: () => Promise<void> = async () => {}) {
  for (const { line } of chapter.pictures) {
    const picture = page.getByRole('img', { name: line })
    await expect(picture).toBeVisible()
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await look()
    await tap(page, 'Next')
  }
}

test('a child reads a chapter, looks back after a miss, sees its pictures and goes on to the next', async ({ page }) => {
  const voice = await giveVoice(page)
  await aReader(page)
  await page.goto('/#/treehouse')
  const long = page.getByRole('button', { name: new RegExp(book.title) })
  await expect(long).toContainText('5 chapters')
  await long.click()
  await expect(title(page, book.title)).toBeVisible()
  await expectReadable(page)
  // No picture before its chapter is read, and every chapter can be opened.
  await expect(page.locator('.chapters img')).toHaveCount(0)
  await expect(page.locator('.chapter-card')).toHaveCount(5)
  await page.getByRole('button', { name: /Chapter 1/ }).click()
  await expectReadable(page)
  await tap(page, 'I found someone')

  await page.getByRole('button', { name: 'moon', exact: true }).click()
  await expect.poll(voice.spoken).toContain('/m-oo-n/')
  await expect(page.getByRole('img')).toHaveCount(0)
  await readToTheEnd(page, () => expectReadable(page))

  const [first] = book.chapters[0]!.questions
  await expect.poll(voice.spoken).toContain(first!.ask)
  await tap(page, first!.wrong[0]!)
  await tap(page, 'Look back')
  await expect(page.getByText('sleeper train was set to go')).toBeVisible()
  await expectReadable(page)
  await tap(page, 'Close the story')
  await answerAll(page, book.chapters[0]!, () => expectReadable(page))
  await lookAtPictures(page, book.chapters[0]!, () => expectReadable(page))

  await expect(title(page, 'You read chapter 1!')).toBeVisible()
  await expect.poll(voice.spoken).toContain('You read chapter 1!')
  await expectReadable(page)
  await tap(page, 'Smoothly')
  // Who they read to is asked once, so the next chapter starts right away.
  await tap(page, 'Read chapter 2')
  await expect(title(page, /Beds Two and Three/)).toBeVisible()
  await expect(page.locator('.story-place')).toBeVisible()
})

test('leaving a chapter keeps the place, also when the app is closed', async ({ page }) => {
  await giveVoice(page)
  await aReader(page, [1])
  await page.goto(at(2))
  await tap(page, 'Read by myself')
  await tap(page, 'Next')
  const words = (from: Page) => from.locator('.story-leaf .story-text').first().textContent()
  const before = await words(page)
  await page.locator('.back-to-wood, .story-back').first().click()
  await expect(title(page, book.title)).toBeVisible()
  const later = await reopen(page, '/#/treehouse')
  const long = later.page.getByRole('button', { name: new RegExp(book.title) })
  await expect(long).toContainText('Next: chapter 2')
  await long.click()
  await later.page.getByRole('button', { name: /Chapter 2/ }).click()
  await expect(later.page.locator('.story-place')).toHaveText(/^2 of/)
  expect(await words(later.page)).toBe(before)
})

test('turning the screen keeps the page the child is on', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  await giveVoice(page)
  await aReader(page)
  await page.setViewportSize({ width: 390, height: 700 })
  await page.goto(at(2))
  await tap(page, 'Read by myself')
  for (let i = 0; i < 4; i++) await tap(page, 'Next')
  const text = book.chapters[1]!.paragraphs[4]!
  await expect(page.locator('.chapter-text')).toContainText(text)
  await page.setViewportSize({ width: 1080, height: 810 })
  await expect(page.locator('.chapter-text .story-leaf')).toHaveCount(2)
  await expect(page.locator('.chapter-text')).toContainText(text)
})

test('the last chapter puts the book on the shelf, where it can be read again', async ({ page }) => {
  const voice = await giveVoice(page)
  await aReader(page, [1, 2, 3, 4])
  await page.goto(at(5))
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  await answerAll(page, book.chapters[4]!)
  await lookAtPictures(page, book.chapters[4]!)
  await expect(title(page, book.title)).toBeVisible()
  await expectReadable(page)
  await expect(page.getByRole('button', { name: /^Read chapter/ })).toHaveCount(0)
  await expect.poll(async () => (await voice.spoken()).some((line) => /shelf/.test(line))).toBe(true)
  await tap(page, 'To the treehouse')
  const onShelf = page.locator('section', { has: page.getByRole('heading', { name: 'My shelf' }) }).getByRole('button', { name: new RegExp(book.title) })
  await expect(page.getByRole('button', { name: new RegExp(book.title) })).toHaveCount(1)
  await onShelf.click()
  await expect(page.locator('.chapters img')).toHaveCount(5)
  await page.getByRole('button', { name: /Chapter 1/ }).click()
  await expect(page.getByRole('img', { name: book.chapters[0]!.pictures[0]!.line })).toBeVisible()
})

test('a child who taps everything twice reads a chapter without skipping a thing', async ({ page }) => {
  await giveVoice(page)
  await aReader(page, [1])
  const taps = await tapEverythingTwice(page)
  await page.goto(`/#/story/${BOOK}`)
  await page.getByRole('button', { name: /Chapter 2/ }).click()
  await arrived(page)
  await tap(page, 'Read by myself')
  const settle = () => page.waitForTimeout(700)
  await settle()
  await readToTheEnd(page, settle)
  await answerAll(page, book.chapters[1]!, settle)
  await lookAtPictures(page, book.chapters[1]!, settle)
  await expect(title(page, 'You read chapter 2!')).toBeVisible()
  await settle()
  await tap(page, 'Read chapter 3')
  await expect(page.locator('.story-place')).toHaveText(/^1 of/)
  await taps.hitNothingNew()
})

test('the book is among the first choices only for a child who can read it', async ({ page }) => {
  await giveVoice(page)
  await aReader(page, [], ['short-a', 'short-vowels', 'sh'])
  await page.goto('/#/treehouse')
  await expect(page.locator('section', { has: page.getByRole('heading', { name: 'Ready for you' }) }).getByText(book.title)).toHaveCount(0)
  await expect(page.locator('.more-stories').getByRole('button', { name: new RegExp(book.title) })).toContainText('With a grown-up')
})

const SIZES = [[1080, 810], [810, 1080], [1180, 820], [744, 1133], [375, 667]] as const
for (const [width, height] of SIZES) {
  test(`every screen of every chapter fits, with the way on in sight: ${width} by ${height}`, async ({ page }, info) => {
    test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
    await giveVoice(page)
    await page.setViewportSize({ width, height })
    await aReader(page)
    for (const [i, chapter] of book.chapters.entries()) {
      const fits = async () => {
        await page.evaluate(() => document.fonts.ready)
        const way = page.locator('.story-turn .is-main')
        const over = await page.evaluate(() => ({ sideways: document.documentElement.scrollWidth - innerWidth, leaves: [...document.querySelectorAll('.story-leaf')].filter((leaf) => leaf.scrollHeight > leaf.clientHeight + 1).length }))
        expect.soft(over, `${chapter.title}: ${await page.locator('h1, .story-text').first().textContent()}`).toEqual({ sideways: 0, leaves: 0 })
        if ((await way.count()) > 0) expect.soft(await way.evaluate((button) => button.getBoundingClientRect().bottom + scrollY), chapter.title).toBeLessThanOrEqual(height)
      }
      await page.goto(`/?${i}${at(i + 1).slice(1)}`)
      await tap(page, 'Read by myself')
      await readToTheEnd(page, fits)
      await answerAll(page, chapter, fits)
      await lookAtPictures(page, chapter, fits)
    }
  })
}
