import { expect, test, type Locator, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const board = (page: Page) => page.locator('.squeezes')
/** One of the letters that move: those of *not*. */
const letter = (page: Page, name: 'n' | 'o' | 't') => board(page).getByRole('button', { name, exact: true })

async function dragBy(page: Page, tile: Locator, y: number) {
  await arrived(page)
  const box = (await tile.boundingBox())!
  const [x, from] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, from)
  await page.mouse.down()
  await page.mouse.move(x, from + y, { steps: 5 })
  await page.mouse.up()
}

/** How far off the board is. */
const offBoard = async (page: Page) => (await board(page).boundingBox())!.height + 40

/** A child who has had the lesson. With `due`, it was long ago and a check waits. Without, they stopped after so many steps today. */
async function hadLesson(page: Page, stepsDone: number | 'due', { id = 'nt', chains = [0, 5] } = {}) {
  await page.addInitScript(({ stepsDone, id, chains }) => {
    if (localStorage.getItem('storywood')) return
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const on = stepsDone === 'due' ? '2026-01-01' : today
    const pattern = {
      metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0,
      ...(stepsDone === 'due' ? { finishedOn: on } : { place: { on, stepsDone, chains } }),
    }
    const record = { patterns: { [id]: pattern }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, current: 'x', children: [{ id: 'x', name: 'Ada', addedOn: on, record }] }))
  }, { stepsDone, id, chains })
}

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)

test('in the lesson a child drags the o out of "is not", and then out of "do not"', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/nt')
  await expect(board(page)).toHaveAccessibleName('is not')
  await expect(letter(page, 'o')).toHaveAttribute('data-hinted')
  await expectReadable(page, 'two words')

  // Let go on the board, the o goes back. So does another letter, wherever it is let go.
  await dragBy(page, letter(page, 'o'), 15)
  await expect(board(page)).toHaveAccessibleName('is not')
  await dragBy(page, letter(page, 'n'), await offBoard(page))
  await expect(letter(page, 'n')).toHaveAttribute('data-wrong')
  await expect(board(page)).toHaveAccessibleName('is not')
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['That one stays in the word.', 'Drag the o out of not.'])

  await dragBy(page, letter(page, 'o'), await offBoard(page))
  await expect(board(page)).toHaveAccessibleName('do not')
  await expect(letter(page, 'o')).toHaveAttribute('data-hinted')
  await dragBy(page, letter(page, 'o'), await offBoard(page))
  await expect(page.locator('.pattern-letters')).toBeVisible()
  await expect.poll(voice.spoken).toEqual([
    'is', 'not', 'Drag the o out of not.', 'That one stays in the word.', 'Drag the o out of not.',
    "isn't", "n't is a short way to say not: is not, isn't.", 'The little mark is an apostrophe. It shows where the o was taken out.',
    'do', 'not', 'Drag the o out of not.', "don't", 'Tap each word to hear it.',
  ])
  expect(Object.keys((await saved(page)).wordsMade)).toEqual(["isn't", "don't"])
})

test('a wrong letter goes back with a reason, help comes after two, and only the first try counts', async ({ page }) => {
  const voice = await giveVoice(page)
  await hadLesson(page, 1)
  await page.goto('/#/pattern/nt')
  await expect(board(page)).toHaveAccessibleName('is not')
  await expect.poll(voice.spoken).toEqual(['is', 'not', "Make isn't."])
  await expect(page.locator('[data-hinted]')).toHaveCount(0)
  const misses = async () => (await saved(page)).patterns.nt.place.misses

  await arrived(page)
  await letter(page, 't').click()
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['That one stays in the word.', "n't is a short way to say not: is not, isn't."])
  await expect(page.locator('[data-hinted]')).toHaveCount(0)
  expect(await misses()).toEqual({ pair: 0, chain: 1 })

  await dragBy(page, letter(page, 'n'), await offBoard(page))
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['That one stays in the word.', 'Drag the o out of not.'])
  await expect(letter(page, 'o')).toHaveAttribute('data-hinted')
  await dragBy(page, letter(page, 'o'), await offBoard(page))
  await expect.poll(voice.spoken).toContain("Yes! isn't.")
  expect(await misses()).toEqual({ pair: 0, chain: 1 })
  await expect(page.locator('.read-words')).toBeVisible()
})

test('the two words stay apart until the o is out, and then close up around the mark', async ({ page }) => {
  const voice = await giveVoice(page)
  await hadLesson(page, 3)
  await page.goto('/#/pattern/nt')
  await expect(board(page)).toHaveAccessibleName('have not')
  await arrived(page)
  const between = async (left: Locator, right: Locator) => {
    const [a, b] = [(await left.boundingBox())!, (await right.boundingBox())!]
    return b.x - a.x - a.width
  }
  const letters = board(page).locator('.board-letter, .tile')
  const beside = await between(letters.nth(0), letters.nth(1))
  // The first word is only for reading.
  await expect(board(page).locator('.tile')).toHaveText(['n', 'o', 't'])
  // "is not" with no room in it reads as another word.
  expect(await between(letters.nth(3), letters.nth(4))).toBeGreaterThan(beside + 18)
  // A finger can take hold of every letter of the longest one, on a phone too.
  for (const tile of await board(page).locator('.tile').all()) expect((await tile.boundingBox())!.width).toBeGreaterThan(30)
  const all = (await board(page).boundingBox())!
  expect(all.x).toBeGreaterThanOrEqual(8)
  expect(all.x + all.width).toBeLessThanOrEqual(page.viewportSize()!.width - 8)

  await expect(button(page, 'Hear it again')).toBeEnabled()
  const inOrder = page.evaluate(() => new Promise<string>((done) => {
    const squeezes = document.querySelector('.squeezes')!
    new MutationObserver(() => {
      const width = squeezes.querySelector('.between-words')!.getBoundingClientRect().width
      done(`${squeezes.textContent} ${width > 5 ? 'still apart' : 'closed'}`)
    }).observe(squeezes, { childList: true, subtree: true })
  }))
  // The word stays while the voice says it.
  await voice.hold(true)
  await letter(page, 'o').click()
  // The mark is there before the words move.
  expect(await inOrder).toBe("haven't still apart")
  await expect(board(page).locator('[data-lit]')).toHaveText("'")
  await expect.poll(() => between(letters.nth(3), letters.nth(4))).toBeCloseTo(beside, 0)
})

for (const name of ['o', 'n'] as const) test(`a double tap on the ${name} is one try`, async ({ page }) => {
  const voice = await giveVoice(page)
  await hadLesson(page, 1)
  await page.goto('/#/pattern/nt')
  await expect.poll(voice.spoken).toContain("Make isn't.")
  await arrived(page)
  await tapTwice(letter(page, name))
  if (name === 'o') {
    await expect(page.locator('.read-words')).toBeVisible()
    expect((await saved(page)).patterns.nt.place.misses).toEqual({ pair: 0, chain: 0 })
    expect((await voice.spoken()).filter((said) => said === "Yes! isn't.")).toHaveLength(1)
  } else {
    await expect(page.locator('[data-wrong]')).toHaveCount(1)
    expect((await saved(page)).patterns.nt.place.misses).toEqual({ pair: 0, chain: 1 })
  }
})

test('nothing can be taken out until the child has heard the question', async ({ page }) => {
  const voice = await giveVoice(page)
  await hadLesson(page, 1)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: true }))
  await page.goto('/#/pattern/nt')
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await arrived(page)
  await letter(page, 'n').click()
  await expect(page.locator('[data-wrong]')).toHaveCount(0)
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await voice.silence(false)
  await letter(page, 'n').click()
  await expect.poll(voice.spoken).toContain("Make isn't.")
  await expect(page.locator('[data-wrong]')).toHaveCount(0)
  await letter(page, 'o').click()
  await expect(page.locator('.read-words')).toBeVisible()
})

test('a later check asks for two words to be squeezed as well', async ({ page }) => {
  const voice = await giveVoice(page)
  await hadLesson(page, 'due')
  await page.goto('/#/check/nt')
  for (let i = 0; i < 2; i++) {
    await expect(page.getByRole('img', { name: `${i} of 6 questions done` })).toBeVisible()
    await expect.poll(async () => (await voice.spoken()).filter((said) => said.startsWith('Tap ')).length).toBe(i + 1)
    await button(page, /^Tap (.+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!).click()
  }
  await expect(board(page)).toHaveAccessibleName('is not')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe("Make isn't.")
  await arrived(page)
  await letter(page, 'o').click()
  await expect(board(page)).toHaveAccessibleName('did not')
})

test('in lesson 68 the w and i of "will" come out together', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/mark')
  await expect(board(page)).toHaveAccessibleName('we will')
  // Without its w alone, *will* is an unkind word.
  await expect(board(page).locator('.tile')).toHaveText(['wi', 'l', 'l'])
  const both = button(page, 'wi')
  await expect(both).toHaveAttribute('data-hinted')
  await expectReadable(page, 'letters that share a tile')
  await dragBy(page, both, await offBoard(page))
  await expect(board(page)).toHaveAccessibleName('I am')
  await dragBy(page, board(page).locator('.tile').first(), await offBoard(page))
  await expect(page.locator('.pattern-letters')).toBeVisible()
  await expect.poll(voice.spoken).toEqual([
    'we', 'will', 'Drag the letters w and i out of will.', "we'll", "Two words can join into one. The little mark shows where letters were taken out: we will, we'll.",
    'I', 'am', 'Drag the letter a out of am.', "I'm", 'Tap each word to hear it.',
  ])
  expect(Object.keys((await saved(page)).wordsMade)).toEqual(["we'll", "I'm"])
})

test('the longest words of lesson 68 fit, and either l stays', async ({ page }) => {
  const voice = await giveVoice(page)
  // They will, they'll.
  await hadLesson(page, 1, { id: 'mark', chains: [11, 0] })
  await page.goto('/#/pattern/mark')
  await expect(board(page)).toHaveAccessibleName('they will')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe("Make they'll.")
  await arrived(page)
  const all = (await board(page).boundingBox())!
  expect(all.x).toBeGreaterThanOrEqual(8)
  expect(all.x + all.width).toBeLessThanOrEqual(page.viewportSize()!.width - 8)
  for (const tile of await board(page).locator('.tile').all()) expect((await tile.boundingBox())!.width).toBeGreaterThan(28)
  await board(page).locator('.tile').nth(1).click()
  await board(page).locator('.tile').nth(2).click()
  await expect(page.locator('[data-wrong]')).toHaveCount(2)
  await expect(button(page, 'wi')).toHaveAttribute('data-hinted')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Drag the letters w and i out of will.')
  await button(page, 'wi').click()
  await expect.poll(voice.spoken).toContain("Yes! they'll.")
})

test('help comes after one try when only the right letter is left', async ({ page }) => {
  const voice = await giveVoice(page)
  // It is, it's.
  await hadLesson(page, 1, { id: 'mark', chains: [3, 0] })
  await page.goto('/#/pattern/mark')
  await expect(board(page)).toHaveAccessibleName('it is')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe("Make it's.")
  await arrived(page)
  await button(page, 's').click()
  await expect(button(page, 'i')).toHaveAttribute('data-hinted')
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['That one stays in the word.', 'Drag the letter i out of is.'])
})

test('the same word made from two others is two questions, and one asked again after leaving counts once', async ({ page }) => {
  const voice = await giveVoice(page)
  // Hill to will, and fill to will.
  await hadLesson(page, 1, { id: 'ff', chains: [0, 2] })
  const misses = async () => (await saved(page)).patterns.ff.place.misses.chain
  const missWill = async () => {
    await page.evaluate(() => (location.hash = '#/pattern/ff'))
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make will.')
    await arrived(page)
    await button(page, 'n').click()
    await expect(page.locator('[data-wrong]')).toBeVisible()
  }
  await page.goto('/')
  for (let time = 0; time < 2; time++) {
    await missWill()
    expect(await misses()).toBe(1)
    await page.evaluate(() => (location.hash = '#/'))
    await expect(page.locator('.board')).toHaveCount(0)
  }
  // On to the second chain.
  await page.evaluate(() => {
    const all = JSON.parse(localStorage.getItem('storywood')!)
    all.children[0].record.patterns.ff.place.stepsDone = 3
    localStorage.setItem('storywood', JSON.stringify(all))
  })
  await page.reload()
  await missWill()
  expect(await misses()).toBe(2)
})
