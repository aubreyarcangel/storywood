import { expect, test, type Page } from '@playwright/test'
import garden from '../content/garden-lines.json' with { type: 'json' }
import written from '../content/letter-start-lines.json' with { type: 'json' }
import { arrived } from './arrived'
import { addChild, reopen } from './children'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapEverythingTwice, tapTwice } from './tapTwice'

const thanks = (page: Page) => page.getByRole('heading', { name: 'Now I know where we can start.' })
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood') ?? '{"children":[]}').children)
const record = async (page: Page) => (await saved(page)).at(-1).record

const ALL_LESSONS = garden.nests.map((pair) => pair.replace(' ', '-'))
const ASKS = /^(?:Tap ([\w']+)\.|\/(\w+)\/)$/
const asked = async (spoken: () => Promise<string[]>) => (await spoken()).flatMap((said) => ASKS.exec(said)?.slice(1).find(Boolean) ?? [])

/** Answers the next questions by ear, one for each letter here: r for right and m for a miss. */
async function answer(page: Page, spoken: () => Promise<string[]>, answers: string, before = 0) {
  for (const [i, how] of [...answers].entries()) {
    await expect.poll(async () => (await asked(spoken)).length).toBe(before + i + 1)
    const right = (await asked(spoken)).at(-1)!
    await arrived(page)
    const choices = page.locator('.word-choice')
    await expect(choices.first()).toBeEnabled()
    const all = await choices.allTextContents()
    await choices.nth(all.findIndex((one) => (one === right) === (how === 'r'))).click()
  }
}

async function begin(page: Page, choice: string, name = 'Ada') {
  await page.goto('/#/children')
  await page.getByLabel('Name').fill(name)
  await button(page, choice).click()
}

test('"Not yet" and "Not sure" lead to a few letters, and then the letter garden', async ({ page }, info) => {
  const voice = await giveVoice(page)
  const look = async (name: string) => {
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
    const over = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])
    expect(Math.max(...over), `${name} does not fit`).toBeLessThanOrEqual(0)
    await expectReadable(page, name)
  }
  await page.goto('/#/children')
  await expect(button(page, 'Start')).toHaveCount(0)
  await page.getByLabel('Name').fill('Ada')
  await expect(page.getByText('Can Ada read short words, like cat and sun?')).toBeVisible()
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-question.png` })
  await expectReadable(page)
  await button(page, 'Not yet').click()
  await expect(page.locator('.word-choice').first()).toBeEnabled()
  await arrived(page)
  await look('letters')
  // The tail of a g or p once touched the stitches at the edge.
  const room = await page.locator('.word-choice').first().evaluate((card) => card.clientHeight / parseFloat(getComputedStyle(card).fontSize))
  expect(room).toBeGreaterThan(1.6)
  await answer(page, voice.spoken, 'rrmrrmm')
  await expect(thanks(page)).toBeVisible()
  await arrived(page)
  await look('letters-end')
  expect((await voice.spoken()).filter((said) => said === written.begin)).toHaveLength(1)
  const { letters, startingCheckOn, patterns } = await record(page)
  expect(letters.chosen.learning).toBe(true)
  expect(Object.keys(letters.found).sort()).toEqual(['a', 'm', 'p', 't'])
  expect([startingCheckOn, patterns]).toEqual([undefined, {}])
  await button(page, 'Next').click()
  await expect(page).toHaveURL(/#\/letter-garden$/)

  await page.goto('/#/children')
  await button(page, 'Add a child').click()
  await button(page, 'Not sure').click()
  await expect(page).toHaveURL(/#\/letter-check$/)
})

test('a child who knows the letters goes on to words, and one who cannot read them goes to the garden', async ({ page }) => {
  const voice = await giveVoice(page)
  await begin(page, 'Not yet')
  await answer(page, voice.spoken, 'rrrrrrrr')
  await expect(page).toHaveURL(/#\/starting-check$/)
  await answer(page, voice.spoken, 'mm', 8)
  await expect(page).toHaveURL(/#\/letter-garden$/)
  const { letters, startingCheckOn } = await record(page)
  expect(Object.keys(letters.found)).toHaveLength(8)
  expect(letters.chosen.learning).toBe(true)
  expect(startingCheckOn).toBeUndefined()
})

test('a child who knows the letters and reads a first word leaves the letters behind', async ({ page }) => {
  const voice = await giveVoice(page)
  await begin(page, 'Not sure')
  await answer(page, voice.spoken, 'rrrrrrrr')
  await answer(page, voice.spoken, 'rr', 8)
  for (let more = 10; !(await thanks(page).isVisible()) && more < 26; more++) {
    await expect.poll(async () => (await thanks(page).isVisible()) || (await asked(voice.spoken)).length > more).toBe(true)
    if (!(await thanks(page).isVisible())) await answer(page, voice.spoken, 'r', more)
  }
  await expect(thanks(page)).toBeVisible()
  await expect.poll(async () => (await record(page)).letters.chosen.learning).toBe(false)
  await button(page, 'Back to the wood').last().click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
})

for (const how of ['leaves', 'closes the app']) {
  test(`a reader who ${how} partway through the words is not kept among the letters`, async ({ page: first }) => {
    let page = first
    const voice = await giveVoice(page)
    await begin(page, 'Not sure')
    // Misses s, so the garden still has a lesson for them.
    await answer(page, voice.spoken, 'rrmrrrrr')
    await answer(page, voice.spoken, 'rrrrrr', 8)
    await expect.poll(async () => (await asked(voice.spoken)).length).toBe(15)
    if (how === 'leaves') await button(page, 'Back to the wood').click()
    else page = (await reopen(page, '/')).page
    await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
    await expect(page).not.toHaveURL(/letter-garden/)
    const { letters, patterns } = await record(page)
    expect(letters.chosen.learning).toBe(false)
    expect(Object.keys(patterns).length).toBeGreaterThan(0)
  })
}

test('choosing a name opens the garden for a child who learns letters, and the wood for others', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ben')
  await page.goto('/#/children')
  await button(page, 'Add a child').click()
  await page.getByLabel('Name').fill('Ada')
  await button(page, 'Not yet').click()
  await page.goto('/#/children')
  await button(page, 'Ada').click()
  await expect(page).toHaveURL(/#\/letter-garden$/)
  await page.goto('/#/children')
  await button(page, 'Ben').click()
  await expect(page).toHaveURL(/#\/$/)
})

test('"Yes" starts with words, and turns to letters when the first are missed', async ({ page }) => {
  const voice = await giveVoice(page)
  await begin(page, 'Yes')
  await expect(page).toHaveURL(/#\/starting-check$/)
  expect((await record(page)).letters).toBeUndefined()
  await answer(page, voice.spoken, 'mrm')
  await expect(page).toHaveURL(/#\/letter-check$/)
  await expect.poll(voice.spoken).toContain(written.begin)
  expect((await record(page)).letters.chosen.learning).toBe(true)
  // Back does not return to the words the child could not read.
  await page.goBack()
  await expect(page).not.toHaveURL(/starting-check/)
})

test('a child who already has a lesson stays with words, and a grown-up can still choose letters', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => {
    if (localStorage.getItem('storywood')) return
    const day = '2026-01-01'
    const met = { metOn: day, metBy: 'lesson', finishedOn: day, steps: 0, gapFrom: day, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
    const record = { patterns: { 'short-a': met }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, current: 'x', children: [{ id: 'x', name: 'Ada', addedOn: day, record }] }))
  })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  const before = await record(page)
  await page.goto('/#/grown-ups')
  await button(page, 'Find where to start').click()
  await answer(page, voice.spoken, 'mmm')
  await expect(page).toHaveURL(/#\/starting-check$/)
  expect(await record(page)).toEqual(before)

  await page.goto('/#/grown-ups')
  await button(page, written.start).click()
  await expect(page).toHaveURL(/#\/letter-check$/)
  await page.goto('/#/grown-ups')
  await tapTwice(button(page, written.stop))
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  const { letters, ...rest } = await record(page)
  expect(letters.chosen.learning).toBe(false)
  expect(rest).toEqual({ ...before, startingCheckOn: rest.startingCheckOn })
})

test('a child who taps everything twice gets through the letters', async ({ page }) => {
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await begin(page, 'Not yet')
  await answer(page, voice.spoken, 'mmm')
  await expect(thanks(page)).toBeVisible()
  await arrived(page)
  await button(page, 'Next').click()
  await expect(page).toHaveURL(/#\/letter-garden$/)
  await twice.hitNothingNew()
  expect(await saved(page)).toHaveLength(1)
})

test('leaving the letters partway keeps the child with letters, and says nothing more', async ({ page }) => {
  const voice = await giveVoice(page)
  await begin(page, 'Not yet')
  await answer(page, voice.spoken, 'rrrmr')
  await expect.poll(async () => (await asked(voice.spoken)).length).toBe(6)
  await button(page, 'Back to the wood').click()
  await expect(page).toHaveURL(/#\/letter-garden$/)
  expect(Object.keys((await record(page)).letters.found)).toHaveLength(4)
})

test('the keyboard’s Go button answers nothing for the grown-up', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/#/children')
  await page.getByLabel('Name').fill('Ada')
  await page.getByLabel('Name').press('Enter')
  await expect(page.getByLabel('Name')).not.toBeFocused()
  expect(await saved(page)).toEqual([])
  // Every other test adds a child this way.
  await addChild(page, 'Ada')
  expect(await saved(page)).toHaveLength(1)
})

test('the button on the page for grown-ups and the abc button always agree', async ({ page: first }) => {
  let page = first
  await giveVoice(page)
  await addChild(page, 'Ada')
  const letters = () => page.getByRole('group', { name: 'Grades to show' }).getByRole('button').first()
  // By the address alone: loading a page while another has only just opened now and then breaks Safari's engine here.
  const go = (hash: string) => page.evaluate((to) => void (location.hash = to), hash)
  const agree = async (on: boolean) => {
    await go('#/')
    await expect(letters()).toHaveAttribute('aria-pressed', String(on))
    await go('#/grown-ups')
    await expect(button(page, on ? written.stop : written.start)).toBeVisible()
  }
  await agree(false)
  await button(page, written.start).click()
  await expect(page).toHaveURL(/#\/letter-check$/)
  await agree(true)
  await button(page, written.stop).click()
  await agree(false)
  await go('#/')
  await letters().click()
  await agree(true)
  // Finishing every lesson does not change what a grown-up chose.
  await page.evaluate((all) => {
    const file = JSON.parse(localStorage.getItem('storywood')!)
    file.children[0].record.letters.finished = Object.fromEntries(all.map((id) => [id, '2026-01-01']))
    localStorage.setItem('storywood', JSON.stringify(file))
  }, ALL_LESSONS)
  page = (await reopen(page, '/#/')).page
  await agree(true)
})

test('a child who has done letter lessons is not asked for letters again', async ({ page: first }) => {
  let page = first
  await giveVoice(page)
  await addChild(page, 'Ada')
  const finish = (lessons: string[], found: string[] = []) =>
    page.evaluate(([done, known]) => {
      const file = JSON.parse(localStorage.getItem('storywood')!)
      file.children[0].record.letters = { chosen: { on: '2026-01-01', learning: false }, found: Object.fromEntries(known!.map((letter) => [letter, '2026-01-01'])), finished: Object.fromEntries(done!.map((id) => [id, '2026-01-01'])) }
      localStorage.setItem('storywood', JSON.stringify(file))
    }, [lessons, found])
  // The letter check found the s and the t, so their lesson counts as done.
  await finish(['a-m'], ['s', 't'])
  page = (await reopen(page, '/#/grown-ups')).page
  await expect(page.getByText('Letter lessons done: 2 of 12.')).toBeVisible()
  await button(page, written.start).click()
  await expect(page).toHaveURL(/#\/letter-garden$/)
  // With every lesson done there are no letters to turn to, however many words are missed.
  await finish(ALL_LESSONS)
  const { page: last, voice } = await reopen(page, '/#/starting-check')
  page = last
  await answer(page, voice.spoken, 'mmm')
  await expect(page).toHaveURL(/#\/starting-check$/)
})
