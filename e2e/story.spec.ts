import { readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { partwayThrough, type StoryFile, storyFiles } from './bookmarks'
import { addChild } from './children'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapEverythingTwice, tapTwice } from './tapTwice'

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
      // The way back to the wood is on every screen, in the same place.
      const buttons = [...document.querySelectorAll('.story button:not(:disabled, .back-to-wood)')]
      return buttons.flatMap((button) => {
        button.scrollIntoView({ block: 'center' })
        const { x, y, width, height } = button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(x + width / 2, y + height / 2)) ? [button.className] : []
      })
    })
  for (const name of ['I read it!', 'hen', 'Look back', 'Close the story', 'pig', 'Next', 'dish', 'Next', 'hen', 'Next']) {
    await page.getByRole('button', { name, exact: true }).click({ trial: true })
    const wrong = name === 'hen' && (await page.getByText('Who made the cake?').isVisible())
    const touched = await touchedAfter(name)
    // An answer opens no new screen. After a wrong one the child may try again at once, and after a right one Next has only just come.
    if (wrong) expect(touched, name).toContain('story-choice')
    else if (['pig', 'dish', 'hen'].includes(name)) expect(touched, name).toEqual(['story-hear', 'story-choice is-answer'])
    else expect(touched, name).toEqual([])
  }
  await expect(page.getByText('1 of 5')).toBeVisible()
  // "Hear this page" stays when a page turns, and moves with the length of the words above it.
  await page.getByRole('button', { name: 'Next', exact: true }).click({ trial: true })
  expect(await touchedAfter('Next')).toEqual([])
  await expect(page.getByText('2 of 5')).toBeVisible()
})

for (const sound of [true, false]) test(`a child who taps everything twice reads a story to the end${sound ? '' : ', without sound'}`, async ({ page }) => {
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await addChild(page, 'Ada')
  if (!sound) await voice.silence(true)
  await page.goto('/#/story/the-cake')
  await tap(page, 'Read by myself')
  await readTo(page, 6)
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`${i} of 5`)).toBeVisible()
    await tap(page, i < 5 ? 'Next' : 'I read it!')
  }
  for (const name of ['hen', 'Look back', 'Close the story', 'pig', 'Next', 'dish', 'Next', 'hen', 'Next']) await tap(page, name)
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`${i} of 5`)).toBeVisible()
    await tap(page, 'Next')
  }
  await tap(page, 'To the treehouse')
  await expect(page.locator('.shelf-book.is-read')).toBeVisible()
  await twice.hitNothingNew()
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

/** A child who has read The Cake, and was taught its tricky words on `taughtOn`, or today, so that none is due. Whatever the app saves later stays. */
async function withTheCakeRead(page: Page, taughtOn?: string, alsoRead: string[] = []) {
  await page.addInitScript(({ taughtOn, alsoRead }) => {
    if (localStorage.getItem('storywood')) return
    const day = '2026-01-01'
    const taught = taughtOn ?? new Date().toLocaleDateString('en-CA')
    const trickyWords = Object.fromEntries(['a', 'the', 'have', 'some', 'and', 'I'].map((word) => [word, taught]))
    const record = { patterns: {}, sentences: {}, bookmarks: {}, stories: Object.fromEntries(['the-cake', ...alsoRead].map((id) => [id, { finishedOn: day, lastReadOn: day }])), trickyWords }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, record }], current: 'x' }))
  }, { taughtOn, alsoRead })
  await page.goto('/#/treehouse')
}
const recordOf = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)
const openTheCake = (page: Page) => page.locator('.shelf-book.is-read').click()
const withoutPictures = 'Read without pictures'

test('on a small phone, every page a child turns to opens at its top', async ({ page }) => {
  await giveVoice(page)
  await withTheCakeRead(page)
  // So low that Next is always below the screen, with pictures and without.
  await page.setViewportSize({ width: 375, height: 420 })
  await openTheCake(page)
  const turn = async (button: string, count: string) => {
    await page.getByRole('button', { name: button, exact: true }).scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    await tap(page, button)
    await expect(page.getByText(count)).toBeVisible()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  }
  await turn('Next', '2 of 5')
  await turn('Next', '3 of 5')
  // And so does the treehouse after the last one.
  for (let i = 3; i < 5; i++) await tap(page, 'Next')
  await page.evaluate(() => (document.body.style.paddingBottom = '600px'))
  await page.evaluate(() => scrollTo(0, 100))
  await tap(page, 'To the treehouse')
  await expect(page.locator('.treehouse')).toBeVisible()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('on a small phone, the end of a story opens at its top', async ({ page }) => {
  await giveVoice(page)
  await page.setViewportSize({ width: 375, height: 420 })
  const story = storyFiles[0]!
  await partwayThrough(page, [story], ({ pages }) => ({ stage: 'pictures', page: pages.length - 1 }))
  await page.goto(`/#/story/${story.id}`)
  const next = page.getByRole('button', { name: 'Next', exact: true })
  await expect(next).toBeVisible()
  // Room to scroll, whatever the end of this story leaves.
  await page.evaluate(() => (document.body.style.paddingBottom = '600px'))
  await next.scrollIntoViewIfNeeded()
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await next.click()
  await expect(page.locator('.story[data-stage="done"]')).toBeVisible()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('a finished book opens at its pictures, and looking at them is not a reading', async ({ page }) => {
  const voice = await giveVoice(page)
  await withTheCakeRead(page)
  await expect(page.locator('.shelf-book.is-read')).toBeVisible()
  const before = await recordOf(page)
  await openTheCake(page)
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`${i} of 5`)).toBeVisible()
    await expect(page.getByRole('img')).toHaveJSProperty('tagName', 'IMG')
    await expectReadable(page)
    if (i === 1) {
      await tap(page, 'Read it to me')
      await expect.poll(voice.spoken).toContain('The pig made a big cake.')
      await tap(page, 'pig')
    }
    if (i < 5) await tap(page, 'Next')
  }
  await tap(page, 'To the treehouse')
  await expect(page.locator('.shelf-book.is-read')).toBeVisible()
  expect(await recordOf(page)).toEqual(before)
})

test('a tricky word that is due waits until a finished book is read without pictures', async ({ page }) => {
  const voice = await giveVoice(page)
  await withTheCakeRead(page, '2026-01-01')
  await openTheCake(page)
  await expect(page.getByText('1 of 5')).toBeVisible()
  expect((await voice.spoken()).join()).not.toMatch(/Spell|Make|Tap/)
  await tap(page, withoutPictures)
  await expect.poll(async () => (await voice.spoken()).join()).toMatch(/(Spell|Make) (the|have|some|and)\./)
  await expect(page.getByRole('button', { name: 'Read by myself' })).toBeHidden()
})

test('a finished book can be read without pictures again, and that counts', async ({ page }) => {
  await giveVoice(page)
  await withTheCakeRead(page)
  await openTheCake(page)
  await tap(page, withoutPictures)
  await tap(page, 'Read by myself')
  await expect(page.getByText('The pictures come when you have read the story.')).toBeVisible()
  await readTo(page, 4)
  await tap(page, 'I read it!')
  for (const answer of ['pig', 'Next', 'dish', 'Next', 'hen', 'Next']) await tap(page, answer)
  await readTo(page, 5)
  await expect(page.getByText('It is on your shelf!')).toBeVisible()
  const { finishedOn, lastReadOn } = (await recordOf(page)).stories['the-cake']
  expect(finishedOn).toBe('2026-01-01')
  expect(lastReadOn > finishedOn).toBe(true)
})

test('a second reading left partway still shows the pictures first, and goes on where it stopped', async ({ page }) => {
  await giveVoice(page)
  await withTheCakeRead(page)
  await openTheCake(page)
  await tap(page, withoutPictures)
  await tap(page, 'Read by myself')
  await tap(page, 'Next')
  await expect(page.getByText('2 of 5')).toBeVisible()
  await tap(page, 'Back to the wood')
  await tap(page, 'Treehouse')
  await openTheCake(page)
  await expect(page.getByText('1 of 5')).toBeVisible()
  await expect(page.getByRole('img')).toBeVisible()
  await readTo(page, 4)
  await tap(page, 'To the treehouse')
  await openTheCake(page)
  await tap(page, withoutPictures)
  await expect(page.getByText('2 of 5')).toBeVisible()
  await expect(page.getByText('The pictures come when you have read the story.')).toBeVisible()
  // Once it has come to its pictures it goes on there, so that finishing it counts.
  await readTo(page, 3)
  await tap(page, 'I read it!')
  for (const answer of ['pig', 'Next', 'dish', 'Next', 'hen', 'Next', 'Next']) await tap(page, answer)
  await page.reload()
  await expect(page.getByText('2 of 5')).toBeVisible()
  await expect(page.getByRole('button', { name: withoutPictures })).toBeHidden()
  await readTo(page, 4)
  await expect(page.getByText('It is on your shelf!')).toBeVisible()
})

test('a child who taps everything twice looks at a finished book one page at a time', async ({ page }) => {
  await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await withTheCakeRead(page)
  await openTheCake(page)
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`${i} of 5`)).toBeVisible()
    await tap(page, i < 5 ? 'Next' : 'To the treehouse')
  }
  await openTheCake(page)
  await expect(page.getByText('1 of 5')).toBeVisible()
  await tap(page, withoutPictures)
  await expect(page.getByRole('button', { name: withoutPictures })).toBeHidden()
  await twice.hitNothingNew()
})

test('the way to read without pictures keeps clear of the way out and the book, and the last page fits', async ({ page }) => {
  await giveVoice(page)
  await withTheCakeRead(page, undefined, ['the-slow-race'])
  await page.goto('/#/story/the-slow-race')
  await readTo(page, 9)
  // "10 of 10" is as long as it gets.
  await expect(page.getByText('10 of 10')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const { width: own, height } = page.viewportSize()!
  for (const width of [own, 414, 401, 400, 375, 320]) {
    await page.setViewportSize({ width, height })
    const room = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      const [again, out, book, place, next] = ['.story-without-pictures', '.back-to-wood', '.story-book', '.story-place', '.story-turn .is-main'].map(box)
      return { fromOut: again!.left - out!.right, aboveBook: book!.top - again!.bottom, besidePlace: next!.left - place!.right, inBook: Math.round(book!.right - next!.right) }
    })
    for (const [where, left] of Object.entries(room)) expect(left, `${where} at ${width}`).toBeGreaterThanOrEqual(0)
  }
})

test('a finished book opens at the top, however far down the shelf was', async ({ page }) => {
  await giveVoice(page)
  await page.setViewportSize({ width: 844, height: 390 })
  await withTheCakeRead(page)
  await page.locator('.shelf-book.is-read').evaluate((book) => book.scrollIntoView())
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await openTheCake(page)
  await expect(page.getByText('1 of 5')).toBeVisible()
  await expect(page.getByRole('button', { name: withoutPictures })).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('when the arrow asks for a story again, a finished book opens to be read, once', async ({ page }) => {
  await giveVoice(page)
  // Every story is read and two checks are done today, with none read lately. The same child as above, further on.
  await page.addInitScript(({ patterns, stories }) => {
    if (localStorage.getItem('storywood')) return
    const day = '2026-01-01'
    const today = new Date().toLocaleDateString('en-CA')
    const finished = { metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, steps: 1, gapFrom: day, passedCheck: true, wantsPractice: false, readings: [], misreadings: 0 }
    const trickyWords = Object.fromEntries(['a', 'the', 'have', 'some', 'and', 'I'].map((word) => [word, today]))
    const record = {
      patterns: Object.fromEntries(patterns.map((id, i) => [id, i < 2 ? { ...finished, gapFrom: today, checkedOn: today } : finished])),
      sentences: {}, bookmarks: {}, trickyWords, stories: Object.fromEntries(stories.map((id) => [id, { finishedOn: day, lastReadOn: day }])),
    }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, record }], current: 'x' }))
  }, { patterns: ['short-a', 'short-vowels', 'sh', 'a_e', 'o_e', 'ou'], stories: readdirSync('content/stories').filter((file) => file !== 'lines.json').map((file) => file.replace('.json', '')) })
  // Its tip is a short way above what it points at.
  const besideTreehouse = async () => {
    await page.goto('/#/')
    const [arrow, treehouse] = await Promise.all([page.getByTestId('pointer').boundingBox(), page.getByRole('button', { name: 'Treehouse' }).boundingBox()])
    // On a phone there are clearings straight under the treehouse, so both directions count.
    const apart = (from: 'x' | 'y', size: 'width' | 'height') => Math.abs(arrow![from] + arrow![size] / 2 - treehouse![from] - treehouse![size] / 2)
    return apart('x', 'width') < treehouse!.width / 2 + arrow!.width && apart('y', 'height') < treehouse!.height / 2 + arrow!.height
  }
  await page.goto('/#/')
  await expect.poll(besideTreehouse).toBe(true)
  await page.goto('/#/treehouse')
  const book = page.getByRole('button', { name: /The Cake/ })
  await book.click()
  await tap(page, 'Read by myself')
  await expect(page.getByText('The pictures come when you have read the story.')).toBeVisible()
  await readTo(page, 4)
  await tap(page, 'I read it!')
  for (const answer of ['pig', 'Next', 'dish', 'Next', 'hen', 'Next']) await tap(page, answer)
  await readTo(page, 5)
  await tap(page, 'To the treehouse')
  await book.click()
  await expect(page.getByRole('button', { name: withoutPictures })).toBeVisible()
  await expect.poll(besideTreehouse).toBe(false)
})

/** A child who has met these patterns and read these stories, in the treehouse. */
async function inTheTreehouse(page: Page, patterns: string[], stories: string[], { rememberedOn = '2026-01-01', grades = ['K', '1', '2'] } = {}) {
  await page.addInitScript(({ patterns, stories, rememberedOn, grades }) => {
    if (localStorage.getItem('storywood')) return
    const day = '2026-01-01'
    const met = { metOn: day, metBy: 'lesson', finishedOn: day, steps: 1, gapFrom: rememberedOn, passedCheck: true, wantsPractice: false, readings: [], misreadings: 0 }
    const record = {
      patterns: Object.fromEntries(patterns.map((id) => [id, met])), sentences: {}, bookmarks: {}, trickyWords: {},
      stories: Object.fromEntries(stories.map((id) => [id, { finishedOn: day, lastReadOn: day }])),
    }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, grades, record }], current: 'x' }))
  }, { patterns, stories, rememberedOn, grades })
  await page.goto('/#/treehouse')
}
const firstSix = ['short-a', 'short-vowels', 'sh', 'a_e', 'o_e', 'ou']
const booksUnder = (page: Page, heading: string) => page.locator('section', { has: page.getByRole('heading', { name: heading }) }).locator('.shelf-title')
const headings = (page: Page) => page.getByRole('heading', { level: 2 })

test('up to three ready books come first, then the shelf, then all the others', async ({ page }) => {
  await giveVoice(page)
  await inTheTreehouse(page, firstSix, ['got-you'])
  await expect(headings(page)).toHaveText(['Ready for you', 'My shelf', 'More stories'])
  await expect(booksUnder(page, 'Ready for you')).toHaveText(['Hop In!', 'The Cake', 'The Note'])
  await expect(booksUnder(page, 'My shelf')).toHaveText(['The Cat Hid'])
  // Ready too, but there are three before it. The one after it has patterns this child has not met.
  // The first two are from before the short vowels were mixed, so they no longer come first.
  const others = page.locator('.more-stories .shelf-book')
  await expect(others.nth(0)).toHaveText('The Hat Ran')
  await expect(others.nth(1)).toHaveText('The Fog')
  await expect(others.nth(2)).toHaveText('Snake at the Shop')
  await expect(others.nth(4)).toContainText('With a grown-up')
  await expectReadable(page)
  await page.getByRole('button', { name: 'Hop In!' }).click()
  await expect(page).toHaveURL(/story\/hop-in/)
})

test('a child with nothing ready sees three books to read with a grown-up, and one who has read all that is ready sees the shelf', async ({ page }) => {
  await giveVoice(page)
  await inTheTreehouse(page, [], [])
  await expect(headings(page)).toHaveText([/^With a grown-up/, 'My shelf', 'More stories'])
  await expect(booksUnder(page, 'With a grown-up').first()).toHaveText('The Hat Ran')
  await expect(page.locator('section').first().locator('.shelf-book')).toHaveCount(3)
  await expectReadable(page)
  // The wall behind it is a picture, which expectReadable cannot judge.
  const card = await page.getByText('Read a story and it will live here.').evaluate((line) => getComputedStyle(line).backgroundColor)
  expect(card).toMatch(/^rgb\(/)

  const other = await page.context().newPage()
  await giveVoice(other)
  await other.addInitScript(() => localStorage.removeItem('storywood'))
  await inTheTreehouse(other, ['short-a', 'short-vowels'], ['the-hat-ran', 'the-fog', 'got-you', 'hop-in'])
  await expect(headings(other)).toHaveText(['My shelf', 'More stories'])
})

test('the way out stays on top of the grade buttons that scroll under it', async ({ page }) => {
  await giveVoice(page)
  await inTheTreehouse(page, firstSix, ['got-you'])
  const out = page.getByRole('button', { name: 'Back to the wood' })
  await out.click({ trial: true })
  const covered = await page.evaluate(() => {
    const grades = [...document.querySelectorAll('.more-stories .grade-buttons button')]
    const { left, right, top, height } = document.querySelector('.back-to-wood')!.getBoundingClientRect()
    scrollBy(0, grades[0]!.getBoundingClientRect().top - top)
    const x = grades.map((grade) => grade.getBoundingClientRect()).find((box) => box.left < right && box.right > left)
    // On an iPad the heading is there, and no grade button.
    const over = x ? (Math.max(x.left, left) + Math.min(x.right, right)) / 2 : (left + right) / 2
    return !document.elementFromPoint(over, top + height / 2)?.closest('.back-to-wood')
  })
  expect(covered).toBe(false)
})

test('the grade buttons change only the other stories, stay where they are, and are remembered for each child', async ({ page }) => {
  await giveVoice(page)
  await inTheTreehouse(page, firstSix, ['the-hat-ran', 'the-fog', 'got-you'])
  const others = page.locator('.more-stories .shelf-book')
  const grades = page.getByRole('group', { name: 'Grades to show' }).getByRole('button')
  await expect(grades).toHaveText(['K', '1st', '2nd'])
  const all = await others.count()
  // A button that has just appeared waits a moment, and a tap in that time would make the test scroll.
  await grades.nth(0).click({ trial: true })
  // As far down as the buttons still show, where a shorter page would be pulled the furthest.
  await page.evaluate(() => scrollBy(0, document.querySelector('.more-stories .grade-buttons')!.getBoundingClientRect().top - 4))
  const before = await grades.nth(2).boundingBox()
  // Pressed without Playwright's own scrolling, because on a phone the way out covers part of one up here.
  const press = (n: number) => grades.nth(n).evaluate((grade: HTMLElement) => grade.click())
  await press(2)
  await expect.poll(() => others.count()).toBeLessThan(all)
  await press(1)
  // Every story for kindergarten is further up.
  await expect(page.getByText('No more stories here right now.')).toBeVisible()
  await expectReadable(page)
  expect(await grades.nth(2).boundingBox()).toEqual(before)
  await expect(booksUnder(page, 'Ready for you')).toHaveCount(3)
  await expect(booksUnder(page, 'My shelf')).toHaveCount(3)
  // The last one stays on.
  await grades.nth(0).click()
  await expect(grades.nth(0)).toHaveAttribute('aria-pressed', 'true')

  await page.reload()
  await expect(grades.nth(1)).toHaveAttribute('aria-pressed', 'false')
  await expect(others).toHaveCount(0)
  // The wood still has every grade.
  await tap(page, 'Back to the wood')
  await expect(page.getByRole('button', { name: 'First grade' })).toHaveAttribute('aria-pressed', 'true')
})

test('a new reader finds a first story after the first lesson, and one who reads harder stories is not sent back to it', async ({ page }) => {
  await giveVoice(page)
  await inTheTreehouse(page, ['short-a'], [])
  await expect(booksUnder(page, 'Ready for you')).toHaveText(['The Hat Ran'])

  const further = await page.context().newPage()
  await giveVoice(further)
  await further.addInitScript(() => localStorage.removeItem('storywood'))
  await inTheTreehouse(further, firstSix, ['got-you'])
  await expect(booksUnder(further, 'Ready for you')).toHaveText(['Hop In!', 'The Cake', 'The Note'])
  await expect(further.locator('.more-stories').getByText('The Hat Ran')).toBeVisible()
})

/** Reads The Cake, tapping these pictures for its questions, up to the end. */
async function readTheCake(page: Page, start: string, answers: string[], grades?: string[]) {
  // Remembered today, so no check is due that a listener's mark could stand in for.
  await inTheTreehouse(page, firstSix, [], { rememberedOn: new Date().toLocaleDateString('en-CA'), grades })
  await page.goto('/#/story/the-cake')
  await page.getByRole('button', { name: start }).click()
  const finished = page.getByRole('button', { name: 'I read it!' })
  while (!(await finished.isVisible())) await tap(page, 'Next')
  await finished.click()
  for (const answer of answers) await tap(page, answer)
  await readTo(page, 5)
}
/** A wrong picture and then the right one, for each question. */
const missingAll = ['fox', 'pig', 'Next', 'bed', 'dish', 'Next', 'cat', 'hen', 'Next']
const goodToPractice = (page: Page) => page.locator('.children section', { has: page.getByRole('heading', { name: 'Good to practice' }) }).getByRole('listitem')

test('missing the questions after a story brings two of its patterns back, and the arrow leads there', async ({ page }) => {
  await giveVoice(page)
  await readTheCake(page, 'Read by myself', missingAll)
  await tap(page, 'To the treehouse')
  // Still on the shelf: nothing earned is taken away.
  await expect(booksUnder(page, 'My shelf')).toHaveText(['The Cake'])
  // The Cake uses four patterns, all remembered as often, so the two that were taught last.
  const wanted = Object.entries((await recordOf(page)).patterns as Record<string, { wantsPractice: boolean }>).filter(([, one]) => one.wantsPractice)
  expect(wanted.map(([id]) => id)).toEqual(['sh', 'a_e'])
  await page.goto('/#/grown-ups')
  await expect(goodToPractice(page)).toHaveText(['sh ship', 'a_e cake'])
  await page.goto('/#/clearing/two-letters-one-sound')
  const nest = page.getByRole('button', { name: 's and h together.' })
  // The arrow is above the nest. The way out is in the same corner, so it must not be beside that.
  await expect(page.locator('.pointer')).not.toHaveClass(/pointer-by-way-out/)
  await expect.poll(async () => {
    const [arrow, at] = await Promise.all([page.getByTestId('pointer').boundingBox(), nest.boundingBox()])
    return Math.abs(arrow!.x + arrow!.width / 2 - at!.x - at!.width / 2) < at!.width / 2
  }).toBe(true)
  // The first tap says its name. The second opens the lesson to practice, and not a check.
  await nest.click()
  await arrived(page)
  await nest.click()
  await expect(page).toHaveURL(/pattern\/sh$/)
})

test('a listener who says the story was smooth keeps its patterns from coming back', async ({ page }) => {
  await giveVoice(page)
  await readTheCake(page, 'I found someone', missingAll)
  await expect.poll(async () => (await recordOf(page)).patterns.sh.wantsPractice).toBe(true)
  await tap(page, 'Smoothly')
  await page.goto('/#/grown-ups')
  await expect(page.getByRole('heading', { name: 'Still learning' })).toBeVisible()
  await expect(goodToPractice(page)).toHaveCount(0)
})

test('missing the questions brings back only patterns that show', async ({ page }) => {
  await giveVoice(page)
  // With K off, sh has no nest.
  await readTheCake(page, 'Read by myself', missingAll, ['1', '2'])
  const { patterns } = await recordOf(page)
  expect(Object.keys(patterns).filter((id) => patterns[id].wantsPractice)).toEqual(['a_e'])
})

/** A child who has read The Colorful Boat and answered its two questions with pictures, so that why is asked next. */
async function askedWhy(page: Page) {
  await addChild(page, 'Ada')
  await page.goto('/#/story/the-colorful-boat')
  await tap(page, 'Read by myself')
  const finished = page.getByRole('button', { name: 'I read it!' })
  while (!(await finished.isVisible())) await tap(page, 'Next')
  await tap(page, 'I read it!')
  for (const name of ['owl', 'Next', 'rock', 'Next']) await tap(page, name)
  await expect(page.getByRole('heading', { name: 'Why did the boat have orange spots?' })).toBeVisible()
}
const orangeFeet = 'And Frog had orange paint on his feet.'

test('a child answers why, hears an answer without choosing it, and finds the clue', async ({ page }) => {
  const voice = await giveVoice(page)
  await askedWhy(page)
  await expect.poll(voice.spoken).toContain('Why did the boat have orange spots?')
  await expectReadable(page)
  await tap(page, 'Hear it again: The sun made the spots.')
  await expect.poll(voice.spoken).toContain('The sun made the spots.')
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeHidden()
  await tap(page, 'Frog hopped on it.')
  await expectReadable(page)
  await tap(page, 'Next')
  await expect.poll(voice.spoken).toContain('How do you know? Tap the line that gives you a clue.')
  await expectReadable(page)
  await tap(page, orangeFeet)
  // Nothing was missed, so nothing is explained.
  await expect(page.locator('.story-because')).toBeHidden()
  await tap(page, 'Next')
  await expect(page.getByText('1 of 10')).toBeVisible()
  await expect(page.getByRole('img')).toBeVisible()
})

test('a miss on why or its clue opens the page with the clue, without its picture, and is explained at the end', async ({ page }) => {
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await askedWhy(page)
  const again = "Let's read this page again. Look for a clue."
  await tap(page, 'Owl painted it yellow.')
  await expect(page.getByText(again)).toBeVisible()
  await expect(page.locator('.story-text')).toHaveCount(1)
  await expect(page.locator('.story-text')).toContainText('It had orange spots!')
  await expect(page.getByRole('img')).toHaveCount(0)
  await expect.poll(voice.spoken).toContain(again)
  await expectReadable(page)
  await tap(page, 'Back')
  await expect(page.getByRole('button', { name: 'Owl painted it yellow.', exact: true })).toBeDisabled()
  await tap(page, 'The sun made the spots.')
  await expect(page.getByRole('button', { name: 'Frog hopped on it.', exact: true })).toHaveClass(/is-answer/)
  // It holds the clue the child is about to look for.
  await expect(page.locator('.story-because')).toBeHidden()
  await tap(page, 'Next')
  await tap(page, 'They painted all of the boat green.')
  await tap(page, 'Back')
  // Partway through, the child stops and comes back.
  await page.reload()
  // The question again, and not the line about a page that is closed. A reload empties the list of what was said.
  await expect.poll(voice.spoken).toContain('How do you know? Tap the line that gives you a clue.')
  await page.waitForTimeout(300)
  expect(await voice.spoken()).not.toContain(again)
  await tap(page, orangeFeet)
  await expect(page.locator('.story-because')).toContainText('So Frog hopped on the boat')
  await expect.poll(async () => (await voice.spoken()).join()).toContain('So Frog hopped on the boat')
  await expectReadable(page)
  await tap(page, 'Next')
  await expect(page.getByText('1 of 10')).toBeVisible()
  await twice.hitNothingNew()
})

/** Checks that the screen fits sideways at every size, and that the button that goes on is in sight. */
function fitsEverySize(page: Page) {
  const { width: own, height: tall } = page.viewportSize()!
  return async (what: string, goesOn?: string) => {
    for (const [width, height] of [[own, tall], [1024, 768], [768, 1024], [844, 390], [390, 664], [320, 568]] as const) {
      await page.setViewportSize({ width, height })
      // Longer than the smallest phones, and one held sideways, can show at once. There the child scrolls to Next, as in many lessons.
      const scrolls = goesOn === 'Next' && (width === 320 || height === 390)
      if (goesOn && !scrolls) {
        const end = await page.getByRole('button', { name: goesOn, exact: true }).evaluate((button) => button.getBoundingClientRect().bottom)
        expect.soft(end, `${what} at ${width}`).toBeLessThanOrEqual(height)
      }
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${what} at ${width}`).toBeLessThanOrEqual(0)
    }
    await page.setViewportSize({ width: own, height: tall })
  }
}

test('why and its clue fit on every size of screen, with the button that goes on in sight', async ({ page }) => {
  await giveVoice(page)
  await askedWhy(page)
  const { width: own, height: tall } = page.viewportSize()!
  const fits = fitsEverySize(page)
  await fits('why')
  await tap(page, 'Owl painted it yellow.')
  await fits('the page again', 'Back')
  // The clue is the last thing on the page.
  await page.setViewportSize({ width: 844, height: 390 })
  expect(await page.locator('.story-look-back-pages').evaluate((box) => box.scrollHeight - box.clientHeight)).toBeLessThanOrEqual(0)
  await page.setViewportSize({ width: own, height: tall })
  await tap(page, 'Back')
  await tap(page, 'Frog hopped on it.')
  await tap(page, 'Next')
  await tap(page, orangeFeet)
  await fits('the clue, explained', 'Next')
})

test('on a small phone, the way out never lies over a question that is scrolled', async ({ page }) => {
  await giveVoice(page)
  const story = storyFiles.find(({ id }) => id === 'push-or-pull') ?? storyFiles[0]!
  await partwayThrough(page, [story], ({ questions }) => ({ stage: 'questions', choices: questions.map(({ answer, wrong }) => [answer, ...wrong]) }))
  for (const size of [{ width: 375, height: 553 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(size)
    await page.goto(`/?${size.width}#/story/${story.id}`)
    await expect(page.locator('.story-ask')).toBeVisible()
    await arrived(page)
    const box = (await page.locator('.back-to-wood').boundingBox())!
    // Room to scroll on any engine, whatever this story's pictures leave.
    await page.evaluate(() => (document.body.style.paddingBottom = '300px'))
    const speaker = page.locator('.story-ask .story-hear')
    // Until the speaker stands where the way out was.
    await speaker.evaluate((one, top) => scrollTo(0, scrollY + one.getBoundingClientRect().top - top), box.y)
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    // Not with a click, because Playwright scrolls a covered button clear by itself.
    expect(await speaker.evaluate((one) => {
      const { left, top, width, height } = one.getBoundingClientRect()
      return [0.1, 0.5, 0.9].every((at) => one.contains(document.elementFromPoint(left + width * at, top + height / 2)))
    }), `at ${size.width}`).toBe(true)
    // The next question opens at its top, with the way out.
    const ask = page.locator('.story-ask h1')
    const asked = (await ask.textContent())!
    await page.locator('.story-choices button').nth(0).click()
    await tap(page, 'Next')
    await expect(ask).not.toHaveText(asked)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  }
})

test('why and its clue fit for every story that asks why, however long their lines are', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  test.slow()
  await giveVoice(page)
  const answered = { right: true, scored: true }
  await partwayThrough(page, storyFiles.filter(({ why }) => why), ({ questions, why }) => ({
    stage: 'questions',
    question: questions.length,
    answers: questions.map(() => answered),
    choices: [...questions, why!, { answer: why!.clue.line, wrong: why!.clue.wrong }].map(({ answer, wrong }) => [answer, ...wrong]),
  }))
  const fits = fitsEverySize(page)
  for (const { id, title, why } of storyFiles) {
    if (!why) continue
    await page.goto(`/?${id}#/story/${id}`)
    await expect(page.getByRole('heading', { name: why.ask })).toBeVisible()
    await tap(page, why.wrong[0]!)
    await fits(`${title}: the page again`, 'Back')
    await tap(page, 'Back')
    await tap(page, why.answer)
    await fits(`${title}: why`, 'Next')
    await tap(page, 'Next')
    await tap(page, why.clue.line)
    await expect(page.locator('.story-because')).toBeVisible()
    await fits(`${title}: the clue, explained`, 'Next')
  }
})

/** A child who has read these stories and answered their questions with pictures, so that what a word means is asked next. */
const atItsMeaning = (page: Page, stories: StoryFile[]) =>
  partwayThrough(page, stories, ({ questions, meaning }) => ({
    stage: 'questions',
    question: questions.length,
    answers: questions.map(() => ({ right: true, scored: true })),
    choices: [...questions, meaning!].map(({ answer, wrong }) => [answer, ...wrong]),
  }))

async function askedLimb(page: Page) {
  const photo = storyFiles.filter(({ id }) => id === 'the-big-elephant-photo')
  await atItsMeaning(page, photo)
  await page.goto('/#/story/the-big-elephant-photo')
  await expect(page.getByRole('heading', { name: 'What does limb mean in this story?' })).toBeVisible()
  return photo[0]!.meaning!
}

test('a child works out what a word means from its sentence, and hears the meaning after a right answer too', async ({ page }) => {
  const voice = await giveVoice(page)
  const { because, line } = await askedLimb(page)
  await expect.poll(voice.spoken).toContain('What does limb mean in this story?')
  await expect(page.locator('.story-around')).toHaveText(line)
  await expect(page.locator('.story-around .is-marked')).toHaveText('limb.')
  // On a card, it looked like one more answer.
  await expect(page.locator('.story-around')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(page.locator('.story-because')).toBeHidden()
  await expectReadable(page)
  await tap(page, 'Hear it again: A soft rug.')
  await expect.poll(voice.spoken).toContain('A soft rug.')
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeHidden()
  await tap(page, 'A big branch.')
  await expect(page.locator('.story-because')).toContainText(because)
  await expect.poll(async () => (await voice.spoken()).join()).toContain('a limb is a big branch of a tree')
  await expectReadable(page)
  await tap(page, 'Next')
  await expect(page.getByText('1 of 10')).toBeVisible()
})

test('a miss on what a word means opens its page without the picture, and a second miss shows the answer', async ({ page }) => {
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await askedLimb(page)
  await tap(page, 'A soft rug.')
  const again = "Let's read this page again. Look for a clue."
  await expect.poll(voice.spoken).toContain(again)
  await expect(page.locator('.story-text')).toHaveCount(1)
  await expect(page.locator('.story-text')).toContainText('Koala climbed up a tree')
  await expect(page.getByRole('img')).toHaveCount(0)
  await tap(page, 'Back')
  await expect(page.getByRole('button', { name: 'A soft rug.', exact: true })).toBeDisabled()
  await tap(page, 'A flat rock.')
  await expect(page.getByRole('button', { name: 'A big branch.', exact: true })).toHaveClass(/is-answer/)
  await expect(page.locator('.story-because')).toBeVisible()
  await expectReadable(page)
  await tap(page, 'Next')
  await expect(page.getByText('1 of 10')).toBeVisible()
  await twice.hitNothingNew()
})

test('no word of the page that opens after a miss takes the second tap of a double tap', async ({ page }) => {
  await giveVoice(page)
  await askedLimb(page)
  await arrived(page)
  // React kept the buttons of the sentence for the page, and a button that was there before is not held back.
  const open = await page.getByRole('button', { name: 'A soft rug.', exact: true }).evaluate(async (button: HTMLElement) => {
    button.click()
    await new Promise((done) => setTimeout(done, 60))
    const words = [...document.querySelectorAll('.is-one-page .sounded-word')]
    return { words: words.length, free: words.filter((word) => !word.hasAttribute('data-arriving')).length }
  })
  expect(open.words).toBeGreaterThan(10)
  expect(open.free).toBe(0)
})

test('what a word means fits for every story that asks it, on every size of screen, with the button that goes on in sight', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  test.slow()
  await giveVoice(page)
  const asking = storyFiles.flatMap((story) => (story.meaning ? [{ ...story, meaning: story.meaning }] : []))
  await atItsMeaning(page, asking)
  const fits = fitsEverySize(page)
  for (const { id, title, meaning } of asking) {
    await page.goto(`/?${id}#/story/${id}`)
    await expect(page.getByRole('heading', { name: meaning.ask })).toBeVisible()
    await fits(`${title}: the question`, meaning.wrong[1])
    await tap(page, meaning.wrong[0]!)
    await fits(`${title}: the page again`, 'Back')
    await tap(page, 'Back')
    await tap(page, meaning.answer)
    await expect(page.locator('.story-because')).toContainText(meaning.because)
    await fits(`${title}: the meaning, explained`, 'Next')
    // An iPad mini, and an iPad with Safari's bars.
    for (const [width, height] of [[1133, 744], [1180, 746], [1180, 820]] as const) {
      await page.setViewportSize({ width, height })
      const end = await page.getByRole('button', { name: 'Next', exact: true }).evaluate((button) => button.getBoundingClientRect().bottom)
      expect.soft(end, `${title} at ${width} by ${height}`).toBeLessThanOrEqual(height - 8)
    }
  }
})

// `face` is where the face and all that stands out from it lie on the first page, from its left edge to its right as shares of the width.
const trueBooks = [
  { title: 'What Can a Trunk Do?', trueLine: 'All of this is true. Real elephants do it!', answers: ['sun', 'lake', 'elephant-trunk'], face: [0.17, 0.45] },
  { title: 'A Snail Has One Foot', trueLine: 'All of this is true. Real land snails are like this!', answers: ['leaf', 'snail-shell', 'rain'], face: [0.68, 0.96] },
  { title: 'What Is in the Pouch?', trueLine: 'All of this is true. Real seahorses are like this!', answers: ['seahorse-tail', 'seahorse-eggs', 'jelly-bean'], face: [0.25, 0.58] },
]
for (const { title, trueLine, answers, face } of trueBooks) {
  test(`${title} is told from a story before it is opened, when it opens, and on the shelf`, async ({ page }) => {
    const voice = await giveVoice(page)
    await addChild(page, 'Ada')
    await tap(page, 'Treehouse')
    const cover = page.getByRole('button', { name: title })
    await expect(cover.getByText('True book')).toBeVisible()
    await expect(page.getByText('True book')).toHaveCount(trueBooks.length)
    await expectReadable(page)
    await cover.click()

    await expect(page.locator('.story-invitation').getByText('True book')).toBeVisible()
    await expect(page.getByText(trueLine)).toBeVisible()
    await expect.poll(voice.spoken).toContain(trueLine)
    await expect.poll(voice.spoken).toContain('This book has some new sounds. Find a grown-up to read it with! Or read by yourself.')
    await expectReadable(page)
    await tap(page, 'Read by myself')

    const finished = page.getByRole('button', { name: 'I read it!' })
    while (!(await finished.isVisible())) await tap(page, 'Next')
    await finished.click()
    for (const answer of answers) {
      // Four made pictures, and no stand-in among them.
      await expect(page.locator('.story-choice img')).toHaveCount(4)
      await expectReadable(page)
      await tap(page, answer)
      await tap(page, 'Next')
    }
    for (let i = 1; i <= 10; i++) {
      await expect(page.getByText(`${i} of 10`)).toBeVisible()
      await expect(page.getByRole('img')).toHaveJSProperty('tagName', 'IMG')
      await expectReadable(page)
      await tap(page, 'Next')
    }
    await tap(page, 'To the treehouse')
    const read = page.locator('.shelf-book.is-read')
    await expect(read.getByText('True book')).toBeVisible()
    const [book, name, picture, label] = await Promise.all(['', '.shelf-title', '.shelf-cover', '.true-mark'].map((part) => (part ? read.locator(part) : read).boundingBox()))
    expect(name!.y + name!.height).toBeLessThanOrEqual(book!.y + book!.height)
    // The shelf shows the middle of a picture, or as much of its right side as it needs, and never cuts a face off.
    const shown = await read.locator('.shelf-cover').evaluate((cover: HTMLImageElement) => {
      const wide = (cover.clientWidth / cover.clientHeight) * (cover.naturalHeight / cover.naturalWidth)
      const from = (1 - Math.min(wide, 1)) * (parseFloat(getComputedStyle(cover).objectPosition) / 100)
      return [from, from + Math.min(wide, 1)]
    })
    expect(shown[0]).toBeLessThanOrEqual(face[0]!)
    expect(shown[1]).toBeGreaterThanOrEqual(face[1]!)
    // The animal's face is in the upper part of its picture.
    expect(label!.y).toBeGreaterThan(picture!.y + picture!.height * 0.6)
    await expectReadable(page)
  })

  test(`on the smallest phone, the cover of ${title} holds all it says, and the book opens at its top`, async ({ page }) => {
    await giveVoice(page)
    await page.setViewportSize({ width: 320, height: 568 })
    await addChild(page, 'Ada')
    await tap(page, 'Treehouse')
    const cover = page.getByRole('button', { name: title })
    await cover.scrollIntoViewIfNeeded()
    const [book, note] = await Promise.all([cover.boundingBox(), cover.getByText('With a grown-up').boundingBox()])
    expect(note!.y + note!.height).toBeLessThanOrEqual(book!.y + book!.height)
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    await cover.click()
    await expect(page.locator('.story-invitation').getByText('True book')).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => scrollY)).toBe(0)
  })
}
