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

async function answerAll(page: Page, chapter: ChapterFile, look: () => Promise<void> = async () => {}) {
  for (const { ask, answer } of chapter.questions) {
    await expect(title(page, ask)).toBeVisible()
    await look()
    await tap(page, answer)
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
  const long = page.locator('section', { has: page.getByRole('heading', { name: 'Ready for you' }) }).getByRole('button', { name: new RegExp(book.title) })
  await expect(long).toContainText('5 chapters')
  await expect(long).not.toContainText('With a grown-up')
  await long.click()
  await expect(title(page, book.title)).toBeVisible()
  await expectReadable(page)
  // No picture before its chapter is read, and every chapter can be opened.
  await expect(page.locator('.chapters img')).toHaveCount(0)
  await expect(page.locator('.chapter-card')).toHaveCount(5)
  await expect(page.locator('.chapter-card.is-next')).toContainText('Chapter 1')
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
  await page.locator('.back-to-wood').click()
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

test('a child who comes back during the pictures goes on there, and still hears that the chapter is read', async ({ page }) => {
  await giveVoice(page)
  await aReader(page)
  await page.goto(at(1))
  await tap(page, 'I found someone')
  await readToTheEnd(page)
  await answerAll(page, book.chapters[0]!)
  await tap(page, 'Next')
  const second = book.chapters[0]!.pictures[1]!.line
  await expect(page.getByRole('img', { name: second })).toBeVisible()
  const later = await reopen(page, at(1))
  await expect(later.page.getByRole('img', { name: second })).toBeVisible()
  await tap(later.page, 'Next')
  await tap(later.page, 'Next')
  await expect(title(later.page, 'You read chapter 1!')).toBeVisible()
  await expect(later.page.getByText('how did the reading go?')).toBeVisible()
  // From now on it opens to be looked at, with the way out that a story has.
  const again = await reopen(later.page, at(1))
  for (const _ of [1, 2]) await tap(again.page, 'Next')
  await tap(again.page, 'To the treehouse')
  await expect(again.page).toHaveURL(/treehouse/)
})

test('a child who comes back to a question already missed hears it again', async ({ page }) => {
  await giveVoice(page)
  await aReader(page)
  await page.goto(at(1))
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  const [first] = book.chapters[0]!.questions
  await tap(page, first!.wrong[0]!)
  const missed = await reopen(page, at(1))
  await expect.poll(missed.voice.spoken).toEqual([first!.ask])
  await missed.page.waitForTimeout(500)
  expect(await missed.voice.spoken()).toEqual([first!.ask])
  // Left while looking back, it is asked too, and not over the words.
  await tap(missed.page, 'Look back')
  const looking = await reopen(missed.page, at(1))
  await expect(title(looking.page, first!.ask)).toBeVisible()
  await expect.poll(looking.voice.spoken).toEqual([first!.ask])
})

test('the last chapter missing ends the book, whichever it is', async ({ page }) => {
  await giveVoice(page)
  await aReader(page, [1, 3, 4, 5])
  await page.goto(at(2))
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  await answerAll(page, book.chapters[1]!)
  await lookAtPictures(page, book.chapters[1]!)
  await expect(title(page, book.title)).toBeVisible()
  await expect(page.getByRole('button', { name: /^Read chapter/ })).toHaveCount(0)
})

test('a finished book that is read again goes on from chapter to chapter with the words', async ({ page }) => {
  await giveVoice(page)
  await aReader(page, [1, 2, 3, 4, 5])
  // Chapter 2 is left at its pictures.
  await page.goto(at(2))
  await tap(page, 'Read without pictures')
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  await answerAll(page, book.chapters[1]!)
  await expect(page.getByRole('img', { name: book.chapters[1]!.pictures[0]!.line })).toBeVisible()
  await page.goto(at(1))
  // Who they read to is known by now.
  await page.getByRole('button', { name: 'Read without pictures' }).click()
  await readToTheEnd(page)
  await answerAll(page, book.chapters[0]!)
  await lookAtPictures(page, book.chapters[0]!)
  await tap(page, 'Read chapter 2')
  await expect(page.locator('.chapter-text')).toBeVisible()
  await expect(title(page, /Beds Two and Three/)).toBeVisible()
  // From the list it opens at its pictures, as a story on the shelf does.
  await page.locator('.back-to-wood').click()
  await page.getByRole('button', { name: /Chapter 3/ }).click()
  await expect(page.getByRole('img', { name: book.chapters[2]!.pictures[0]!.line })).toBeVisible()
})

test('on a small phone, every page of a chapter and every picture after it opens at its top', async ({ page }) => {
  await giveVoice(page)
  await aReader(page)
  // So low that Next is always below the screen.
  await page.setViewportSize({ width: 375, height: 400 })
  await page.goto(at(1))
  await tap(page, 'Read by myself')
  const turn = async (showing: string, next: string) => {
    const button = page.getByRole('button', { name: 'Next', exact: true })
    await expect(page.locator(`[data-showing="${showing}"]`).first()).toBeAttached()
    await button.scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    await button.click()
    await expect(page.locator(`[data-showing="${next}"]`).first()).toBeAttached()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  }
  const screens = Number((await page.locator('.story-place').textContent())!.split(' ').at(-1))
  for (let i = 0; i < screens - 1; i++) await turn(`reading ${i}`, `reading ${i + 1}`)
  await tap(page, 'I read it!')
  await answerAll(page, book.chapters[0]!)
  await turn('pictures 0', 'pictures 1')
})

test('turning the phone partway down a page of a chapter does not count as turning the page', async ({ page }) => {
  await giveVoice(page)
  await aReader(page)
  await page.setViewportSize({ width: 375, height: 420 })
  await page.goto(at(1))
  await tap(page, 'Read by myself')
  await tap(page, 'Next')
  await expect(page.locator('.story-place')).toHaveText(/^2 of/)
  // Room to scroll either way round.
  await page.evaluate(() => (document.body.style.paddingBottom = '600px'))
  await page.evaluate(() => scrollTo(0, 60))
  await page.setViewportSize({ width: 800, height: 375 })
  await expect(page.locator('.chapter-text')).toHaveClass(/is-spread/)
  // Long enough for a scroll that should not come.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
  // The browser may move it a little itself, to keep the words in view.
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
})

test('a chapter that is too hard to read alone asks for a grown-up, also in the middle of a sitting', async ({ page }) => {
  await giveVoice(page)
  const chapter = (n: number) => (book.chapters[n - 1] as ChapterFile & { patterns: string[] }).patterns
  expect(chapter(3).some((id) => ![...chapter(1), ...chapter(2)].includes(id))).toBe(true)
  await aReader(page, [1], [...new Set([...chapter(1), ...chapter(2)])])
  await page.goto(at(2))
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  await answerAll(page, book.chapters[1]!)
  await lookAtPictures(page, book.chapters[1]!)
  await tap(page, 'Read chapter 3')
  await expect(page.getByText('Find a grown-up to read it with')).toBeVisible()
})

test('a tricky word that is due comes back before a later chapter too', async ({ page }) => {
  const voice = await giveVoice(page)
  await aReader(page, [1])
  await page.goto(at(2))
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  await answerAll(page, book.chapters[1]!)
  await lookAtPictures(page, book.chapters[1]!)
  expect((await voice.spoken()).join()).not.toMatch(/(Spell|Make) /)
  await page.clock.setFixedTime(Date.now() + 5 * 24 * 60 * 60 * 1000)
  await tap(page, 'Read chapter 3')
  await expect.poll(async () => (await voice.spoken()).join()).toMatch(/(Spell|Make) /)
  await expect(page.locator('.chapter-text')).toHaveCount(0)
})

test('a chapter left partway has the bookmark, in the list and on the cover, which holds all it says', async ({ page }, info) => {
  await giveVoice(page)
  if (info.project.name.startsWith('phone')) await page.setViewportSize({ width: 375, height: 667 })
  await aReader(page, [], ['short-a', 'short-vowels'])
  await page.goto(at(3))
  await tap(page, 'Read by myself')
  await tap(page, 'Next')
  await page.locator('.back-to-wood').click()
  await expect(page.locator('.chapter-card.is-next')).toContainText('Chapter 3')
  await page.goto('/#/treehouse')
  const cover = page.getByRole('button', { name: new RegExp(book.title) })
  await expect(cover).toContainText('Next: chapter 3')
  await expect(cover).toContainText('With a grown-up')
  const over = await cover.evaluate((one) => Math.max(...[...one.children].map((part) => part.getBoundingClientRect().bottom)) - one.getBoundingClientRect().bottom)
  expect(over).toBeLessThanOrEqual(0)
  // The book stands far down, and its list opens at the top.
  await cover.click()
  await expect(title(page, book.title)).toBeVisible()
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('the numbers to choose from stand out, and the way to read again keeps clear of the pictures on a phone on its side', async ({ page }) => {
  await giveVoice(page)
  await aReader(page, [1, 2, 3])
  await page.goto(at(4))
  await tap(page, 'Read by myself')
  await readToTheEnd(page)
  await answerAll(page, { ...book.chapters[3]!, questions: book.chapters[3]!.questions.slice(0, 1) })
  await expect(page.locator('.story-number')).toHaveCount(4)
  await expectReadable(page)
  for (const [i, { pictures }] of book.chapters.slice(0, 3).entries()) {
    await page.goto(at(i + 1))
    for (const { line } of pictures) {
      await expect(page.getByRole('img', { name: line })).toBeVisible()
      for (const [width, height] of [[667, 375], [844, 390]] as const) {
        await page.setViewportSize({ width, height })
        const [way, pages, next] = await Promise.all(['.story-without-pictures', '.story-leaf', '.story-turn .is-main'].map((one) => page.locator(one).first().boundingBox()))
        expect(way!.y + way!.height, line).toBeLessThanOrEqual(pages!.y)
        expect(next!.y + next!.height, line).toBeLessThanOrEqual(height)
      }
      await page.locator('.story-turn .is-main').click()
    }
  }
})

const SIZES = [[1080, 810], [810, 1080], [1180, 820], [744, 1133], [375, 667], [390, 844], [667, 375]] as const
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
