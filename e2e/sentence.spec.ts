import { readdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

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

test('on a small phone, the pictures and the next sentence open at their top', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  await page.setViewportSize({ width: 375, height: 553 })
  // Room to scroll, whatever the sentence leaves.
  await page.evaluate(() => (document.body.style.paddingBottom = '600px'))
  const top = () => page.evaluate(() => scrollY)
  await page.evaluate(() => scrollTo(0, 80))
  await page.getByRole('button', { name: 'I read it!' }).click()
  await expect(picture(page, RIGHT)).toBeVisible()
  await expect.poll(top).toBe(0)
  await arrived(page)
  // A right answer leaves the picture where the child is looking.
  await page.evaluate(() => scrollTo(0, 80))
  // Not with a click of its own, because Playwright scrolls a picture clear by itself.
  await picture(page, RIGHT).evaluate((one: HTMLElement) => one.click())
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible()
  expect(await top()).toBe(80)
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  // The next one is to read, to build, or starts with a tricky word.
  await expect(picture(page, RIGHT)).toHaveCount(0)
  await expect.poll(top).toBe(0)
})

test('a double tap on "I read it!" picks nothing', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  const readIt = page.getByRole('button', { name: 'I read it!' })
  await arrived(page)
  const box = (await readIt.boundingBox())!
  const tap = () => page.mouse.click(box.x + 20, box.y + box.height / 2)
  await tap()
  await expect(page.locator('.pictures')).toBeVisible()
  await tap()
  await arrived(page)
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

/** Starts with a child who has met short a. */
async function meetShortA(page: Page) {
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
}

/** Misreads *mat*, after tapping it for help or not, and says how many misreadings of short a that left. */
async function misreadMat(page: Page, withHelp: boolean): Promise<number> {
  await giveVoice(page)
  await meetShortA(page)
  await openSentence(page)
  await arrived(page)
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
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['/m-a-t/', 'mat'])
})

test('a double tap on Next does not skip the reading', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, RIGHT).click()
  await tapTwice(page.getByRole('button', { name: 'Next' }))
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

/** Reads the first sentence right. The next one, "The cat has a hat.", is to build. */
async function openBuilding(page: Page) {
  await meetShortA(page)
  await openSentence(page)
  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, RIGHT).click()
  await page.getByRole('button', { name: 'Next' }).click()
  for (const word of ['has', 'a']) {
    await expect(page.getByRole('heading', { name: word, exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await expect(page.locator('.word-tray .tile')).toHaveCount(6)
  // They wait out a double tap first, and longer on a busy machine.
  await arrived(page)
}

const tile = (page: Page, word: string) => page.locator('.word-tray .tile:not([data-gone])').filter({ hasText: new RegExp(`^${word}$`) })
const extraTile = (page: Page) => page.locator('.word-tray .tile').filter({ hasNotText: /^(The|cat|has|a|hat)$/ })

test('a child builds a sentence, puts in the wrong word twice, and is shown the right one', async ({ page }) => {
  const voice = await giveVoice(page)
  await openBuilding(page)
  await expect.poll(voice.spoken).toContain('Make the sentence for this picture.')
  await expectReadable(page)
  for (const word of ['The', 'cat', 'has', 'a']) await tile(page, word).click()
  await extraTile(page).click()
  await expect(page.locator('.placed-word[data-wrong]')).toHaveCount(1)
  await expect.poll(voice.spoken).toContain('Look at the picture again.')

  // The right start stays.
  await expect(page.locator('.placed-word')).toHaveText(['The', 'cat', 'has', 'a'])
  await expect(page.locator('.tile[data-hinted]')).toHaveCount(0)
  await extraTile(page).click()
  await expect(page.locator('.tile[data-hinted]')).toHaveText('hat')
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['/h-a-t/', 'hat'])
  await tile(page, 'hat').click()

  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('The cat has a hat.')
  await expect(page.locator('.sentence-line')).toBeVisible()
  await expectReadable(page)
  const record = await page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)
  expect(record.sentences['short-a-2'].lastReadOn).toBeTruthy()
  expect(record.sentences['short-a-2'].rightOn).toBeUndefined()

  // Then one to read again.
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('.word-tray')).toHaveCount(0)
})

for (const standStill of [false, true]) {
  test(`a double tap on "Back to reading" does not open the silly sentence again${standStill ? ', also when the iPad stands still' : ''}`, async ({ page }) => {
    await giveVoice(page)
    await openBuilding(page)
    await page.getByRole('button', { name: 'Make a silly sentence' }).click()
    await tapTwice(page.getByRole('button', { name: 'Back to reading' }), { standStill })
    await expect(page.locator('.word-tray')).toBeVisible()
    await page.waitForTimeout(600)
    await expect(page.getByText('Who?')).toHaveCount(0)
    await expect(page.locator('.word-tray')).toBeVisible()
  })
}

test('a double tap on the last word does not hit the Next that comes', async ({ page }) => {
  await giveVoice(page)
  await openBuilding(page)
  for (const word of ['The', 'cat', 'has', 'a']) await tile(page, word).click()
  // Where Next comes depends on the screen, so the second tap goes to Next itself.
  await tile(page, 'hat').evaluate(async (last) => {
    ;(last as HTMLElement).click()
    await new Promise((done) => setTimeout(done, 150))
    document.querySelector<HTMLElement>('.next-button')!.click()
  })
  await page.waitForTimeout(600)
  await expect(page.locator('.build-sentence.is-done .sentence-line')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('.build-sentence.is-done')).toHaveCount(0)
})

test('the first answer stands when a child makes a silly sentence before trying again', async ({ page }) => {
  await giveVoice(page)
  await openBuilding(page)
  for (const word of ['The', 'cat', 'has', 'a']) await tile(page, word).click()
  await extraTile(page).click()
  await page.getByRole('button', { name: 'Make a silly sentence' }).click()
  await page.getByRole('button', { name: 'Back to reading' }).click()
  await expect(page.locator('.placed-word')).toHaveCount(0)
  await page.waitForTimeout(600)
  for (const word of ['The', 'cat', 'has', 'a', 'hat']) await tile(page, word).click()
  await expect(page.locator('.sentence-line')).toBeVisible()
  const { sentences } = await page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)
  expect(sentences['short-a-2'].rightOn).toBeUndefined()
})

test('a word can be dragged to the sentence, and tapped to take it back', async ({ page }) => {
  await giveVoice(page)
  await openBuilding(page)
  const from = (await tile(page, 'cat').boundingBox())!
  const to = (await page.locator('.word-board').boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect(page.locator('.placed-word')).toHaveText(['cat'])
  await page.locator('.placed-word').click()
  await expect(page.locator('.placed-word')).toHaveCount(0)
  await expect(tile(page, 'cat')).toBeVisible()
})

test('everything for building a sentence shows at once', async ({ page }) => {
  await giveVoice(page)
  await openBuilding(page)
  const bottom = await page.locator('.build-sentence').evaluate((all) => all.getBoundingClientRect().bottom)
  expect(bottom).toBeLessThanOrEqual(await page.evaluate(() => innerHeight))
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('long words to build with go in two rows on an iPad', async ({ page }) => {
  await giveVoice(page)
  await openBuilding(page)
  const tray = page.locator('.word-tray')
  for (const words of ['in the The sandbox cow is bathtub', 'is in backpack popcorn The the pancake duck', 'The bigger cabbage cupcake pig the is than', 'is cabbage The cupcake than the bigger pig']) {
    // Only their sizes matter here.
    await tray.evaluate((el, words) => {
      const tile = el.querySelector('.tile')!
      el.replaceChildren(...words.split(' ').map((word) => Object.assign(tile.cloneNode() as HTMLElement, { textContent: word })))
    }, words)
    for (const size of [{ width: 1080, height: 810 }, { width: 1024, height: 672 }, { width: 768, height: 928 }]) {
      await page.setViewportSize(size)
      const tops = await tray.locator('.tile').evaluateAll((tiles) => new Set(tiles.map((one) => Math.round(one.getBoundingClientRect().top))).size)
      expect(tops, `rows for "${words}" at ${size.width}`).toBe(2)
    }
  }
})

/** Has met every lesson, and reads the first sentence of *un* right. The next one, "The unlocked chest is in the cave.", is to build. */
async function openChest(page: Page) {
  const lessons = readdirSync('content/patterns').map((file) => file.replace('.json', ''))
  await page.addInitScript((lessons) => {
    const day = '2026-01-01'
    const met = {
      metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, steps: 0, gapFrom: day,
      passedCheck: false, wantsPractice: false, readings: [], misreadings: 0,
    }
    // Asked for today, so no word comes back between the sentences.
    const today = new Date().toLocaleDateString('en-CA')
    const record = { patterns: Object.fromEntries(lessons.map((id) => [id, met])), sentences: {}, stories: {}, bookmarks: {}, trickyWords: { the: today, is: today } }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, record }], current: 'x' }))
  }, lessons)
  await page.goto('/#/sentences/un')
  await page.getByRole('button', { name: 'I read it!' }).click()
  await picture(page, 'The unzipped bag is on the bench.').click()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('.word-tray .tile')).toHaveCount(8)
  await arrived(page)
}

test('the first tap after a word is dragged with a finger counts', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only in this engine can a test move a finger, and only it lost the tap')
  await giveVoice(page)
  await openChest(page)
  const finger = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: { x: number; y: number }) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] })
  const middle = async (what: Locator) => {
    const { x, y, width, height } = (await what.boundingBox())!
    return { x: x + width / 2, y: y + height / 2 }
  }
  const [from, to] = [await middle(tile(page, 'unlocked')), await middle(page.locator('.word-board'))]
  await touch('touchStart', from)
  // Let go while it still moves, as a child throws a tile.
  for (const part of [0.3, 0.6, 1]) {
    await touch('touchMove', { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part })
    await page.waitForTimeout(30)
  }
  await touch('touchEnd')
  await expect(page.locator('.placed-word')).toHaveText(['unlocked'])
  const next = await middle(tile(page, 'chest'))
  await touch('touchStart', next)
  await page.waitForTimeout(60)
  await touch('touchEnd')
  await expect(page.locator('.placed-word')).toHaveText(['unlocked', 'chest'])
})

test('a word can be chosen with a keyboard after a finger dragged it and let go beside the board', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only in this engine can a test move a finger')
  await giveVoice(page)
  await openChest(page)
  const word = tile(page, 'unlocked')
  const { x, y, width, height } = (await word.boundingBox())!
  const finger = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', by?: number) =>
    finger.send('Input.dispatchTouchEvent', { type, touchPoints: by === undefined ? [] : [{ x: x + width / 2 + by, y: y + height / 2 }] })
  await touch('touchStart', 0)
  for (const by of [10, 20, 30]) await touch('touchMove', by)
  await expect(word).toHaveAttribute('data-dragging', 'true')
  await touch('touchEnd')
  await expect(word).not.toHaveAttribute('data-dragging')
  // The tile forgets the drag in a timer of its own. Chrome can hand over a key before a timer that is due, sooner than anyone could press one.
  await page.evaluate(() => new Promise((done) => setTimeout(done)))
  await word.press('Enter')
  await expect(page.locator('.placed-word')).toHaveText(['unlocked'])
})

test('a long sentence and what is under it stay on an iPad when every word is on the board', async ({ page }) => {
  await giveVoice(page)
  const board = page.locator('.word-board')
  for (const size of [{ width: 1080, height: 810 }, { width: 1180, height: 820 }, { width: 1024, height: 768 }, { width: 1024, height: 672 }, { width: 1080, height: 710 }, { width: 1180, height: 714 }, { width: 1180, height: 730 }, { width: 1366, height: 745 }]) {
    await page.setViewportSize(size)
    await page.goto('about:blank')
    await openChest(page)
    const own = 'The unlocked chest is in the cave'.split(' ')
    const extra = (await page.locator('.word-tray .tile').allTextContents()).find((word) => !own.includes(word))!
    // All on it at once, as for a moment after a wrong order, and then with the extra word in the place of a short one. Only their sizes matter here.
    for (const words of [own, own.map((word) => (word === 'is' ? extra : word))]) {
      await board.evaluate((el, words) => {
        for (const [i, word] of words.entries()) el.children[i]!.replaceWith(Object.assign(document.createElement('button'), { className: 'placed-word reading', textContent: word }))
      }, words)
      const rows = await board.locator('.placed-word').evaluateAll((words) => new Set(words.map((one) => Math.round(one.getBoundingClientRect().top))).size)
      expect(rows, `rows for "${words.join(' ')}" at ${size.width}`).toBe(1)
    }
    const silly = (await page.getByRole('button', { name: 'Make a silly sentence' }).boundingBox())!
    expect(silly.y + silly.height, `at ${size.width}`).toBeLessThanOrEqual(size.height)
  }
})

const chest = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.sentences['un-2'])

for (const made of ['The chest is unlocked in the cave.', 'The chest in the cave is unlocked.']) {
  test(`another right order is right, shown and said: "${made}"`, async ({ page }) => {
    const voice = await giveVoice(page)
    await openChest(page)
    for (const word of made.replace('.', '').split(' ')) await tile(page, word).click()
    await expect(page.locator('.sentence-line .sounded-word')).toHaveText(made.split(' '))
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(made)
    expect((await chest(page)).rightOn).toBeTruthy()
    // Each word still sounds itself out.
    await arrived(page)
    await page.locator('.sentence-line').getByRole('button', { name: 'unlocked' }).click()
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('unlocked')
    await expect(page.getByRole('button', { name: 'Next' })).toBeVisible()
  })
}

test('after a miss, a child goes on with the order they were making', async ({ page }) => {
  const voice = await giveVoice(page)
  await openChest(page)
  const kept = ['The', 'chest', 'in', 'the', 'cave']
  for (const word of [...kept, 'unlocked', 'is']) await tile(page, word).click()
  await expect(page.locator('.placed-word')).toHaveText(kept)
  for (const word of ['unlocked', 'is']) await tile(page, word).click()
  await expect(page.locator('.tile[data-hinted]')).toHaveText('is')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('is')
  // A word taken out of the middle is the one to put back.
  await page.locator('.placed-word').nth(1).click()
  await expect(page.locator('.tile[data-hinted]')).toHaveText('chest')
  for (const word of ['chest', 'is', 'unlocked']) await tile(page, word).click()
  await expect(page.locator('.sentence-line')).toBeVisible()
  expect((await chest(page)).rightOn).toBeUndefined()
})

test('an order that makes no sense goes back', async ({ page }) => {
  const voice = await giveVoice(page)
  await openChest(page)
  for (const word of ['The', 'cave', 'is', 'in', 'the', 'unlocked', 'chest']) await tile(page, word).click()
  await expect.poll(voice.spoken).toContain('Look at the picture again.')
  await expect(page.locator('.placed-word')).toHaveText(['The'])
})

test('nothing runs off the side of the screen', async ({ page }) => {
  await giveVoice(page)
  await openSentence(page)
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  expect(await fits()).toBe(true)
  await page.getByRole('button', { name: 'I read it!' }).click()
  expect(await fits()).toBe(true)
})
