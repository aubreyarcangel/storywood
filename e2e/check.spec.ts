import { expect, test, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { watchCelebrations } from './celebrations'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapEverythingTwice } from './tapTwice'
import { countWobbles, type Wobbles } from './wobbles'

/** A child who finished short a long ago, so its next check is due. `steps` is how often they have remembered it. */
async function seedDueCheck(page: Page, steps = 0, missedChecks = 0) {
  await page.addInitScript(([steps, missedChecks]) => {
    if (localStorage.getItem('storywood')) return
    const day = '2026-01-01'
    const shortA = {
      metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, steps, gapFrom: day,
      passedCheck: steps > 0, ...(steps > 2 && { knownOn: day }), wantsPractice: false, readings: [], misreadings: 0, ...(missedChecks && { missedChecks }),
    }
    const record = { patterns: { 'short-a': shortA }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    const children = [{ id: 'x', name: 'Ada', addedOn: day, record }]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  }, [steps, missedChecks] as const)
}

const shortA = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.patterns['short-a'])

/** Answers all six questions. With `slip`, the first try at each of the two pairs is wrong. */
async function answerAll(page: Page, spoken: () => Promise<string[]>, slip = false, upTo = 6) {
  for (let done = 0; done < upTo; done++) {
    await expect(page.getByRole('img', { name: `${done} of 6 questions done` })).toBeVisible()
    const kind = ['Tap', 'Make', 'Spell'][Math.floor(done / 2)]!
    const asks = async () => (await spoken()).filter((said) => said.startsWith(`${kind} `))
    await expect
      .poll(async () => ((await asks()).length === (done % 2) + 1 ? 'asked' : await spoken()), `question ${done + 1} is asked`)
      .toBe('asked')
    await expectReadable(page, `a ${kind} question`)
    const word = (await asks()).at(-1)!.replace(/^\w+ (.*)\.$/, '$1')
    if (kind === 'Tap') {
      if (slip) {
        await page.locator('.word-card').filter({ hasNotText: word }).click()
        await expect(page.locator('[data-hinted]')).toBeVisible()
      }
      await page.getByRole('button', { name: word, exact: true }).click()
    } else if (kind === 'Make') {
      const [before, after] = await page.locator('.board').evaluate((el) => {
        const letters = [...el.children]
        const slot = letters.findIndex((letter) => letter.classList.contains('slot'))
        const text = (part: Element[]) => part.map((letter) => letter.textContent).join('')
        return [text(letters.slice(0, slot)), text(letters.slice(slot + 1))] as const
      })
      const letters = word.slice(before.length, word.length - after.length)
      await page.getByRole('button', { name: letters, exact: true }).click()
    } else {
      for (const letter of word) await page.locator('.tile:not([data-gone])', { hasText: letter }).first().click()
    }
  }
}

/** One tap says its name, and the next opens it, unless it is so soon that it is a double tap. */
async function openNest(page: Page) {
  const nest = page.getByRole('button', { name: 'Short a.' })
  await nest.click()
  await page.waitForTimeout(500)
  await nest.click()
}

test('a nest whose check is due opens it, and passing helps the creature grow', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await seedDueCheck(page)
  await page.goto('/#/clearing/short-vowels')
  await openNest(page)
  const seen = await watchCelebrations(page)
  await answerAll(page, voice.spoken)
  await expect(page.getByRole('heading', { name: 'You remembered!' })).toBeVisible()
  // Two pairs, two words made in a chain and two spelled. Only the chain goes without a word.
  expect((await seen.celebrations()).map(({ word }) => word !== null)).toEqual([true, true, false, false, true, true])
  await expectReadable(page)
  await expect.poll(voice.spoken).toContain('You remembered!')
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-check-end.png` })
  expect(await shortA(page)).toMatchObject({ steps: 1, passedCheck: true })

  // Done for today, so the nest opens the lesson again.
  await page.locator('.big-button').click()
  await openNest(page)
  await expect(page).toHaveURL(/#\/pattern\/short-a/)
})

for (const { steps, had, has } of [{ steps: 3, had: 0, has: 1 }, { steps: 4, had: 1, has: 3 }]) {
  test(`remembering a grown creature's pattern takes its nest from ${had} flowers to ${has}`, async ({ page }, info) => {
    const voice = await giveVoice(page)
    await seedDueCheck(page, steps)
    await page.goto('/#/clearing/short-vowels')
    const flowers = page.locator('.flower')
    await expect(page.getByRole('button', { name: 'Short a.' })).toBeVisible()
    await expect(flowers).toHaveCount(had)
    if (had > 0) {
      // The pointer is at this nest, because its check is due. It ends above the first flower.
      const pointer = page.getByTestId('pointer')
      await expect.poll(async () => (await pointer.boundingBox())!.y + (await pointer.boundingBox())!.height).toBeLessThan((await flowers.first().boundingBox())!.y)
    }
    await openNest(page)
    await answerAll(page, voice.spoken)
    await expect(page.getByRole('heading', { name: 'You remembered!' })).toBeVisible()
    await page.locator('.big-button').click()
    await expect(flowers).toHaveCount(has)
    // Only the new ones open. The creature and the flowers from before stay as they are.
    await expect(page.locator('.flower .creature-changed')).toHaveCount(has - had)
    await expect(page.locator('.creature-changed')).toHaveCount(has - had)
    await page.locator('.creature-changed').last().evaluate((flower) => Promise.all(flower.getAnimations().map(({ finished }) => finished)))
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-flowers-${has}.png` })
    const tile = (await page.getByRole('button', { name: 'Short a.' }).locator('rect.ring').boundingBox())!
    for (const flower of await flowers.all()) {
      const { y, height } = (await flower.boundingBox())!
      expect(y + height).toBeLessThanOrEqual(tile.y + 1)
    }

    // Another day they are simply there, in the whole wood too.
    await page.reload()
    await expect(flowers).toHaveCount(has)
    await expect(page.locator('.creature-changed')).toHaveCount(0)
    await page.goto('/#/')
    await expect(flowers).toHaveCount(has)
  })
}

test('a child who taps everything twice goes through a check', async ({ page }) => {
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await seedDueCheck(page)
  await page.goto('/#/clearing/short-vowels')
  await openNest(page)
  await answerAll(page, voice.spoken)
  await expect(page.getByRole('heading', { name: 'You remembered!' })).toBeVisible()
  await page.locator('.big-button').click()
  await expect(page).toHaveURL(/#\/clearing\/short-vowels$/)
  await twice.hitNothingNew()
})

test('a letter tried too early can be put in the moment it is right, and wobbles each time it is tried', async ({ page }) => {
  const voice = await giveVoice(page)
  await seedDueCheck(page)
  await page.goto('/#/check/short-a')
  await answerAll(page, voice.spoken, false, 4)
  const asked = async () => (await voice.spoken()).find((said) => said.startsWith('Spell '))
  await expect.poll(asked).toBeTruthy()
  await arrived(page)
  const word = (await asked())!.replace(/^Spell (.*)\.$/, '$1')
  await countWobbles(page)
  const again = await page.evaluate(async (word) => {
    const { wobbles } = window as unknown as { wobbles: Wobbles }
    const tile = (letter: string) => [...document.querySelectorAll<HTMLElement>('.tile:not([data-gone])')].find(({ textContent }) => textContent === letter)!
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    const until = async (done: () => boolean) => {
      for (let i = 0; i < 200 && !done(); i++) await wait(50)
    }
    tile(word[1]!).click()
    await until(() => wobbles.ended > 0 && !document.querySelector('[data-just-missed]'))
    const before = wobbles.begun
    tile(word[1]!).click()
    await until(() => wobbles.begun > before)
    const again = wobbles.begun - before
    for (const letter of word) {
      tile(letter).click()
      await wait(50)
    }
    return again
  }, word)
  await expect(page.getByRole('img', { name: '5 of 6 questions done' })).toBeVisible()
  expect(again).toBe(1)
})

test('two misses offer practice and take nothing away', async ({ page }) => {
  const voice = await giveVoice(page)
  await seedDueCheck(page)
  await page.goto('/#/check/short-a')
  await answerAll(page, voice.spoken, true)
  await page.getByRole('button', { name: 'Practice' }).click()
  await expect(page).toHaveURL(/#\/pattern\/short-a/)
  expect(await shortA(page)).toMatchObject({ steps: 0, wantsPractice: true })
})

test('the third miss in a row rests the pattern, leads to the letters, and tells a grown-up', async ({ page }, info) => {
  const look = async (name: string) => {
    await arrived(page)
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-hard-${name}.png` })
  }
  const voice = await giveVoice(page)
  await seedDueCheck(page, 0, 2)
  await page.goto('/#/check/short-a')
  await answerAll(page, voice.spoken, true)
  await expect(page.getByRole('heading', { name: "Nearly! Let's play something else, and try this one again another day." })).toBeVisible()
  expect((await voice.spoken()).join(' ')).not.toContain("Let's practice")
  await expect(page.getByRole('button', { name: 'Practice' })).toHaveCount(0)
  await look('end')
  expect(await shortA(page)).toMatchObject({ missedChecks: 3, wantsPractice: true })
  await page.locator('.big-button').click()
  await page.goto('/#/wood')
  await expect(page.locator('.pointer, [data-pointer]').first()).toBeVisible()
  await look('wood')
  await page.getByRole('button', { name: 'Letter garden', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Letters a and m' })).toBeVisible()
  await look('garden')
  await page.goto('/#/grown-ups')
  await expect(page.getByRole('heading', { name: 'Taking our time with' })).toBeVisible()
  await look('grown-ups')
})

test('leaving a check early counts for nothing', async ({ page }) => {
  await giveVoice(page)
  await seedDueCheck(page)
  await page.goto('/#/check/short-a')
  await expect(page.getByRole('img', { name: '0 of 6 questions done' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  expect((await shortA(page)).checkedOn).toBeUndefined()
})
