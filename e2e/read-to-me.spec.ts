import { expect, test, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const day = '2026-12-01'
const met = { metOn: day, metBy: 'starting check', steps: 0, gapFrom: day, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
const ids = readdirSync('content/patterns').map((name) => (JSON.parse(readFileSync(`content/patterns/${name}`, 'utf8')) as { id: string }).id)

/** Ada has met every lesson, and Ben none. */
async function open(page: Page) {
  const record = (patterns: object) => ({ patterns, sentences: {}, stories: {}, bookmarks: {}, trickyWords: { they: day } })
  await page.addInitScript((children) => {
    if (!localStorage.getItem('storywood')) localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'b' }))
  }, [{ id: 'a', name: 'Ada', addedOn: day, record: record(Object.fromEntries(ids.map((id) => [id, met]))) }, { id: 'b', name: 'Ben', addedOn: day, record: record({}) }])
  const voice = await giveVoice(page)
  await page.goto('/#/grown-ups')
  return voice
}
const ada = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)
const word = (page: Page, name: string) => page.locator('.heard-word').filter({ hasText: new RegExp(`^${name}$`) })

/** Everything to press is on the screen without scrolling, upright and on its side. */
async function fits(page: Page) {
  const { width, height } = page.viewportSize()!
  for (const size of [{ width, height }, { width: height, height: width }]) {
    await page.setViewportSize(size)
    for (const one of await page.locator('.read-to-me button').all()) await expect(one).toBeInViewport({ ratio: 1 })
  }
  await page.setViewportSize({ width, height })
}

test('a grown-up listens, taps the hard words, and sees what was read', async ({ page }, info) => {
  const look = async (name: string) => {
    await arrived(page)
    await expectReadable(page, name)
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
  }
  const voice = await open(page)
  // Only for a child who has met its lessons.
  await expect(button(page, 'Listen to them read')).toHaveCount(1)
  await look('1-grown-ups')
  await tapTwice(button(page, 'Listen to them read'))
  await expect(page.getByRole('heading', { name: 'Read to me' })).toBeVisible()
  await look('2-before')
  await fits(page)
  await tapTwice(button(page, 'Start'))
  await expect(page.locator('.heard-word')).toHaveText(['swift', 'crate', 'gleam', 'churn', 'cocoon', 'chipmunk'])

  // A double tap is one mark, and a tap a while later takes it away.
  await arrived(page)
  await tapTwice(word(page, 'cocoon'))
  await expect(word(page, 'cocoon')).toHaveAttribute('aria-pressed', 'true')
  await word(page, 'swift').click()
  await page.waitForTimeout(600)
  await word(page, 'swift').click()
  await expect(word(page, 'swift')).toHaveAttribute('aria-pressed', 'false')
  await look('3-words')
  await fits(page)
  await tapTwice(button(page, 'Next'))
  await expect(page.getByRole('heading', { name: 'The Low Part' })).toBeVisible()
  await arrived(page)
  await word(page, 'brook').click()
  await word(page, 'They').first().click()
  // Every place the word stands is marked, because it is one word.
  await expect(page.locator('.heard-word[aria-pressed="true"]')).toHaveText(['brook', 'They', 'They'])
  await look('4-page')
  await fits(page)
  expect((await ada(page)).readToMe, 'nothing is saved before the end').toBeUndefined()
  await tapTwice(button(page, 'Done'))
  await expect(page.getByRole('heading', { name: 'Thank you for reading!' })).toBeVisible()
  await look('5-after')
  await expect(page.locator('.heard-alone')).toHaveText('swift, crate, gleam, churn, chipmunk, woke, crept')
  await expect(page.locator('.heard-hard li')).toHaveText([/^cocoon/, /^brook/, /^they/])

  const record = await ada(page)
  expect(record.readToMe['the-low-part']).toMatchObject({ heard: 'all', hard: ['cocoon', 'brook', 'they'] })
  expect(Object.keys(record.patterns).filter((id) => record.patterns[id].wantsPractice).sort()).toEqual(['oo', 'oobook'])
  expect(record.trickyWordChecks.they.wantsPractice).toBe(true)
  expect(await voice.spoken(), 'the voice never helps').toEqual([])

  await page.locator('.read-to-me .big-button').click()
  await expect(page).toHaveURL(/grown-ups/)
  await expect(page.locator('.heard-alone')).toBeVisible()
  await expect(button(page, 'Listen again')).toBeVisible()
  await look('6-grown-ups-after')
})

test('stopping early keeps what was heard, and leaving by the arrow keeps nothing', async ({ page }) => {
  await open(page)
  await button(page, 'Listen to them read').click()
  await button(page, 'Start').click()
  await arrived(page)
  await word(page, 'churn').click()
  await page.getByRole('button', { name: 'Back to the page for grown-ups' }).click()
  await expect(page).toHaveURL(/grown-ups/)
  expect((await ada(page)).readToMe).toBeUndefined()

  // With nothing read or marked, Stop goes straight back.
  await button(page, 'Listen to them read').click()
  await button(page, 'Start').click()
  await button(page, 'Stop here').click()
  await expect(page).toHaveURL(/grown-ups/)
  expect((await ada(page)).readToMe).toBeUndefined()

  // Stopped on the page: the six words were read, and nothing says that the page was.
  await button(page, 'Listen to them read').click()
  await button(page, 'Start').click()
  await button(page, 'Next').click()
  await button(page, 'Stop here').click()
  await expect(page.locator('.heard-alone')).toHaveText('swift, crate, gleam, churn, cocoon, chipmunk')
  await expect(page.getByText('They read every word')).toHaveCount(0)
})
