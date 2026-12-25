import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'

const idsIn = (folder: string) => readdirSync(folder).map((file) => (JSON.parse(readFileSync(`${folder}/${file}`, 'utf8')) as { id?: string }).id).filter((id) => id !== undefined)

/** A child who has done everything, whose wood and treehouse are as full as they can be. */
async function seedEverything(page: Page) {
  await page.addInitScript(
    ([patternIds, storyIds]) => {
      const day = '2026-01-01'
      const known = { metOn: day, metBy: 'lesson', finishedOn: day, steps: 3, gapFrom: day, passedCheck: true, knownOn: day, wantsPractice: false, readings: [], misreadings: 0 }
      const record = {
        patterns: Object.fromEntries(patternIds.map((id) => [id, known])),
        stories: Object.fromEntries(storyIds.map((id) => [id, { finishedOn: day, lastReadOn: day }])),
        sentences: {}, bookmarks: {}, trickyWords: {},
      }
      localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, record }], current: 'x' }))
    },
    [idsIn('content/patterns'), idsIn('content/stories')] as const,
  )
}

const nameOf = (url: string) => /([\w-]+)-[\w-]{8}\.webp/.exec(url)?.[1] ?? ''
const pictures = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((all) => all.map((one) => (one instanceof SVGImageElement ? one.href.baseVal : (one as HTMLImageElement).src)))

test('the wood and the shelf show small pictures, and the wood does not share the line with other screens', async ({ page }) => {
  await giveVoice(page)
  await seedEverything(page)
  // The creatures are held back, as on a slow connection. Nothing for other screens may be asked for until they are here.
  const asked: string[] = []
  let letGo = () => {}
  const held = new Promise<void>((go) => (letGo = go))
  await page.route('**/*.webp', async (route) => {
    const name = nameOf(route.request().url())
    asked.push(name)
    if (name.endsWith('-grown-small')) await held
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => asked.filter((name) => name.endsWith('-grown-small')).length).toBeGreaterThan(20)
  await page.waitForTimeout(300)
  const others = () => asked.filter((name) => name === 'treehouse-room' || (name.startsWith('inside-') && name !== 'inside-birch') || name.endsWith('-grown'))
  expect(others()).toEqual([])
  letGo()
  await expect.poll(others).toContain('inside-plum')
  await expect.poll(others).toContain('cat-grown')

  const inTheWood = (await pictures(page, '.wood-deep image')).map(nameOf)
  expect(inTheWood.filter((name) => /-(hatching|baby|grown)$/.test(name))).toEqual([])

  // Up close, a creature is the full picture.
  await page.goto('/#/clearing/short-vowels')
  await expect.poll(async () => (await pictures(page, '.wood-inside image')).map(nameOf)).toContain('cat-grown')

  await page.goto('/#/treehouse')
  await expect(page.locator('.shelf-cover').first()).toBeVisible()
  const covers = (await pictures(page, '.shelf-cover')).map(nameOf)
  expect(covers.filter((name) => !name.endsWith('-small'))).toEqual([])
})

test('a creature up close is its small copy only until the full picture is here', async ({ page }) => {
  await giveVoice(page)
  await seedEverything(page)
  let letGo = () => {}
  const held = new Promise<void>((go) => (letGo = go))
  await page.route('**/*-grown-*.webp', async (route) => {
    if (nameOf(route.request().url()).endsWith('-grown')) await held
    await route.continue()
  })
  await page.goto('/#/clearing/short-vowels', { waitUntil: 'commit' })
  const creatures = async () => (await pictures(page, '.wood-inside image')).map(nameOf).filter((name) => name.includes('-grown'))
  await expect.poll(creatures).toContain('cat-grown-small')
  letGo()
  await expect.poll(async () => (await creatures()).filter((name) => name.endsWith('-small'))).toEqual([])
  expect(await creatures()).toContain('cat-grown')
})

test('a creature whose full picture cannot be fetched stays as its small copy', async ({ page }) => {
  await giveVoice(page)
  await seedEverything(page)
  let failed = 0
  await page.route('**/*-grown-*.webp', async (route) => {
    if (nameOf(route.request().url()).endsWith('-grown')) {
      failed++
      return route.abort()
    }
    await route.continue()
  })
  await page.goto('/#/clearing/short-vowels', { waitUntil: 'commit' })
  await expect.poll(() => failed).toBeGreaterThan(0)
  await page.waitForTimeout(300)
  const creatures = (await pictures(page, '.wood-inside image')).map(nameOf).filter((name) => name.includes('-grown'))
  expect(creatures).toContain('cat-grown-small')
  expect(creatures.filter((name) => !name.endsWith('-small'))).toEqual([])
})

test('nothing inside the drawing of the wood or a clearing moves without end', async ({ page }) => {
  await giveVoice(page)
  await seedEverything(page)
  for (const place of ['/', '/#/clearing/short-vowels']) {
    await page.goto(place)
    await expect(page.getByTestId('lantern')).toBeVisible()
    // The lantern lies over the drawing, and a tap goes through it.
    const caught = await page.getByTestId('lantern').evaluate((lantern) => {
      const { x, y, width, height } = lantern.getBoundingClientRect()
      return lantern.contains(document.elementFromPoint(x + width / 2, y + height / 2))
    })
    expect(caught).toBe(false)
    // Each step of something moving in there paints the whole drawing again.
    const endless = await page.evaluate(() =>
      document.getAnimations().flatMap(({ effect }) => {
        const target = (effect as KeyframeEffect).target
        return effect?.getTiming().iterations === Infinity && target ? [{ name: target.getAttribute('class'), inside: target.parentElement?.closest('svg') !== null }] : []
      }),
    )
    // The lantern's light, which has a drawing of its own.
    expect(endless).toEqual([{ name: 'lantern-light', inside: false }])
  }
})
