import { expect, test, type Locator, type Page } from '@playwright/test'
import { watchCelebrations } from './celebrations'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'

/** A child who finished these patterns long ago, whose checks are due. Those in `checked` were remembered today, so a mix is what comes third. */
async function seedFinished(page: Page, due: string[], checked: string[] = []) {
  await page.addInitScript(
    ([due, checked]) => {
      if (localStorage.getItem('storywood')) return
      const day = '2026-01-01'
      const now = new Date()
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      const finished = {
        metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, steps: 1, gapFrom: day,
        passedCheck: true, wantsPractice: false, readings: [], misreadings: 0,
      }
      const patterns = Object.fromEntries([...due.map((id) => [id, finished]), ...checked.map((id) => [id, { ...finished, gapFrom: today, checkedOn: today }])])
      // A story today would leave no room for a mix, and none lately would come before it.
      const before = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
      const yesterday = `${before.getFullYear()}-${String(before.getMonth() + 1).padStart(2, '0')}-${String(before.getDate()).padStart(2, '0')}`
      const record = { patterns, sentences: {}, stories: { 'got-you': { finishedOn: day, lastReadOn: yesterday } }, bookmarks: {}, trickyWords: {} }
      const children = [{ id: 'x', name: 'Ada', addedOn: day, record }]
      localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
    },
    [due, checked] as const,
  )
}

const patternsOf = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.patterns)

/** Answers the question on screen, the `done`th. With `slip`, the first try is wrong. Returns the word it asked for. */
async function answer(page: Page, spoken: () => Promise<string[]>, done: number, slip = false) {
  await expect(page.getByRole('img', { name: `${done} of 6 questions done` })).toBeVisible()
  const asks = async () => (await spoken()).filter((said) => /^(Tap|Spell) \w+\.$/.test(said))
  await expect.poll(async () => (await asks()).length).toBe(done + 1)
  const [, kind, word] = /^(\w+) (\w+)\.$/.exec((await asks()).at(-1)!)!
  await expectReadable(page, `a ${kind} question`)
  expect(kind).toBe(done % 2 === 0 ? 'Tap' : 'Spell')
  if (kind === 'Tap') {
    if (slip) {
      await page.locator('.word-card').filter({ hasNotText: word! }).click()
      await expect(page.locator('[data-hinted]')).toBeVisible()
    }
    await button(page, word!).click()
  } else {
    for (const letter of word!) await page.locator('.tile:not([data-gone])', { hasText: letter }).first().click()
  }
  return word!
}

test('the pointer offers a mix, six questions go back and forth, and it ends without a prize', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await seedFinished(page, ['short-a', 'short-vowels', 'sh'], ['ck', 'ch'])
  await page.goto('/')
  const tiles = page.getByRole('button', { name: 'Mix it up' })
  await expect(tiles).toBeVisible()
  const middle = async (thing: Locator) => {
    const { x, y, width, height } = (await thing.boundingBox())!
    return [x + width / 2, y + height / 2] as const
  }
  const fromTiles = async () => {
    const [[x, y], [atX, atY]] = await Promise.all([middle(tiles), middle(page.getByTestId('pointer'))])
    return Math.hypot(x - atX, y - atY)
  }
  const lit = await fromTiles()
  expect(lit).toBeLessThan(160)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-mix-wood.png` })
  await tiles.click()
  await expect.poll(voice.spoken).toContain("Let's mix it up!")
  const seen = await watchCelebrations(page)

  const words: string[] = []
  for (let done = 0; done < 6; done++) words.push(await answer(page, voice.spoken, done, done === 0))
  expect(new Set(words).size).toBe(6)

  // The three spelled words, which come second each time, are in the child's word book.
  const made = await page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.wordsMade)
  expect(Object.keys(made)).toEqual(words.filter((_, at) => at % 2 === 1))

  // A miss does not come back, so there are never more than six.
  await expect(page.getByRole('heading', { name: 'You did it!' })).toBeVisible()
  await expectReadable(page)
  // The same small celebration as any word question, and nothing more at the end.
  expect(await seen.celebrations()).toHaveLength(6)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-mix-end.png` })
  const after = await patternsOf(page)
  expect(after['short-a']).toMatchObject({ steps: 1, misreadings: 1, wantsPractice: false })
  expect(after.sh).toMatchObject({ steps: 1, misreadings: 0, readings: [`mix:${after.sh.mixedOn}`] })

  // It is still there to play again, and the pointer has moved on.
  await button(page, 'Back to the wood').last().click()
  await expect(tiles).toBeVisible()
  await expect.poll(async () => Math.abs((await fromTiles()) - lit)).toBeGreaterThan(10)
})

test('leaving a mix early counts for nothing', async ({ page }) => {
  const voice = await giveVoice(page)
  await seedFinished(page, ['short-a', 'short-vowels', 'sh'])
  await page.goto('/#/mix')
  await answer(page, voice.spoken, 0, true)
  await button(page, 'Back to the wood').click()
  await expect(page.getByRole('button', { name: 'Mix it up' })).toBeVisible()
  expect((await patternsOf(page))['short-a']).not.toHaveProperty('mixedOn')
})

test('there is no mix before three finished patterns show', async ({ page }) => {
  await giveVoice(page)
  await seedFinished(page, ['short-a', 'short-vowels', 'a_e'])
  await page.goto('/#/mix')
  await expect(page.getByRole('img', { name: '0 of 6 questions done' })).toBeVisible()
  await page.goto('/#/')
  await expect(page.getByRole('button', { name: 'Mix it up' })).toBeVisible()
  // Magic e is first grade. With that off, two are left.
  await page.getByRole('button', { name: 'First grade' }).click()
  await expect(page.getByRole('button', { name: 'Mix it up' })).toBeHidden()
  await page.goto('/#/mix')
  await expect(page).toHaveURL(/#\/$/)
})
