import { expect, test } from '@playwright/test'
import written from '../content/patterns/same.json' with { type: 'json' }
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button, fillGap } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const { begin, hint, pairs } = written.soundAlikes
const firstTwo = pairs.slice(0, 2)
const all = firstTwo.flatMap((pair) => pair.map((one) => ({ ...one, other: pair.find((two) => two !== one)! })))

test('a child meets two pairs that sound the same, and then chooses the spelling that fits each sentence', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/same')
  for (const pair of firstTwo) {
    for (const { word, means } of pair) {
      await expect(page.locator('.next-button')).toHaveCount(0)
      await button(page, word).click()
      await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(means)
      await expect(button(page, word)).toHaveAttribute('data-found')
    }
    await arrived(page)
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
    await expectReadable(page, 'a pair')
    await page.screenshot({ path: info.outputPath(`pair-${pair[0]!.word}.png`) })
    await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 })
    await button(page, 'Next').click()
  }

  const asked: string[] = []
  // The first is missed, so it comes back once at the end.
  for (let turn = 0; turn < all.length + 1; turn++) {
    let one = all[0]!
    await expect.poll(async () => {
      const spoken = await voice.spoken()
      one = all.find(({ sentence }) => sentence === spoken.at(-1))!
      return one && spoken.filter((said) => said.startsWith('Yes!')).length
    }).toBe(turn)
    asked.push(one.word)
    await expect(page.locator('.gap')).toHaveText('')
    await expect(button(page, one.word)).toHaveAttribute('aria-disabled', 'false')
    if (turn === 0) {
      expect((await voice.spoken()).slice(-2)).toEqual([begin, one.sentence])
      // A double tap is one miss.
      await tapTwice(button(page, one.other.word))
      await expect.poll(async () => (await voice.spoken()).slice(-4)).toEqual([begin, one.sentence, one.other.means, one.sentence])
      await expect(button(page, one.word)).toHaveAttribute('data-hinted')
      // The word glows at once, and the spoken hint waits for a second miss.
      await arrived(page)
      await button(page, one.other.word).click()
      await expect.poll(async () => (await voice.spoken()).slice(-3)).toEqual([one.other.means, hint, one.sentence])
      await expect(button(page, one.word)).toHaveAttribute('data-hinted')
      await expectReadable(page, 'a gap')
      await page.screenshot({ path: info.outputPath('gap-missed.png') })
      await button(page, one.word).click()
    } else {
      await arrived(page)
      await tapTwice(button(page, one.word))
    }
  }
  expect(asked.at(-1)).toBe(asked[0])
  expect(new Set(asked).size).toBe(all.length)
  // Three more pairs to meet.
  await expect(button(page, pairs[2]![0]!.word)).toBeVisible()
  expect((await voice.spoken()).filter((said) => said === begin)).toHaveLength(1)
})

test('a later check has sentences with a gap, for pairs the child has met', async ({ page }, info) => {
  const voice = await giveVoice(page)
  const met = pairs.slice(0, 5).flatMap((pair) => pair.map(({ word }) => word))
  // Other lessons make words of the pairs still to come, such as *hair*, and those do not count as met.
  const made = pairs.flat().map(({ word }) => word)
  const alikesMet = pairs.slice(0, 5).map(([first]) => first!.word)
  await page.addInitScript(([words, alikesMet]) => {
    const day = '2026-01-01'
    const same = { metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, alikesMet, steps: 1, gapFrom: day, passedCheck: true, wantsPractice: false, readings: [], misreadings: 0 }
    const record = { patterns: { same }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {}, wordsMade: Object.fromEntries(words.map((word) => [word, day])) }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, record }], current: 'x' }))
  }, [made, alikesMet] as const)
  await page.goto('/#/check/same')
  for (let done = 0; done < 4; done++) {
    await expect(page.getByRole('img', { name: `${done} of 6 questions done` })).toBeVisible()
    for (const card of await page.locator('.word-card').all()) expect(met).toContain(await card.getAttribute('aria-label'))
    await fillGap(page, voice.spoken, async () => {
      await expectReadable(page, 'a gap in a check')
      if (done === 0) await page.screenshot({ path: info.outputPath('check-gap.png') })
    })
  }
  await expect(page.getByRole('img', { name: '4 of 6 questions done' })).toBeVisible()
  await expect(page.locator('.board')).toBeVisible()
})

test('on a phone on its side, Next shows under two words that sound the same', async ({ page }, info) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await giveVoice(page)
  await page.goto('/#/pattern/same')
  for (const { word } of firstTwo[0]!) {
    await button(page, word).click()
    await expect(button(page, word)).toHaveAttribute('data-found')
  }
  await arrived(page)
  await page.screenshot({ path: info.outputPath('pair-on-its-side.png') })
  await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 })
})

test('on a phone on its side, the next pair of a lesson opens at its top', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 331 })
  await giveVoice(page)
  await page.goto('/#/pattern/same')
  for (const { word } of firstTwo[0]!) {
    await button(page, word).click()
    await expect(button(page, word)).toHaveAttribute('data-found')
  }
  await arrived(page)
  await button(page, 'Next').scrollIntoViewIfNeeded()
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await button(page, 'Next').click()
  await expect(button(page, firstTwo[1]![0]!.word)).toBeVisible()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})
