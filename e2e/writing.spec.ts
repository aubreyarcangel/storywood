import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { reopen } from './children'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapEverythingTwice } from './tapTwice'

const day = '2026-01-01'
interface SavedPage { id: string; who: string; relation: string; place: string; on: string }
const relations = new Map((JSON.parse(readFileSync('content/writing.json', 'utf8')).places as { place: string; relation: string }[]).map(({ place, relation }) => [place, relation]))

/** A child who has finished the first two patterns, with these pages in their book. */
async function begin(page: Page, pagesWritten?: readonly SavedPage[], met: readonly string[] = ['short-a', 'short-vowels']) {
  const known = { metOn: day, metBy: 'lesson', finishedOn: day, steps: 3, gapFrom: day, passedCheck: true, knownOn: day, wantsPractice: false, readings: [], misreadings: 0 }
  const record = { patterns: Object.fromEntries(met.map((id) => [id, known])), sentences: {}, stories: {}, bookmarks: {}, trickyWords: {}, ...(pagesWritten && { pagesWritten }) }
  const text = JSON.stringify({ app: 'storywood', version: 1, current: 'a', children: [{ id: 'a', name: 'Ada', addedOn: day, record }] })
  await page.addInitScript((file) => localStorage.getItem('storywood') ?? localStorage.setItem('storywood', file), text)
}

const written = (page: Page): Promise<SavedPage[]> => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.pagesWritten ?? [])
const fiveWritten: SavedPage[] = ['tub', 'van', 'hut', 'hat', 'mud'].map((place, i) => ({ id: `p${i}`, who: 'fox', relation: 'in', place, on: day }))

const look = async (page: Page, name: string) => {
  await expectReadable(page, name)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${name} is no wider than the screen`).toBeLessThanOrEqual(0)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${name.replaceAll(' ', '-')}-${test.info().project.name}.png` })
}
/** Everything a child needs for the step is on the screen without scrolling. */
const fits = async (page: Page, name: string) => {
  await expect(page.locator('.picture, .write-line').first(), name).toBeVisible()
  await expect.poll(() => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.tile, .write-line, .next-button, .picture, .back-a-choice')].flatMap((one) => {
    const { left, right, top, bottom } = one.getBoundingClientRect()
    return [-left, right - innerWidth, -top, bottom - innerHeight]
  }))), name).toBeLessThanOrEqual(0)
}

const slots = (page: Page) => page.locator('.slot')
async function spell(page: Page, word: string) {
  await expect(slots(page)).toHaveCount(word.length)
  for (const [at, letter] of [...word].entries()) {
    await page.locator('.tile:not([data-gone])', { hasText: new RegExp(`^${letter}$`) }).first().click()
    if (at < word.length - 1) await expect(page.locator('.slot[data-filled]')).toHaveCount(at + 1)
  }
}

/** Picks this one, looking again until it is among the four. `again` shows four others. */
async function pickCalled(page: Page, name: string, again: () => Promise<void>) {
  await expect(async () => {
    if (!(await button(page, name).isVisible())) await again()
    await expect(button(page, name)).toBeVisible({ timeout: 300 })
  }).toPass()
  await button(page, name).click()
}

async function pick(page: Page, at = 0): Promise<string> {
  const picture = page.locator('.picture').nth(at)
  const name = (await picture.getAttribute('aria-label'))!
  await picture.click()
  return name.replace(/^the |\.$/g, '')
}

/** From "Who?" to a finished sentence. */
async function write(page: Page, onStep: (name: string) => Promise<void> = async () => {}) {
  await expect(page.getByRole('heading', { name: 'Who?' })).toBeVisible()
  await onStep('who')
  const who = await pick(page)
  await expect(page.getByRole('heading', { name: 'Where?' })).toBeVisible()
  await onStep('where')
  const place = await pick(page)
  await expect(slots(page).first()).toBeVisible()
  await onStep('spelling who')
  await spell(page, who)
  await expect(button(page, 'on')).toBeVisible()
  await onStep('in or on')
  const relation = relations.get(place)!
  await page.locator('.tile', { hasText: relation }).click()
  await expect(slots(page)).toHaveCount(place.length)
  await onStep('spelling where')
  await spell(page, place)
  await expect(page.locator('.tile')).toHaveText('.')
  await onStep('period')
  await page.locator('.tile').click()
  await expect(button(page, 'Next')).toBeVisible()
  await onStep('written')
  return { who, relation, place }
}

test('a child writes a page, finds it in their book, and it is there after the app is closed', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  const voice = await giveVoice(page)
  await begin(page)
  await page.goto('/#/treehouse')
  await look(page, 'treehouse')
  const [out, book] = [await button(page, 'Back to the wood').boundingBox(), await button(page, 'My book').boundingBox()]
  expect(book!.x, 'the way out is not under the book').toBeGreaterThanOrEqual(out!.x + out!.width)
  await button(page, 'My book').click()
  const made = await write(page, async (name) => {
    await look(page, name)
    await fits(page, name)
  })
  const sentence = `The ${made.who} is ${made.relation} the ${made.place}.`
  await expect.poll(async () => (await voice.spoken()).slice(-2).join(' ')).toBe(sentence)
  const said = await voice.spoken()
  for (const line of ['Who?', 'Where?', `Spell ${made.who}.`, 'In or on?', `Spell ${made.place}.`, 'Put a period at the end.']) expect(said).toContain(line)
  // Saved before Next, so that closing the app here loses nothing.
  expect(await written(page)).toMatchObject([made])

  await button(page, 'Next').click()
  await expect(button(page, 'Write another page')).toBeVisible()
  await look(page, 'my book')
  const { page: again, voice: voiceAgain } = await reopen(page, '/#/my-book')
  await again.getByRole('button', { name: sentence }).click()
  await look(again, 'one page')
  await button(again, 'Hear it again').click()
  await expect.poll(async () => (await voiceAgain.spoken()).join(' ')).toBe(sentence)
  expect(problems).toEqual([])
})

test('a wrong letter goes back and the word is sounded out, then the right one lights, and so it is with in and on', async ({ page }) => {
  const voice = await giveVoice(page)
  await begin(page)
  await page.goto('/#/write')
  const who = await pick(page)
  await expect(page.getByRole('heading', { name: 'Where?' })).toBeVisible()
  const place = await pick(page)
  await expect(slots(page)).toHaveCount(who.length)
  const letters = await page.locator('.tile').allTextContents()
  const wrong = page.locator('.tile').nth(letters.findIndex((letter) => !who.includes(letter)))
  await wrong.click()
  await expect.poll(async () => (await voice.spoken()).slice(-3)[0]).toBe('Listen.')
  await expect(page.locator('.slot[data-filled]')).toHaveCount(0)
  await expect(page.locator('.tile[data-hinted]')).toHaveCount(0)
  await arrived(page)
  await wrong.click()
  await expect(page.locator('.tile[data-hinted]')).toHaveText(who[0]!)
  await spell(page, who)
  const right = relations.get(place)!
  await page.locator('.tile', { hasText: right === 'in' ? 'on' : 'in' }).click()
  await expect(page.locator('.tile[data-hinted]')).toHaveText(right)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(right)
  await expect(page.locator('.tile')).toHaveCount(2)
  expect(await written(page)).toEqual([])
})

test('a child can change where and who until the page is finished, and leaving partway keeps no page', async ({ page }) => {
  await giveVoice(page)
  await begin(page)
  await page.goto('/#/write')
  await pick(page)
  await expect(page.getByRole('heading', { name: 'Where?' })).toBeVisible()
  await pick(page)
  await expect(slots(page).first()).toBeVisible()
  await button(page, 'Change').click()
  await expect(page.getByRole('heading', { name: 'Where?' })).toBeVisible()
  await button(page, 'Change').click()
  await expect(page.getByRole('heading', { name: 'Who?' })).toBeVisible()
  const who = await pick(page, 1)
  const place = await pick(page, 1)
  await expect(slots(page)).toHaveCount(who.length)
  await spell(page, who)
  // Partway through, another place starts the sentence again.
  await button(page, 'Change').click()
  await expect(page.getByRole('button', { name: `the ${place}.` })).toBeVisible()
  await button(page, 'Treehouse').click()
  await expect(button(page, 'My book')).toBeVisible()
  expect(await written(page)).toEqual([])
})

// Every word of the first two patterns has three letters, so a test with only those saw nothing when six tiles ran off the screen.
for (const [width, height] of [[1080, 810], [1024, 768], [810, 1080], [390, 664], [320, 568]] as const) {
  test(`the longest words fit on a screen of ${width} by ${height}`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('ipad'), 'Sets its own sizes')
    await page.setViewportSize({ width, height })
    await giveVoice(page)
    const all = readdirSync('content/patterns').map((name) => (JSON.parse(readFileSync(`content/patterns/${name}`, 'utf8')) as { id: string }).id)
    await begin(page, undefined, all)
    await page.goto('/#/write')
    await pickCalled(page, 'mouse', async () => {
      await button(page, 'Treehouse').click()
      await button(page, 'My book').click()
      await expect(page.locator('.picture').first()).toBeVisible()
    })
    await pickCalled(page, 'the couch.', async () => {
      await button(page, 'Change').click()
      await button(page, 'mouse').click()
      await expect(page.getByRole('heading', { name: 'Where?' })).toBeVisible()
    })
    const check = async (name: string) => {
      await fits(page, name)
      await look(page, `${name} ${width}`)
      const sizes = await page.locator('.tile').evaluateAll((tiles) => tiles.map((tile) => tile.getBoundingClientRect().width))
      expect(Math.min(...sizes), 'wide enough for a finger').toBeGreaterThanOrEqual(40)
    }
    await check('spelling mouse')
    await spell(page, 'mouse')
    await expect(button(page, 'on')).toBeVisible()
    await check('on')
    await button(page, 'on').click()
    await expect(slots(page)).toHaveCount(5)
    await check('spelling couch')
    await spell(page, 'couch')
    await expect(page.locator('.tile')).toHaveText('.')
    await check('a long sentence and its period')
  })
}

test('the book opens again at the page the child looked at', async ({ page }) => {
  await giveVoice(page)
  await begin(page, Array.from({ length: 24 }, (_, i) => ({ ...fiveWritten[i % 5]!, id: `p${i}` })))
  await page.goto('/#/my-book')
  await page.locator('[data-page="p0"]').click()
  await expect(button(page, 'A page to print')).toBeVisible()
  await button(page, 'Back to my book').click()
  await expect(page.locator('[data-page="p0"]')).toBeInViewport()
})

test('with every tap doubled a child still writes one page, one step at a time', async ({ page }) => {
  await giveVoice(page)
  const { hitNothingNew } = await tapEverythingTwice(page)
  await begin(page)
  await page.goto('/#/write')
  await write(page)
  await hitNothingNew()
  await button(page, 'Next').click()
  await expect(page.locator('.leaf:not(.is-empty)')).toHaveCount(1)
  expect(await written(page)).toHaveLength(1)
})

test('a letter can be dragged into the word', async ({ page }) => {
  await giveVoice(page)
  await begin(page)
  await page.goto('/#/write')
  const who = await pick(page)
  await pick(page)
  await expect(slots(page)).toHaveCount(who.length)
  await expect(page.locator('[data-arriving]')).toHaveCount(0)
  const tile = (await page.locator('.tile', { hasText: new RegExp(`^${who[0]}$`) }).first().boundingBox())!
  const slot = (await slots(page).first().boundingBox())!
  await page.mouse.move(tile.x + tile.width / 2, tile.y + tile.height / 2)
  await page.mouse.down()
  await page.mouse.move(slot.x + slot.width / 2, slot.y + slot.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect(slots(page).first()).toHaveText(who[0]!)
})

test('four pages fill a book, the next starts a new one, and the full one stays below it', async ({ page }) => {
  await giveVoice(page)
  await begin(page, fiveWritten.slice(0, 4))
  await page.goto('/#/my-book')
  await expect(page.locator('.leaf.is-empty')).toHaveCount(0)
  await button(page, 'Start a new book').click()
  await write(page)
  await button(page, 'Next').click()
  await expect(page.locator('.leaves')).toHaveCount(2)
  await expect(page.locator('.leaves').first().locator('.is-empty')).toHaveCount(3)
  await expect(page.locator('.leaves').last()).toContainText('The fox is in the tub.')
  await look(page, 'two books')
})

test('the next page starts with someone who is not in the book yet', async ({ page }) => {
  await giveVoice(page)
  await begin(page, fiveWritten.slice(0, 1))
  await page.goto('/#/write')
  await expect(page.locator('.picture')).toHaveCount(4)
  await expect(button(page, 'fox')).toHaveCount(0)
})

test('a page prints on one sheet with its picture, and the app on a home screen shares it as a PDF', async ({ page, browserName }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: true })
    Object.defineProperty(navigator, 'canShare', { value: () => true })
    Object.defineProperty(navigator, 'share', {
      value: async ({ files: [file] }: { files: [File] }) => {
        const bytes = new Uint8Array(await file.arrayBuffer())
        Object.assign(window, { shared: { name: file.name, bytes: [...bytes].map((one) => String.fromCharCode(one)).join('') } })
      },
    })
  })
  await begin(page, fiveWritten)
  await page.goto('/#/page/p1')
  await button(page, 'A page to print').click()
  const sheet = page.locator('.sheet')
  await expect(sheet).toHaveAccessibleName('A page to print: The fox is in the van.')
  for (const text of ['The fox is in the van.', 'Now you write it.', 'What happens next?']) await expect(sheet).toContainText(text)
  await look(page, 'page to print')
  await button(page, 'Print').click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { shared?: { name: string } }).shared?.name)).toBe('storywood-my-page.pdf')

  // The picture is in the PDF, and in color.
  const colorful = await page.evaluate(async () => {
    const { bytes } = (window as unknown as { shared: { bytes: string } }).shared
    const jpeg = bytes.slice(bytes.indexOf('stream\n', bytes.indexOf('/DCTDecode')) + 7, bytes.lastIndexOf('\nendstream'))
    const image = new Image()
    image.src = `data:image/jpeg;base64,${btoa(jpeg)}`
    await image.decode()
    const canvas = document.createElement('canvas')
    ;[canvas.width, canvas.height] = [image.width, image.height]
    const pen = canvas.getContext('2d')!
    pen.drawImage(image, 0, 0)
    const share = (x: number, y: number, w: number, h: number) => {
      const { data } = pen.getImageData(x, y, w, h)
      let count = 0
      for (let i = 0; i < data.length; i += 4) if (Math.max(data[i]!, data[i + 1]!, data[i + 2]!) - Math.min(data[i]!, data[i + 1]!, data[i + 2]!) > 40) count++
      return count / (w * h)
    }
    const third = Math.floor(image.height / 3)
    return { top: share(0, 0, image.width, third), below: share(0, third + 40, image.width, third) }
  })
  expect(colorful.top).toBeGreaterThan(0.05)
  expect(colorful.below).toBeLessThan(0.001)

  if (browserName === 'chromium') {
    const pdf = await page.pdf({ format: 'Letter' })
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
  }
})

test('there is no book before a child can read enough words, and a page from a newer app stops nothing', async ({ page }) => {
  await giveVoice(page)
  await begin(page, [{ id: 'new', who: 'yak', relation: 'under', place: 'igloo', on: day }], ['short-a'])
  await page.goto('/#/treehouse')
  await expect(button(page, 'My words')).toBeVisible()
  await expect(button(page, 'My book')).toHaveCount(0)
  for (const place of ['my-book', 'write', 'page/new', 'page-to-print/new']) {
    await page.goto(`/#/${place}`)
    await expect(page).toHaveURL(/#\/treehouse$/)
  }
})
