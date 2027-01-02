import { readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { watchCelebrations } from './celebrations'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button, madeEveryShortA, makeWords, playToTheEnd } from './play'
import { expectReadable } from './readable'
import { tapEverythingTwice, tapTwice } from './tapTwice'
import { countWobbles, type Wobbles } from './wobbles'

for (const id of ['short-a', 'ing_end', 'joined', 'dbl', 'drop_e', 'y_to_i', 'er_who', 'nt', 'un', 'tion', 'beats', 'same']) test(`a child who taps everything twice plays ${id} to the end`, async ({ page }, info) => {
  test.skip(id !== 'short-a' && !/^(ipad|ipad-safari)$/.test(info.project.name), 'A lesson takes a while, so once in each engine is enough')
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await page.goto(`/#/pattern/${id}`)
  await playToTheEnd(page, voice.spoken, async () => {})
  await expect(page.getByRole('heading', { name: 'You did it!' })).toBeVisible()
  await twice.hitNothingNew()
})

// Between them these have every kind of step: a second sound to try, endings that go on and come off, long words, and words to take apart.
// Lesson 88 has the longest words so far and a part said as one beat. Lesson 67 has the little mark in every word it asks for, lesson 56 makes a word in two moves, lesson 57 takes a letter off in the first of them, lessons 58, 59 and 78 double a letter or turn a y into i, lesson 61 has all but the last of these at once, and lesson 74 asks for long words one beat at a time.
for (const id of ['short-a', 'ea', 'ing_end', 'joined', 'nt', 'dbl', 'drop_e', 'er_est', 'y_to_i', 'er_who', 'ness', 'un', 'tion', 'beats', 'vowels2', 'mis', 'same']) test(`a child plays ${id} from the lesson to the sentence`, async ({ page }, info) => {
  test.skip(id !== 'short-a' && !/^(ipad|ipad-safari)$/.test(info.project.name), 'A lesson takes a while, so once in each engine is enough')
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  const voice = await giveVoice(page)
  await page.goto(`/#/pattern/${id}`)
  await playToTheEnd(page, voice.spoken, async (name) => {
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${id}-${name}.png` })
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(wide, `${name} is wider than the screen`).toBeLessThanOrEqual(0)
    await expectReadable(page, name)
  })
  await expect(page.getByRole('heading', { name: 'You did it!' })).toBeVisible()
  // The word book is where Next was, and the second tap of a double tap would open it.
  await expect(page.locator('.end-words[data-arriving]')).toHaveCount(1)
  await arrived(page)
  await expectReadable(page)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${id}-end.png` })
  expect(problems).toEqual([])
  // Checks ask only about the pairs that were met here.
  if (id === 'same') expect(await page.evaluate(() => JSON.stringify({ ...localStorage }).match(/alikesMet[^\]]*\]/)?.[0].split(',').length)).toBe(5)

  // The record remembers: a second sitting no longer teaches the same tricky words.
  await page.reload()
  await expect(page.getByRole('img', { name: /^0 of \d+ steps done$/ })).toBeVisible()
})

test('nothing can be answered until the child has heard the question', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: true }))
  await page.goto('/#/pattern/short-a')
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await voice.silence(false)
  await arrived(page)
  // It pulses until it is tapped, and Playwright waits for things to hold still.
  await button(page, 'Hear it again').click({ force: true })
  await makeWords(page)
  for (const word of ['cat', 'map', 'bag']) {
    await button(page, word).click()
    await expect(page.locator('[data-tapped]').filter({ has: button(page, word) })).toBeVisible()
  }
  await voice.silence(true)
  await button(page, 'Next').click()
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await arrived(page)
  // Forced, because Playwright will not tap a card marked as disabled, and a child will.
  await page.locator('.word-card').first().click({ force: true })
  await expect(page.locator('[data-found], [data-wrong]')).toHaveCount(0)

  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  // With sound again, a tap on a card asks, and still answers nothing.
  await voice.silence(false)
  await page.locator('.word-card').first().click({ force: true })
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'false')
  await expect(page.locator('[data-found], [data-wrong]')).toHaveCount(0)
  // The wrong card, because a right one moves straight on.
  const asked = /^Tap (\w+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!
  await page.locator('.word-card').filter({ hasNotText: new RegExp(`^${asked}$`) }).click()
  await expect(page.locator('[data-wrong]')).toBeVisible()
  // The child is told what the other word's letters do.
  await expect.poll(voice.spoken).toContainEqual(expect.stringMatching(/^It has \w in the middle, and \w says \w+\.$/))
})

test('a child drags the e onto hop, takes it off, and puts it back', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/o_e')
  const board = page.locator('.board[data-does]')
  const e = page.locator('.tile[data-hinted]')
  const middle = async (what: typeof e) => {
    const box = (await what.boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const drag = async (to: { x: number; y: number }) => {
    await arrived(page)
    const from = await middle(e)
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to.x, to.y, { steps: 5 })
    await page.mouse.up()
  }
  await expect(e).toBeVisible()
  // Let go too soon, it goes back to its place.
  await drag({ x: (await middle(e)).x, y: (await middle(e)).y - 20 })
  await expect(board).toHaveAttribute('data-does', 'put')
  await drag(await middle(board))
  await expect(page.locator('.board[data-does=take]')).toBeVisible()
  await expect(e).toBeVisible()
  const box = (await board.boundingBox())!
  await drag({ x: box.x + box.width / 2, y: box.y + box.height + 60 })
  await expect(page.locator('.board[data-does=put]')).toBeVisible()
  await expect(e).toBeVisible()
  await drag(await middle(board))
  await expect(page.locator('.pattern-letters')).toHaveText(/o.*e/)
  await expect.poll(voice.spoken).toEqual([
    'hop', 'Drag the e to the end.', 'hope', 'Magic e! The e makes the o say its name: hop, hope.', 'Take the e away.', 'hop', 'Put it back.', 'hope',
    'Tap each word to hear it.',
  ])
})

test('a child hears the words that break the rule', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'o_e', 7)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toMatch(/^Surprise! Rule breakers!/)
  // They were once a quarter of this size on an iPad on its side, and right on a phone.
  await page.setViewportSize({ width: 1180, height: 820 })
  for (const word of await page.locator('.rule-breakers .lesson-word').all()) {
    expect(await word.evaluate((one) => parseFloat(getComputedStyle(one).fontSize))).toBeGreaterThan(60)
  }
  for (const word of ['come', 'love', 'one']) {
    await expect(button(page, 'Next')).toHaveCount(0)
    await button(page, word).click()
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(word)
  }
  await expect(button(page, 'Next')).toBeVisible()
})

test('hearing the question again puts out the letters of a word that was being sounded out', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'o_e', 0)
  const card = page.locator('.word-card')
  await expect(card.first()).toHaveAttribute('aria-disabled', 'false')
  const asked = /^Tap (\w+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!
  await voice.stopAt(5000)
  await card.filter({ hasNotText: new RegExp(`^${asked}$`) }).click()
  await expect(page.locator('[data-sounding]')).not.toHaveCount(0)
  await button(page, 'Hear it again').click()
  await expect(page.locator('[data-sounding]')).toHaveCount(0)
})

test('a double tap on the Next before a sentence does not read the sentence out', async ({ page }) => {
  await giveVoice(page)
  // The second tap comes just after the sentence, on the button that has taken the place of Next.
  await page.addInitScript(() => {
    const seen = new MutationObserver(() => {
      if (!document.querySelector('.sentence')) return
      seen.disconnect()
      setTimeout(() => {
        document.querySelector<HTMLElement>('.big-button')!.click()
        document.documentElement.dataset.tapped = 'yes'
      }, 150)
    })
    seen.observe(document, { childList: true, subtree: true })
  })
  await openAfter(page, 'ing_end', 99)
  await expect(page.locator('html')).toHaveAttribute('data-tapped', 'yes')
  await page.waitForTimeout(600)
  await expect(button(page, 'Next')).toHaveCount(0)
  await button(page, 'I read it').click()
  await expect(button(page, 'Next')).toBeVisible()
})

test('the thread around the last word does not cross the tails of its letters', async ({ page }) => {
  await giveVoice(page)
  // From the last step, which is the sentence, to the end.
  await openAfter(page, 'ing_end', 99)
  await button(page, 'I read it').click()
  await button(page, 'Next').click()
  const word = page.locator('.end-word')
  await expect(word).toHaveText('jumping')
  const room = await word.evaluate((card) => {
    const pen = document.createElement('canvas').getContext('2d')!
    pen.font = getComputedStyle(card).font
    const { fontBoundingBoxDescent, actualBoundingBoxDescent } = pen.measureText('jumping')
    const letters = document.createRange()
    letters.selectNodeContents(card.querySelector('.letters')!.firstElementChild!)
    const tails = letters.getBoundingClientRect().bottom - fontBoundingBoxDescent + actualBoundingBoxDescent
    return card.getBoundingClientRect().bottom - tails
  })
  // A stitch reaches this far in from the edge.
  expect(room).toBeGreaterThanOrEqual(10)
})

test('misses in the pairs still count after the child leaves partway, each pair once', async ({ page }) => {
  const voice = await giveVoice(page)
  // From the start, or the first pair is any of them.
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openAfter(page, 'o_e', 0)
  const card = page.locator('.word-card')
  const misses = () => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.patterns.o_e.place.misses)
  const missed = new Set<string>()
  // The first pair is the same one when the child comes back, and then another. `luck` is for the next time.
  for (const luck of [0.999, 0, 0]) {
    await expect(card.first()).toHaveAttribute('aria-disabled', 'false')
    const asked = /^Tap (\w+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!
    missed.add((await card.allTextContents()).sort().join())
    await card.filter({ hasNotText: new RegExp(`^${asked}$`) }).click()
    await expect(page.locator('[data-wrong]')).toBeVisible()
    expect(await misses()).toEqual({ pair: missed.size, chain: 0 })
    // Not a reload, which would put back the record the test began with.
    await page.evaluate((luck) => (Math.random = () => luck, location.hash = '#/'), luck)
    await expect(card).toHaveCount(0)
    await page.evaluate(() => (location.hash = '#/pattern/o_e'))
  }
  // The same pair more than once, and another one.
  expect(missed.size).toBe(2)
})

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`a right answer is celebrated, and a wrong one is not (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    const voice = await giveVoice(page)
    await openAfter(page, 'short-a', 0)
    const card = page.locator('.word-card')
    await expect(card.first()).toHaveAttribute('aria-disabled', 'false')
    const asked = /^Tap (\w+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!
    await card.filter({ hasNotText: new RegExp(`^${asked}$`) }).click()
    await expect(page.locator('[data-wrong]')).toBeVisible()
    await expect(page.locator('.celebration')).toHaveCount(0)

    const seen = await watchCelebrations(page)
    await button(page, asked).click()
    // Eight sparkles and the word, and gone with the voice. By itself it would stay for 1.4 seconds.
    await expect.poll(async () => (await seen.celebrations())[0]?.lasted).toBeLessThan(1000)
    expect(await seen.celebrations()).toMatchObject([{ word: 'Yes!', moving: reducedMotion === 'reduce' ? 0 : 9, letsTapsThrough: true }])
    expect(await seen.notes()).toBe(1)
  })
}

test('the warm-up from earlier patterns goes without the sparkles', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'short-a', 0)
  await page.goto('/#/pattern/ck')
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'false')
  const seen = await watchCelebrations(page)
  const asked = /^Tap (\w+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!
  await button(page, asked).click()
  await expect.poll(voice.spoken).toContain(`Yes! ${asked}.`)
  expect(await seen.celebrations()).toEqual([])
  expect(await seen.notes()).toBe(0)
})

test('the words that break the rule wait for a lesson that went well', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'o_e', 6, { pair: 2, chain: 0 })
  await expect(page.locator('.lesson-words')).toBeVisible()
  const words = page.locator('.sounded-word')
  for (let i = 0; i < (await words.count()); i++) {
    await words.nth(i).click()
    await expect(page.locator('[data-tapped]')).toHaveCount(i + 1)
  }
  await button(page, 'Next').click()
  await expect(page.locator('.tricky-word, .sentence').first()).toBeVisible()
  expect((await voice.spoken()).join()).not.toContain('Surprise!')
})

test('misses in the pairs and chains are kept with the place, each question once', async ({ page }) => {
  const voice = await giveVoice(page)
  // Always the last choice, so the same words and tiles come up.
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openAfter(page, 'o_e', 0)
  const asked = async (kind: string) => new RegExp(`^${kind} (\\w+)\\.$`).exec((await voice.spoken()).at(-1) ?? '')?.[1]
  const misses = () => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.patterns.o_e.place.misses)
  // Every pair is missed, and missed again when it comes back.
  const pairs = new Set<string>()
  while (!(await page.locator('.board').isVisible())) {
    const word = await asked('Tap')
    const card = page.locator('.word-card[aria-disabled=false]:not([data-wrong])')
    if (word && (await card.count()) === 2) {
      pairs.add((await page.locator('.word-card').allTextContents()).sort().join())
      await page.locator('.word-card').filter({ hasNotText: new RegExp(`^${word}$`) }).click()
      await expect(page.locator('.word-card[data-hinted]')).toBeVisible()
      await page.locator('.word-card[data-hinted]').click()
    }
    await page.waitForTimeout(40)
  }
  expect(await misses()).toEqual({ pair: pairs.size, chain: 0 })

  // Tries whatever comes first, so some changes in the chain are missed, some more than once.
  // The page itself notes each miss, because on a busy machine one can come and go between two looks from here.
  const missed = await page.evaluateHandle(() => {
    const missed = new Set<string>()
    const look = () => {
      const board = document.querySelector('.question:has([data-wrong]) .board:not([data-made])')?.getAttribute('aria-label')
      if (board) missed.add(board)
    }
    new MutationObserver(look).observe(document.body, { subtree: true, childList: true, attributes: true })
    return missed
  })
  while (!(await page.locator('.read-words').isVisible())) {
    const word = await asked('Make')
    const choices = '.board:not([data-made]) button, .question:has(.board:not([data-made])) .tile'
    const hinted = page.locator(choices).and(page.locator('[data-hinted]'))
    const next = (await hinted.count()) > 0 ? hinted : page.locator(choices).and(page.locator(':not([data-wrong])')).first()
    if (word || (await hinted.count()) > 0) await next.click({ timeout: 1000 }).catch(() => {})
    await page.waitForTimeout(40)
  }
  const chain = await missed.evaluate(({ size }) => size)
  expect(chain).toBeGreaterThan(0)
  expect(await misses()).toEqual({ pair: pairs.size, chain })
})

test('a child who stops partway goes on from there the same day', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/#/pattern/short-a')
  await makeWords(page)
  const words = page.locator('.lesson-words .sounded-word')
  await expect(words.first()).toBeVisible()
  for (let i = 0; i < (await words.count()); i++) {
    await words.nth(i).click()
    await expect(page.locator('[data-tapped]')).toHaveCount(i + 1)
  }
  await button(page, 'Next').click()
  await expect(page.locator('.pair')).toBeVisible()
  await page.reload()
  await expect(page.locator('.pair')).toBeVisible()
})

test('on a small phone, the next step of a lesson opens at its top', async ({ page }) => {
  await giveVoice(page)
  await page.setViewportSize({ width: 375, height: 553 })
  await page.goto('/#/pattern/short-a')
  await makeWords(page)
  const words = page.locator('.lesson-words .sounded-word')
  await expect(words.first()).toBeVisible()
  for (const word of await words.all()) await word.click()
  // Room to scroll, whatever the step leaves.
  await page.evaluate(() => (document.body.style.paddingBottom = '600px'))
  await button(page, 'Next').hover()
  await page.evaluate(() => scrollTo(0, 80))
  await button(page, 'Next').click()
  await expect(page.locator('.pair')).toBeVisible()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('a word that does not work with the usual sound is tried with its other one', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'ou', 6)
  await expect.poll(voice.spoken).toContain('Tap each word to hear it.')
  await button(page, 'snow').click()
  await expect(page.locator('[data-tapped]')).toHaveCount(1)
  expect((await voice.spoken()).slice(-4)).toEqual([
    '/s-n-ow/', 'ow did not make a word. Try its other sound: oh.', '/s-n-oh/', 'snow',
  ])
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${test.info().project.name}-other.png` })
})

test('a wrong tile never lands, and the right one can be dragged', async ({ page }) => {
  await giveVoice(page)
  // Always the first choice, so the same chain and tiles come up.
  await madeEveryShortA(page)
  await page.addInitScript(() => (Math.random = () => 0.999))
  await page.goto('/#/pattern/short-a')
  await makeWords(page)
  for (const word of ['cat', 'map', 'bag']) {
    await button(page, word).click()
    await expect(page.locator('[data-tapped]').filter({ has: button(page, word) })).toBeVisible()
  }
  await button(page, 'Next').click()
  while (!(await page.locator('.board').isVisible())) {
    const card = page.locator('.word-card[aria-disabled=false]:not([data-wrong])').first()
    await card.click({ timeout: 500 }).catch(() => {})
  }
  const board = page.getByRole('img', { name: 'cat' })
  const [right, wrong] = [button(page, 'h'), page.locator('.tile').filter({ hasNotText: /^h$/ })]
  await expect
    .poll(async () => {
      await wrong.click({ timeout: 300 }).catch(() => {})
      return wrong.isDisabled()
    })
    .toBe(true)
  await expect(board).toBeVisible()

  const middle = async (what: typeof board) => {
    const box = (await what.boundingBox())!
    return [box.x + box.width / 2, box.y + box.height / 2] as const
  }
  const seen = await watchCelebrations(page)
  await page.mouse.move(...(await middle(right)))
  await page.mouse.down()
  await page.mouse.move(...(await middle(board)), { steps: 5 })
  await page.mouse.up()
  await expect(page.getByRole('img', { name: 'hat' })).toBeVisible()
  // Making the next word in a chain has the sparkles and no word, as in Spell Book.
  await expect.poll(seen.celebrations).toMatchObject([{ word: null, moving: 8 }])
})

/** Opens a pattern after so many steps past its lesson, as if the child had stopped there earlier today. */
async function openAfter(page: Page, id: string, stepsDone: number, misses?: { pair: number; chain: number }, twoMoves?: number[]) {
  await page.addInitScript(({ id, stepsDone, misses, twoMoves }) => {
    const now = new Date()
    const on = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const pattern = {
      metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false,
      readings: [], misreadings: 0, place: { on, stepsDone, misses, twoMoves },
    }
    const record = { patterns: { [id]: pattern }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    const children = [{ id: 'x', name: 'Ada', addedOn: on, record }]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  }, { id, stepsDone, misses, twoMoves })
  await page.goto(`/#/pattern/${id}`)
}

const openAtReading = (page: Page) => openAfter(page, 'u_e', 4)

test('a golden outline goes around a word, and then it can be tapped', async ({ page }) => {
  await giveVoice(page)
  // The page itself taps, as soon as the word takes taps. On a busy machine a tap from here can arrive when the outline is already all the way around.
  await page.addInitScript(() => {
    const tooSoon = new Promise((done) => {
      new MutationObserver((_, watching) => {
        const word = document.querySelector<HTMLElement>('.read-word:not([data-arriving]):has(.read-outline rect[data-measured])')
        if (!word) return
        watching.disconnect()
        const goingAround = () => word.querySelector('.read-outline rect')?.getAnimations()[0]
        const before = goingAround()
        const outlines = document.querySelectorAll('.read-outline').length
        const around = before?.playState
        const left = parseFloat(getComputedStyle(word.querySelector('.read-outline rect')!).strokeDashoffset) > 0
        word.click()
        setTimeout(() => done({ outlines, around, left, wobbles: !!word.querySelector('[data-early]'), read: word.hasAttribute('data-read'), goesOn: goingAround() === before }))
      }).observe(document, { subtree: true, childList: true, attributes: true })
    })
    Object.assign(window, { tooSoon })
  })
  await openAtReading(page)
  const word = page.locator('.read-word').first()

  // Too soon: the letters wobble, nothing is checked, and the outline goes on from where it was.
  const tooSoon = await page.evaluate(() => (window as unknown as { tooSoon: Promise<object> }).tooSoon)
  expect(tooSoon).toEqual({ outlines: 1, around: 'running', left: true, wobbles: true, read: false, goesOn: true })

  // It shows, and by now it has gone all the way around.
  await expect(word).toHaveAttribute('data-ready', 'true')
  const outline = word.locator('.read-outline')
  await expect(outline).toBeVisible()
  await expect.poll(() => outline.locator('rect').evaluate((rect) => parseFloat(getComputedStyle(rect).strokeDashoffset))).toBe(0)
  await word.click()
  await expect(word).toHaveAttribute('data-read', 'true')
  await expect(word.locator('.read-outline')).toHaveCount(0)
  await expect(page.locator('.read-word').nth(1).locator('.read-outline')).toBeVisible()
})

test('with less motion, the outline shows only when a word can be tapped', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await giveVoice(page)
  await openAtReading(page)
  const word = page.locator('.read-word').first()
  await expect(word.locator('.read-outline')).toBeAttached()
  await expect(word.locator('.read-outline')).toBeHidden()
  await expect(word).toHaveAttribute('data-ready', 'true')
  await expect(word.locator('.read-outline')).toBeVisible()
})

/** An iPad mini and a phone, each on its side, and the smallest phone. */
const SMALL_SCREENS = [{ width: 1024, height: 672 }, { width: 750, height: 342 }, { width: 320, height: 454 }]

test('every letter for a long word shows at once', async ({ page }) => {
  await giveVoice(page)
  await openAfter(page, 'ing_end', 5)
  await expect(page.locator('.tile').first()).toBeVisible()
  for (const size of SMALL_SCREENS) {
    await page.setViewportSize(size)
    const lowest = await page.locator('.tile').evaluateAll((tiles) => Math.max(...tiles.map((tile) => tile.getBoundingClientRect().bottom + scrollY)))
    expect(Math.floor(lowest), `the lowest letter at ${size.width} by ${size.height}`).toBeLessThanOrEqual(size.height)
  }
})

test('on a phone on its side, nobody scrolls to a letter of the longest words or to the way on from a tricky word', async ({ page }) => {
  await giveVoice(page)
  await openAfter(page, 'joined', 6)
  await expect(page.locator('.tile').first()).toBeVisible()
  const sizes = [{ width: 750, height: 342 }, { width: 667, height: 375 }, { width: 844, height: 390 }]
  /** As much as an iPhone keeps free at each side for its camera, which the test browsers do not have. */
  const beside = (px: number) => page.evaluate((px) => {
    document.querySelector<HTMLElement>('.in-steps')!.style.paddingInline = `${px}px`
    document.querySelector<HTMLElement>('.tray')!.style.setProperty('--page-sides', `${2 * px}px`)
  }, px)
  // As many letters as *happiness* and *telescope* have tiles. Only the size matters here.
  for (const letters of [8, 9, 10]) {
    await page.locator('.tray').evaluate((tray, letters) => {
      while (tray.children.length > letters) tray.lastElementChild!.remove()
      while (tray.children.length < letters) tray.append(tray.firstElementChild!.cloneNode(true))
      // The widest letter there is.
      for (const tile of [...tray.children].slice(0, 2)) tile.textContent = 'm'
    }, letters)
    for (const size of sizes) {
      await page.setViewportSize(size)
      await beside(size.width === 844 ? 47 : 16)
      const boxes = await page.locator('.tile').evaluateAll((tiles) => tiles.map((tile) => tile.getBoundingClientRect().toJSON() as DOMRect))
      for (const { left, right, bottom, width } of boxes) {
        expect(bottom, `${letters} letters at ${size.width}`).toBeLessThanOrEqual(size.height)
        expect(left).toBeGreaterThanOrEqual(0)
        expect(right).toBeLessThanOrEqual(size.width)
        expect(width).toBeGreaterThanOrEqual(44)
      }
    }
  }
  await openAfter(page, 'nt', 7)
  await page.reload()
  await expect(page.locator('.tricky-word')).toBeVisible()
  for (const picture of [false, true]) {
    // A word whose meaning is shown has a picture. Only its size matters here.
    if (picture) await page.locator('.tricky-word').evaluate((word) => {
      word.parentElement!.toggleAttribute('data-pictured', true)
      word.before(Object.assign(new Image(300, 300), { className: 'word-picture', src: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="gold"/></svg>' }))
    })
    for (const size of sizes) {
      await page.setViewportSize(size)
      const next = (await button(page, 'Next').boundingBox())!
      expect(next.y + next.height, `Next at ${size.width}, picture: ${picture}`).toBeLessThanOrEqual(size.height)
    }
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/tricky-${picture}.png` })
  }
})

test('a child finds where a long word comes apart', async ({ page }) => {
  const voice = await giveVoice(page)
  // The steps before it: pairs, and two chains with their reading.
  await openAfter(page, 'joined', 5)
  const board = page.locator('.comes-apart')
  await expect(board).toHaveAttribute('aria-label', 'sunset')
  await expect(page.locator('.split-place[data-hinted]')).toHaveAttribute('aria-label', 'sun set')
  expect((await voice.spoken()).slice(-3)).toEqual(['Long words come apart into beats.', 'sunset', 'Tap where it comes apart.'])

  await button(page, 's unset').click()
  await expect.poll(async () => (await voice.spoken()).slice(-5)).toEqual(['It comes apart between the two short words.', 'Listen.', 'sun', 'set', 'sunset'])
  await button(page, 'sun set').click()
  await expect.poll(async () => (await voice.spoken()).slice(-5, -2)).toEqual(['sun', 'set', 'Yes! sunset.'])

  // The next one is not shown where, until it is missed.
  await expect(board).not.toHaveAttribute('aria-label', 'sunset')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Tap where it comes apart.')
  await expect(page.locator('.split-place[data-hinted]')).toHaveCount(0)
})

test('a child finds every place where a word with three beats comes apart, in any order', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'beats', 5)
  const board = page.locator('.comes-apart')
  await expect(board).toHaveAttribute('aria-label', 'banana')
  await expect(page.locator('.split-place[data-hinted]')).toHaveAttribute('aria-label', 'ba nana')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Tap where it comes apart.')

  await button(page, 'banan a').click()
  // It is open there, and the child is asked for the other place.
  await expect(page.locator('.board-letter[data-second]')).toHaveCount(1)
  await expect(board).not.toHaveAttribute('data-made')
  await expect(button(page, 'banan a')).toHaveCount(0)
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['Tap where it comes apart.', 'Tap where it comes apart.'])
  await button(page, 'ba nana').click()
  await expect.poll(voice.spoken).toContain('Yes! banana.')
  await expect(board).not.toHaveAttribute('aria-label', 'banana')

  // Help for a place that was missed is gone once that place is found.
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Tap where it comes apart.')
  await arrived(page)
  await expect(page.locator('.split-place[data-hinted]')).toHaveCount(0)
  const places = page.locator('.split-place')
  for (let i = 0; (await page.locator('.split-place[data-hinted]').count()) === 0; i += 1) await places.nth(i).click()
  const before = await places.count()
  await page.locator('.split-place[data-hinted]').click()
  await expect(places).toHaveCount(before - 1)
  await expect(page.locator('.split-place[data-hinted]')).toHaveCount(0)
})

test('the longest words to make and to spell stay on the screen', async ({ page }) => {
  await giveVoice(page)
  await openAfter(page, 'beats', 6)
  const board = page.locator('.board')
  await expect(board).toBeVisible()
  // As many letters as *telescope*, *basketball* and *caterpillar*. Only the size matters here.
  for (const letters of [9, 10, 11]) {
    await board.evaluate((el, letters) => {
      el.removeAttribute('style')
      while (el.children.length < letters) el.append(el.lastElementChild!.cloneNode(true))
    }, letters)
    for (const size of [{ width: 1080, height: 810 }, { width: 810, height: 1080 }, { width: 390, height: 664 }, ...SMALL_SCREENS]) {
      await page.setViewportSize(size)
      const box = (await board.boundingBox())!
      expect(box.x, `${letters} letters at ${size.width}`).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, `${letters} letters at ${size.width}`).toBeLessThanOrEqual(size.width)
    }
  }
})

test('a tap on a long word that could not be heard asks again, and splits nothing', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: 'tap-where-it-comes-apart' }))
  await openAfter(page, 'joined', 5)
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await arrived(page)
  await voice.silence(false)
  await button(page, 's unset').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Tap where it comes apart.')
  await expect(page.locator('.split-place[data-hinted]')).toBeVisible()
  await expect(page.locator('.split-place[data-bounced]')).toHaveCount(0)
})

test('after a wrong place to split a word another one takes the next tap at once, and each wobbles whenever it is tried', async ({ page }) => {
  await giveVoice(page)
  await openAfter(page, 'joined', 5)
  await expect(page.locator('.split-place[data-hinted]')).toBeVisible()
  await arrived(page)
  await countWobbles(page)
  const { held, during, after } = await page.evaluate(async () => {
    const { wobbles } = window as unknown as { wobbles: Wobbles }
    const [place, other] = document.querySelectorAll<HTMLElement>('.split-place:not([data-hinted])')
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    const until = async (done: () => boolean) => {
      for (let i = 0; i < 200 && !done(); i++) await wait(50)
    }
    /** How many wobbles one tap begins. */
    const wobblesOnTap = async (place: HTMLElement) => {
      const before = wobbles.begun
      place.click()
      await until(() => wobbles.begun > before)
      return wobbles.begun - before
    }
    await wobblesOnTap(place!)
    const held = document.querySelectorAll('.split-place[data-arriving]').length
    const during = await wobblesOnTap(other!)
    await until(() => !document.querySelector('[data-just-missed]'))
    return { held, during, after: await wobblesOnTap(other!) }
  })
  expect(held).toBe(0)
  expect(during).toBe(1)
  expect(after).toBe(1)
})

test('hearing a long word again puts out the letters of the half that was being said', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'joined', 5)
  await expect(page.locator('.split-place[data-hinted]')).toBeVisible()
  await voice.holdOn('sun')
  await button(page, 's unset').click()
  await expect(page.locator('[data-sounding]')).toHaveCount(3)
  await button(page, 'Hear it again').click()
  await expect(page.locator('[data-sounding]')).toHaveCount(0)
})

test('the light that helps with one half of a long word goes out for the next', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openAfter(page, 'joined', 6)
  await expect.poll(async () => (await voice.spoken()).slice(-3)).toEqual(['Spell sunset.', 'First,', 'sun'])
  const [lit, tile] = [page.locator('.tile[data-hinted]'), (letter: string) => page.locator('.tile:not([data-gone])', { hasText: letter }).first()]
  // Read from the tray, because a spare tile changes when a safer one is found.
  const spare = (await page.locator('.tile').allTextContents()).find((letter) => !'sunset'.includes(letter))!
  const missTwice = async () => {
    await tile(spare).click()
    await expect(lit).toHaveCount(0)
    await arrived(page)
    await tile(spare).click()
  }
  await missTwice()
  for (const letter of 'sun') {
    await expect(lit).toHaveText(letter)
    await tile(letter).click()
  }
  await expect(page.getByRole('img', { name: 'sun', exact: true })).toBeVisible()
  await expect(lit).toHaveCount(0)
  await missTwice()
  await expect(lit).toHaveText('s')
})

for (const standStill of [false, true]) test(`a double tap on a wrong letter is one miss${standStill ? ', also when the iPad stands still' : ''}`, async ({ page }) => {
  const voice = await giveVoice(page)
  // Always *sunset*, which is asked for in two beats.
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openAfter(page, 'joined', 6)
  await expect.poll(async () => (await voice.spoken()).at(-2)).toBe('First,')
  await arrived(page)
  const word = (await voice.spoken()).find((said) => said.startsWith('Spell '))!.slice(6, -1)
  const wrong = page.locator('.tile').nth((await page.locator('.tile').allTextContents()).findIndex((letter) => !word.includes(letter)))
  const helped = async () => (await voice.spoken()).filter((said) => said === 'Listen.').length
  await tapTwice(wrong, { standStill })
  await expect.poll(helped).toBe(1)
  await arrived(page)
  await expect(page.locator('.tile[data-hinted]')).toHaveCount(0)
  // A tap after that is a new try, and its help comes.
  await wrong.click()
  await expect(page.locator('.tile[data-hinted]')).toHaveText(word[0]!)
  await expect.poll(helped).toBe(2)
})

test('a double tap on a wrong place to split a word is one miss', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'joined', 5)
  await expect(page.locator('.split-place[data-hinted]')).toBeVisible()
  await arrived(page)
  await tapTwice(button(page, 's unset'))
  await arrived(page)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('sunset')
  expect((await voice.spoken()).filter((said) => said === 'It comes apart between the two short words.')).toHaveLength(1)
})

/** Opens lesson 74 where it asks for *unzip*, one beat at a time, and waits until that has been heard. */
async function spellUnzip(page: Page) {
  const voice = await giveVoice(page)
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openAfter(page, 'un', 6)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('the beat u n')
  await arrived(page)
  const tile = (letter: string) => page.locator('.tile:not([data-gone])', { hasText: letter }).first()
  const said = async (count: number) => (await voice.spoken()).slice(-count)
  const board = (letters: string) => page.getByRole('img', { name: letters, exact: true })
  return { voice, tile, said, board }
}

test('a long word is spelled one beat at a time', async ({ page }) => {
  const { voice, tile, said } = await spellUnzip(page)
  expect(await said(3)).toEqual(['Spell unzip.', 'First,', 'the beat u n'])
  for (const letter of 'un') await tile(letter).click()
  await expect.poll(() => said(5)).toEqual(['Spell unzip.', 'First,', 'the beat u n', 'Now,', 'zip'])
  for (const letter of 'zip') await tile(letter).click()
  await expect.poll(voice.spoken).toContain('Yes! unzip.')
})

test('a wrong letter in a long word gets help with its own beat only', async ({ page }) => {
  const { voice, tile, said } = await spellUnzip(page)
  const lit = page.locator('.tile[data-hinted]')
  await tile('l').click()
  await expect.poll(() => said(3)).toEqual(['Listen.', '/u-n/', 'the beat u n'])
  // Sooner than this, a tap on the same letter is the second of a double tap.
  await arrived(page)
  await tile('l').click()
  await expect(lit).toHaveText('u')
  await tile('u').click()
  await tile('n').click()
  await expect(lit).toHaveCount(0)
  await expect.poll(() => said(2)).toEqual(['Now,', 'zip'])
  await tile('l').click()
  await expect.poll(() => said(3)).toEqual(['Listen.', '/z-i-p/', 'zip'])
  await expect(lit).toHaveCount(0)
  await arrived(page)
  await tile('l').click()
  await expect(lit).toHaveText('z')
  for (const letter of 'zip') await tile(letter).click()
  await expect.poll(voice.spoken).toContain('Yes! unzip.')
})

test("a wrong letter among the pattern's own brings its rule into a word spelled by beats", async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => (Math.random = () => 0.999))
  await openAfter(page, 'le', 6)
  await expect.poll(voice.spoken).toContain('First,')
  await arrived(page)
  const word = /^Spell (\w+)le\.$/.exec((await voice.spoken()).find((one) => one.startsWith('Spell '))!)![1]!
  const tile = (letter: string) => page.locator('.tile:not([data-gone])', { hasText: letter }).first()
  // Misses that the rule does not explain, one in each beat. They must not use it up.
  await tile('e').click()
  for (const letter of word.slice(0, -1)) await tile(letter).click()
  await tile('e').click()
  await tile(word.at(-1)!).click()
  const rule = 'At the end of a longer word, l and e can say ul.'
  expect(await voice.spoken()).not.toContain(rule)
  await tile('e').click()
  await expect.poll(voice.spoken).toContain(rule)
  // And once is enough.
  await expect.poll(async () => (await voice.spoken()).at(-2)).toMatch(/^\//)
  await tile('l').click()
  await page.locator('.tile:not([data-gone])').filter({ hasNotText: 'e' }).first().click()
  await expect.poll(async () => (await voice.spoken()).slice(-6)).toContain('That one says')
  expect((await voice.spoken()).filter((one) => one === rule)).toHaveLength(1)
})

test('help with a letter stops once that letter is there', async ({ page }) => {
  const { voice, tile, said, board } = await spellUnzip(page)
  await voice.hold(true)
  await tile('l').click()
  await expect.poll(() => said(1)).toEqual(['That one says'])
  await tile('u').click()
  await expect(board('u')).toBeVisible()
  await voice.hold(false)
  // Nothing more of it: no "Listen.", and no sounding out. Only the beat, which the miss may have cut short.
  await expect.poll(() => said(2)).toEqual(['That one says', 'the beat u n'])
  await page.waitForTimeout(300)
  expect(await said(2)).toEqual(['That one says', 'the beat u n'])
})

test('a fast child is not held up between two beats, and a wrong letter there is not talked over', async ({ page }) => {
  const { voice, tile, said, board } = await spellUnzip(page)
  // The second tap of each comes well inside the pause before "Now, zip."
  await tapTwice(tile('u'))
  await page.evaluate(() => {
    const tap = (letter: string) => [...document.querySelectorAll<HTMLElement>('.tile:not([data-gone])')].find((tile) => tile.textContent === letter)!.click()
    tap('n')
    setTimeout(() => tap('l'), 50)
  })
  await expect(board('un')).toBeVisible()
  await expect.poll(() => said(3)).toEqual(['Listen.', '/z-i-p/', 'zip'])
  // Longer than the pause: what was waiting to be said was dropped.
  await page.waitForTimeout(500)
  expect(await voice.spoken()).not.toContain('Now,')
  for (const letter of 'zip') await tile(letter).click()
  await expect.poll(voice.spoken).toContain('Yes! unzip.')
})

test('a child may start on a long word before its first beat has been said', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => {
    Math.random = () => 0.999
    Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holdOn: '/line/first.' })
  })
  await openAfter(page, 'un', 6)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First,')
  await arrived(page)
  await page.locator('.tile', { hasText: 'u' }).click()
  await expect(page.getByRole('img', { name: 'u', exact: true })).toBeVisible()
  expect((await voice.spoken()).at(-1)).toBe('First,')
})

test('hearing a long word again, or coming back to it, asks for the beat the child is on', async ({ page }) => {
  const { tile, said, voice } = await spellUnzip(page)
  await button(page, 'Hear it again').click()
  await expect.poll(async () => (await voice.spoken()).filter((one) => one === 'First,')).toHaveLength(2)
  for (const letter of 'un') await tile(letter).click()
  await expect.poll(() => said(2)).toEqual(['Now,', 'zip'])
  await button(page, 'Hear it again').click()
  await expect.poll(() => said(3)).toEqual(['Spell unzip.', 'Now,', 'zip'])
  await tile('z').click()
  for (const hidden of [true, false]) await page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { value, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await expect.poll(async () => (await voice.spoken()).filter((one) => one === 'Spell unzip.')).toHaveLength(4)
  await expect.poll(() => said(3)).toEqual(['Spell unzip.', 'Now,', 'zip'])
})

test('a long word spelled by its beats fits the screen, with a gap between them', async ({ page }) => {
  await spellUnzip(page)
  const board = page.locator('.board[data-beats]')
  // As long as they come in this lesson. Only its size matters here.
  await board.evaluate((el) => {
    el.append(el.lastElementChild!.cloneNode(true))
    ;(el as HTMLElement).style.setProperty('--count', '8')
  })
  for (const size of [...SMALL_SCREENS, { width: 390, height: 664 }]) {
    await page.setViewportSize(size)
    const lefts = await board.locator('.slot').evaluateAll((slots) => slots.map((slot) => slot.getBoundingClientRect().left))
    const step = lefts[1]! - lefts[0]!
    expect(lefts[2]! - lefts[1]!, `the gap at ${size.width}`).toBeGreaterThan(step * 1.25)
    const box = (await board.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width, `the board at ${size.width}`).toBeLessThanOrEqual(size.width)
    const lowest = await page.locator('.tile').evaluateAll((tiles) => Math.max(...tiles.map((tile) => tile.getBoundingClientRect().bottom + scrollY)))
    expect(Math.floor(lowest), `the lowest letter at ${size.width} by ${size.height}`).toBeLessThanOrEqual(size.height)
  }
})

// *Umbrella* is as long as they come in the lesson on three beats, and comes apart in two places.
for (const [id, letters, count] of [['joined', 'wm', 9], ['beats', 'mb', 10]] as const) test(`a long word in ${id} fits the screen before and after it comes apart, with room to tap`, async ({ page }) => {
  await giveVoice(page)
  await openAfter(page, id, 5)
  const board = page.locator('.comes-apart')
  await expect(page.locator('.split-place[data-hinted]')).toBeVisible()
  // As long as they come in this lesson. Only its size matters here.
  await board.evaluate((el, [letters, count]) => {
    for (const letter of letters) el.append(Object.assign(el.lastElementChild!.cloneNode(true), { textContent: letter }))
    ;(el as HTMLElement).style.setProperty('--count', String(count))
    ;(el as HTMLElement).style.setProperty('--letters', String(el.children.length))
  }, [letters, count] as const)
  // For eight letters. The smallest phone has no room for more, and the others come within two pixels of the 44 that a finger needs.
  for (const [size, leastWide] of [[SMALL_SCREENS[0]!, 44], [SMALL_SCREENS[1]!, 44], [SMALL_SCREENS[2]!, 34], [{ width: 375, height: 553 }, 42], [{ width: 390, height: 664 }, 43]] as const) {
    await page.setViewportSize(size)
    for (const made of [false, true]) {
      // In *beats* a word opens in two places, and in *joined* in one.
      await board.evaluate((el, [made, places]) => {
        el.toggleAttribute('data-made', made)
        for (const at of [2, 5].slice(0, places)) el.children[at]!.toggleAttribute('data-second', made)
        ;(el as HTMLElement).style.setProperty('--open', String(made ? places : 0))
      }, [made, id === 'beats' ? 2 : 1] as const)
      await expect.poll(() => board.evaluate((el) => el.getBoundingClientRect().right - innerWidth), `the board at ${size.width}, apart: ${made}`).toBeLessThanOrEqual(0)
      expect(await board.evaluate((el) => el.getBoundingClientRect().left)).toBeGreaterThanOrEqual(0)
    }
    await board.evaluate((el) => {
      el.removeAttribute('data-made')
      for (const letter of el.children) letter.removeAttribute('data-second')
      ;(el as HTMLElement).style.setProperty('--open', '0')
    })
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((one) => one instanceof CSSTransition).length)).toBe(0)
    const place = (await page.locator('.split-place').first().boundingBox())!
    expect(place.width, `room to tap at ${size.width}`).toBeGreaterThanOrEqual(leastWide)
    expect(place.height).toBeGreaterThanOrEqual(44)
    if (id !== 'beats') continue
    // The second place is still to be found when the first is open.
    await board.evaluate((el) => {
      el.children[2]!.toggleAttribute('data-second', true)
      ;(el as HTMLElement).style.setProperty('--open', '1')
    })
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((one) => one instanceof CSSTransition).length)).toBe(0)
    expect((await page.locator('.split-place').last().boundingBox())!.width, `room to tap the second at ${size.width}`).toBeGreaterThanOrEqual(leastWide - 2)
  }
})

// The first pair of ing_end, and one with an ending of four letters.
for (const [id, random] of [['ing_end', 0.999], ['ness', 0.5]] as const) test(`a long word in ${id} fits its card, without making it wider than the other`, async ({ page }) => {
  await giveVoice(page)
  // Always the same pair.
  await page.addInitScript((random) => (Math.random = () => random), random)
  await openAfter(page, id, 0)
  await expect(page.locator('.word-card')).toHaveCount(2)
  // The widest pair there is. Only its size matters here, and every letter is on its own.
  if (id === 'ness') {
    const letters = page.locator('.word-card', { hasText: 'kindness' }).locator('.letters > *')
    await expect(letters).toHaveCount(8)
    await letters.evaluateAll((all) => all.forEach((one, i) => (one.textContent = 'goodness'[i]!)))
  }
  for (const size of [{ width: 1080, height: 810 }, ...SMALL_SCREENS]) {
    await page.setViewportSize(size)
    const widths = await page.locator('.word-card').evaluateAll((cards) => cards.map((card) => Math.round(card.getBoundingClientRect().width)))
    expect(widths[0], `the cards at ${size.width} by ${size.height}`).toBe(widths[1])
    for (const card of await page.locator('.word-card').all()) {
      const room = await card.evaluate((el) => el.getBoundingClientRect().width - el.querySelector('.letters')!.getBoundingClientRect().width)
      expect(room, `room around ${await card.textContent()} at ${size.width} by ${size.height}`).toBeGreaterThanOrEqual(8)
    }
  }
})

test('changing a long word keeps the board on the screen', async ({ page }) => {
  await giveVoice(page)
  // Always the same two chains. The first one is snow, snowflake, snowball: a chain with more new words comes before one with fewer.
  await page.addInitScript(() => (Math.random = () => 0))
  await openAfter(page, 'joined', 1)
  const fits = async (word: string) => {
    const board = page.getByRole('img', { name: word, exact: true })
    for (const size of SMALL_SCREENS) {
      await page.setViewportSize(size)
      const box = (await board.boundingBox())!
      expect(box.x, `${word} at ${size.width}`).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, `${word} at ${size.width}`).toBeLessThanOrEqual(size.width)
    }
  }
  await fits('snow')
  await button(page, 'flake').click()
  // The next question starts from it, with its last letters in one place.
  await expect(button(page, 'ball')).toBeVisible()
  await fits('snowflake')
})

for (const [id, words] of [['joined', ['sunset', 'starfish', 'cupcake']], ['dbl', ['hopping', 'hopped', 'running']], ['ness', ['kindness', 'softness', 'happiness']]] as const) test(`three long words and Next show at once on an iPad mini: ${id}`, async ({ page }) => {
  await giveVoice(page)
  await page.setViewportSize(SMALL_SCREENS[0]!)
  await page.goto(`/#/pattern/${id}`)
  // This lesson may start with words to make.
  await expect(page.locator('.board[data-does], .lesson-words')).toBeVisible()
  if (await page.locator('.board[data-does]').isVisible()) await makeWords(page)
  for (const word of words) {
    await button(page, word).click()
    await expect(page.locator('[data-tapped]').filter({ has: button(page, word) })).toBeVisible()
  }
  await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 })
})

/** Word building in lesson 56, which always has *hop* first here, then *jump*, *clap* and *help*. */
async function openTwoMoves(page: Page) {
  const voice = await giveVoice(page)
  await openAfter(page, 'dbl', 1, undefined, [0, 1, 5, 3])
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'hop')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make hopping.')
  await arrived(page)
  return voice
}
const chainMisses = (page: Page, id = 'dbl') => page.evaluate((id) => JSON.parse(localStorage.getItem('storywood')!).children[0].record.patterns[id].place.misses?.chain ?? 0, id)
const madeHopping = (page: Page) => page.evaluate(() => Object.hasOwn(JSON.parse(localStorage.getItem('storywood')!).children[0].record.wordsMade ?? {}, 'hopping'))

test('a child doubles the p, and then puts the ending on', async ({ page }) => {
  const voice = await openTwoMoves(page)
  const board = page.locator('[data-two-moves]')
  await expect(page.locator('.tile[data-hinted]')).toHaveCount(0)
  // Twice, as a child taps. The second tap must not be a try at the ending.
  await tapTwice(button(page, 'p'))
  await expect(board).toHaveAttribute('aria-label', 'hopp')
  await expect(page.locator('.tile[data-wrong], .tile[data-bounced], .tile[data-hinted]')).toHaveCount(0)
  await expect(page.locator('.tile:not([data-gone])')).toHaveCount(2)
  await button(page, 'ing').click()
  await expect.poll(voice.spoken).toContain('Yes! hopping.')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make jumping.')
  expect(await madeHopping(page)).toBe(true)
  expect(await chainMisses(page)).toBe(0)
})

test('an ending tried before the p is doubled goes back, and the voice says what to do first', async ({ page }) => {
  const voice = await openTwoMoves(page)
  const board = page.locator('[data-two-moves]')
  await tapTwice(button(page, 'ing'))
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, double the last letter.')
  // The board never shows hoping, and the tile can still be used when its turn comes.
  await expect(board).toHaveAttribute('aria-label', 'hop')
  await expect(page.locator('.tile[data-hinted]')).toHaveText('p')
  await button(page, 'p').click()
  await expect(page.locator('.tile[data-hinted]')).toHaveCount(0)
  await button(page, 'ed').click()
  await expect(board).toHaveAttribute('aria-label', 'hopp')
  await expect(button(page, 'ed')).toBeDisabled()
  await expect(page.locator('.tile[data-hinted]')).toHaveText('ing')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('hopping')
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make jumping.')
  // Three misses, and one question.
  expect(await chainMisses(page)).toBe(1)
  expect((await voice.spoken()).join(' ')).not.toMatch(/hoping|hopped|hopp\b/)
})

test('a word missed again after the child left and came back counts once', async ({ page }) => {
  const voice = await openTwoMoves(page)
  for (let time = 0; time < 2; time++) {
    await button(page, 'ing').click()
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, double the last letter.')
    expect(await chainMisses(page)).toBe(1)
    await page.evaluate(() => (location.hash = '#/'))
    await expect(page.locator('[data-two-moves]')).toHaveCount(0)
    await page.evaluate(() => (location.hash = '#/pattern/dbl'))
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make hopping.')
    await arrived(page)
  }
})

test('the line that says what to do first stops once it is done', async ({ page }) => {
  await page.addInitScript(() => {
    const pause = HTMLMediaElement.prototype.pause
    HTMLMediaElement.prototype.pause = function () {
      document.documentElement.dataset.paused = this.src
      pause.call(this)
    }
  })
  const voice = await openTwoMoves(page)
  await voice.hold(true)
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, double the last letter.')
  await expect(page.locator('html')).not.toHaveAttribute('data-paused', /first-double/)
  await button(page, 'p').click()
  await expect(page.locator('html')).toHaveAttribute('data-paused', /first-double/)
})

test('a word that does not change goes back to its letter, with the reason, and takes its ending as it is', async ({ page }) => {
  const voice = await openTwoMoves(page)
  await button(page, 'p').click()
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make jumping.')
  const board = page.locator('[data-two-moves]')
  await expect(board).toHaveAttribute('aria-label', 'jump')
  await arrived(page)
  await tapTwice(button(page, 'p'))
  await expect(board).toHaveAttribute('aria-label', 'jump')
  await expect(button(page, 'p')).toBeDisabled()
  await expect(page.locator('.tile[data-hinted]')).toHaveText('ing')
  await expect.poll(async () => (await voice.spoken()).slice(-4)).toEqual(["Two letters after the short vowel, so don't double.", 'Listen.', '/j-u-m-p-i-ng/', 'jumping'])
  expect(await chainMisses(page)).toBe(1)
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make clapping.')
})

test('both moves can be dragged, and a tile let go too soon goes back', async ({ page }) => {
  const voice = await openTwoMoves(page)
  const board = page.locator('[data-two-moves]')
  const drag = async (letters: string, whole: boolean) => {
    const [tile, onto] = [(await button(page, letters).boundingBox())!, (await board.boundingBox())!]
    const [x, y] = [tile.x + tile.width / 2, tile.y + tile.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(whole ? onto.x + onto.width / 2 : x + 12, whole ? onto.y + onto.height / 2 : y + 12, { steps: 5 })
    await page.mouse.up()
  }
  await drag('p', false)
  await expect(board).toHaveAttribute('aria-label', 'hop')
  await drag('p', true)
  await expect(board).toHaveAttribute('aria-label', 'hopp')
  await drag('ing', true)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make jumping.')
  expect(await chainMisses(page)).toBe(0)
})

test('the lesson makes hopping in two moves, and says what to do first to a child who starts with the ending', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/dbl')
  const lit = page.locator('.tile[data-hinted]')
  await expect(lit).toHaveText('p')
  await arrived(page)
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, double the last letter.')
  await lit.click()
  await expect(lit).toHaveText('ing')
  // Asked again now, it no longer asks for the p.
  await button(page, 'Hear it again').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make hopping.')
  await lit.click()
  await expect.poll(voice.spoken).toContain('sit')
  // Only the first seven, because the next line may come at any moment.
  expect((await voice.spoken()).slice(0, 7)).toEqual([
    'hop', 'Double the p, then add i, n, g.', 'First, double the last letter.', 'Make hopping.', 'hopping', expect.stringMatching(/^One short vowel/), 'sit',
  ])
})

const dropE = JSON.parse(readFileSync('content/patterns/drop_e.json', 'utf8')) as { twoMoves: { words: object } }
const [HELP, SMILE, SLEEP] = ['helping', 'smiling', 'sleeping'].map((word) => Object.keys(dropE.twoMoves.words).indexOf(word)) as [number, number, number]
/** *Hope*, *help*, *smile* and *sleep*, whose e has to come off or has to stay. */
async function openTakingE(page: Page) {
  const voice = await giveVoice(page)
  await openAfter(page, 'drop_e', 1, undefined, [0, HELP, SMILE, SLEEP])
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make hoping.')
  await arrived(page)
  return voice
}
const lookAt = async (page: Page, name: string) => {
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${test.info().project.name}-e-${name}.png` })
}

test('a child takes the e off, and then puts the ending on', async ({ page }) => {
  const voice = await openTakingE(page)
  const board = page.locator('[data-two-moves]')
  // Nothing tells which letter comes off, or that one does.
  await expect(board.getByRole('button')).toHaveText(['h', 'o', 'p', 'e'])
  await expect(page.locator('.tile[data-hinted], [data-next]')).toHaveCount(0)
  await lookAt(page, 'hope')
  await tapTwice(board.getByRole('button', { name: 'e', exact: true }))
  await expect(board).toHaveAttribute('aria-label', 'hop')
  await expect(page.locator('[data-off]')).toHaveText('e')
  // Put away: beside *ing* and *ed* it must not look like one more tile to use.
  expect(await page.locator('[data-off]').evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none')
  await expect(page.locator('.tile[data-wrong], .tile[data-bounced], .tile[data-hinted]')).toHaveCount(0)
  await lookAt(page, 'hop')
  await button(page, 'ing').click()
  await expect.poll(voice.spoken).toContain('Yes! hoping.')
  // *Help* looks just the same: every letter is loose, its e too.
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make helping.')
  await expect(board.getByRole('button')).toHaveText(['h', 'e', 'l', 'p'])
  await expect(page.locator('.tile[data-hinted], [data-next]')).toHaveCount(0)
  expect(await chainMisses(page, 'drop_e')).toBe(0)
  // The voice never says what stands between the moves.
  expect((await voice.spoken()).join(' ')).not.toMatch(/\bhop\b/)
})

test('an ending or another letter tried before the e is off goes back, and the voice says what to do first', async ({ page }) => {
  const voice = await openTakingE(page)
  const board = page.locator('[data-two-moves]')
  await tapTwice(button(page, 'ing'))
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, take the magic e away.')
  await expect(board).toHaveAttribute('aria-label', 'hope')
  await expect(page.locator('.tile[data-hinted]')).toHaveText('e')
  await board.getByRole('button', { name: 'p', exact: true }).click()
  await expect(board.getByRole('button', { name: 'p', exact: true })).toBeDisabled()
  await expect(board).toHaveAttribute('aria-label', 'hope')
  await lookAt(page, 'missed')
  await expect.poll(async () => (await voice.spoken()).filter((said) => said === 'First, take the magic e away.').length).toBeGreaterThan(1)
  await board.getByRole('button', { name: 'e', exact: true }).click()
  await expect(page.locator('.tile[data-hinted]')).toHaveCount(0)
  await button(page, 'ed').click()
  await expect(board).toHaveAttribute('aria-label', 'hop')
  await expect(page.locator('.tile[data-hinted]')).toHaveText('ing')
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make helping.')
  expect(await chainMisses(page, 'drop_e')).toBe(1)
})

test('the e of help stays, with the reason, and the ending goes on as it is', async ({ page }) => {
  const voice = await openTakingE(page)
  const board = page.locator('[data-two-moves]')
  await board.getByRole('button', { name: 'e', exact: true }).click()
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make helping.')
  await arrived(page)
  await tapTwice(board.getByRole('button', { name: 'e', exact: true }))
  await expect(board).toHaveAttribute('aria-label', 'help')
  await expect(board.getByRole('button', { name: 'e', exact: true })).toBeDisabled()
  await expect(page.locator('[data-off]')).toHaveText('')
  await expect(page.locator('.tile[data-hinted]')).toHaveText('ing')
  await expect.poll(async () => (await voice.spoken()).slice(-4)).toEqual(['There is no magic e at the end, so nothing goes away.', 'Listen.', '/h-e-l-p-i-ng/', 'helping'])
  await lookAt(page, 'help-missed')
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make smiling.')
  expect(await chainMisses(page, 'drop_e')).toBe(1)
})

test('the e can be dragged off and the ending dragged on, and an ending waits over its own place', async ({ page }) => {
  const voice = await openTakingE(page)
  const board = page.locator('[data-two-moves]')
  const middle = async (what: Locator) => {
    const { x, y, width, height } = (await what.boundingBox())!
    return { x: x + width / 2, y: y + height / 2 }
  }
  const drag = async (what: Locator, to: { x: number; y: number }) => {
    const from = await middle(what)
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to.x, to.y, { steps: 5 })
    await page.mouse.up()
  }
  const e = board.getByRole('button', { name: 'e', exact: true })
  // Let go over its own place, it is still there, and nothing was missed.
  const home = await middle(e)
  await drag(e, { x: home.x + 10, y: home.y + 6 })
  await expect(board).toHaveAttribute('aria-label', 'hope')
  await drag(e, await middle(page.locator('[data-off]')))
  await expect(board).toHaveAttribute('aria-label', 'hop')
  await voice.holdOn('/line/make-helping.')
  await drag(button(page, 'ing'), await middle(board.locator('.slot')))
  await expect(board).toHaveAttribute('aria-label', 'help')
  await arrived(page)
  // The voice is still asking. The empty prints behind the letters are not a place for an ending.
  const slot = board.locator('.slot:not(.print)')
  await drag(button(page, 'ing'), await middle(board))
  await expect(button(page, 'ing')).toHaveAttribute('data-waiting')
  const [rests, space] = [await middle(button(page, 'ing')), await middle(slot)]
  expect(Math.hypot(rests.x - space.x, rests.y - space.y)).toBeLessThan(2)
  expect(await chainMisses(page, 'drop_e')).toBe(0)
})

test('the e taken off and the ending put on while the voice is still asking both count, in that order', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holding: true }))
  await openAfter(page, 'drop_e', 1, undefined, [0, HELP, SMILE, SLEEP])
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make hoping.')
  await arrived(page)
  const board = page.locator('[data-two-moves]')
  const e = board.getByRole('button', { name: 'e', exact: true })
  for (const [what, to] of [[e, page.locator('[data-off]')], [button(page, 'ing'), board.locator('.slot:not(.print)')]] as const) {
    const [from, onto] = [(await what.boundingBox())!, (await to.boundingBox())!]
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(onto.x + onto.width / 2, onto.y + onto.height / 2, { steps: 5 })
    await page.mouse.up()
    await expect(what).toHaveAttribute('data-waiting')
  }
  await expect(e).toHaveAttribute('data-waiting')
  await lookAt(page, 'both-wait')
  await voice.hold(false)
  await expect.poll(voice.spoken).toContain('Yes! hoping.')
  expect(await chainMisses(page, 'drop_e')).toBe(0)
  expect(await voice.spoken()).not.toContain('First, take the magic e away.')
})

test('the lesson takes the e off ride, and shows a word where nothing goes away', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/drop_e')
  const lit = page.locator('.tile[data-hinted]')
  await expect(lit).toHaveText('e')
  await expect(page.locator('[data-off]')).toHaveAttribute('data-next')
  await arrived(page)
  await lookAt(page, 'lesson')
  await button(page, 'ing').click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, take the magic e away.')
  await lit.click()
  await expect(lit).toHaveText('ing')
  await lookAt(page, 'lesson-second')
  await lit.click()
  await expect.poll(voice.spoken).toContain('smile')
  expect((await voice.spoken()).slice(0, 6)).toEqual([
    'ride', 'Take the magic e away, then add i, n, g.', 'First, take the magic e away.', 'riding', expect.stringMatching(/^A word with magic e drops/), 'smile',
  ])
  await expect(lit).toHaveText('e')
  await lit.click()
  await lit.click()
  await expect.poll(voice.spoken).toContain('There is no magic e at the end, so nothing goes away. Just add i, n, g.')
})

test('a word that loses its e, and what is under it, fit the screen in both moves', async ({ page }) => {
  const voice = await giveVoice(page)
  await openAfter(page, 'drop_e', 1, undefined, [SMILE, SLEEP, 0, HELP])
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make smiling.')
  await arrived(page)
  const board = page.locator('[data-two-moves]')
  for (const shows of ['smile', 'smil']) {
    await expect(board).toHaveAttribute('aria-label', shows)
    for (const size of SMALL_SCREENS) {
      await page.setViewportSize(size)
      for (const part of await page.locator('[data-two-moves], [data-two-moves] > *, [data-off], .tile:not([data-gone])').all()) {
        const box = (await part.boundingBox())!
        expect(box.x, `${shows} at ${size.width}`).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width, `${shows} at ${size.width}`).toBeLessThanOrEqual(size.width)
        expect(Math.floor(box.y + box.height), `${shows} at ${size.width} by ${size.height}`).toBeLessThanOrEqual(size.height)
      }
      await lookAt(page, `${shows}-${size.width}`)
    }
    if (shows === 'smile') await board.getByRole('button', { name: 'e', exact: true }).click()
  }
})

/** Opens a lesson at these words made in two moves. */
async function openAtWords(page: Page, id: string, words: readonly string[]) {
  const { twoMoves } = JSON.parse(readFileSync(`content/patterns/${id}.json`, 'utf8')) as { twoMoves: { words: object } }
  const places = words.map((word) => Object.keys(twoMoves.words).indexOf(word))
  expect(places, 'a word is no longer in the lesson').not.toContain(-1)
  const voice = await giveVoice(page)
  await openAfter(page, id, 1, undefined, places)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${words[0]}.`)
  await arrived(page)
  return voice
}

test('nothing tells which y turns into i, and a y that stays says why', async ({ page }) => {
  const voice = await openAtWords(page, 'y_to_i', ['toys', 'puppies', 'keys', 'flies'])
  const board = page.locator('[data-two-moves]')
  const tray = page.locator('.tray')
  /** Which places are empty or lit, from the end, and which tiles there are. */
  const shows = async () => ({ slots: await board.locator('.board-letter').evaluateAll((all) => all.map((one) => `${one.classList.contains('slot')} ${one.hasAttribute('data-next')}`).reverse().slice(0, 3)), tiles: (await tray.getByRole('button').allTextContents()).sort() })
  const toy = await shows()
  await lookAt(page, 'toy')
  await tapTwice(tray.getByRole('button', { name: 'i', exact: true }))
  await expect.poll(voice.spoken).toContain('After a, e or o, the y stays the same.')
  await expect(board).toHaveAttribute('aria-label', 'toy')
  // The two endings sound the same, so the voice says why it is the other.
  await tray.getByRole('button', { name: 'es', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('The y stayed the same, so just add s.')
  await tray.getByRole('button', { name: 's', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make puppies.')
  await arrived(page)
  expect(await shows()).toEqual(toy)
  await lookAt(page, 'puppy')
  // The ending first: the voice says what to do, and the y is lit.
  await tapTwice(tray.getByRole('button', { name: 'es', exact: true }))
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('First, change the y to i.')
  await expect(board.locator('[data-next]')).toHaveText('y')
  await lookAt(page, 'puppy-missed')
  await tray.getByRole('button', { name: 'i', exact: true }).click()
  await expect(board).toHaveAttribute('aria-label', 'puppi')
  await lookAt(page, 'puppi')
  await tray.getByRole('button', { name: 'es', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make keys.')
  expect((await voice.spoken()).join(' ')).not.toMatch(/\bpuppi\b/)
})

for (const [id, word, letter, ending, place] of [['dbl', 'hopping', 'p', 'ing', 3], ['y_to_i', 'puppies', 'i', 'es', 4], ['er_who', 'runner', 'n', 'er', 3], ['ness', 'happiness', 'i', 'ness', 5], ['er_est', 'biggest', 'g', 'est', 3]] as const)
  for (const order of ['first', 'last'] as const)
    test(`the letter that makes ${word} and its ending both count when they are put on while the voice is asking, the letter ${order}`, async ({ page }) => {
      const voice = await giveVoice(page)
      await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holding: true }))
      const words = Object.keys((JSON.parse(readFileSync(`content/patterns/${id}.json`, 'utf8')) as { twoMoves: { words: object } }).twoMoves.words)
      await openAfter(page, id, 1, undefined, [words.indexOf(word), 1, 2, 3])
      await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${word}.`)
      await arrived(page)
      const tray = page.locator('.tray')
      const middle = async (what: Locator) => {
        const box = (await what.boundingBox())!
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
      }
      const put = async (name: string, onto: Locator) => {
        const tile = tray.getByRole('button', { name, exact: true })
        const [from, to] = [await middle(tile), await middle(onto)]
        await page.mouse.move(from.x, from.y)
        await page.mouse.down()
        await page.mouse.move(to.x, to.y, { steps: 5 })
        await page.mouse.up()
        await expect(tile).toHaveAttribute('data-waiting')
      }
      const puts = [() => put(letter, page.locator('[data-two-moves] .board-letter:not(.print)').nth(id === 'er_who' ? 0 : place)), () => put(ending, page.locator('[data-two-moves] .slot:not(.print)'))]
      for (const one of order === 'first' ? puts : puts.reverse()) await one()
      // Both can be seen: the letter first, and the ending after it.
      const where = async (name: string) => (await tray.getByRole('button', { name, exact: true }).boundingBox())!
      await expect.poll(async () => (await where(ending)).x + 1 - (await where(letter)).x - (await where(letter)).width).toBeGreaterThanOrEqual(0)
      expect((await where(letter)).x).toBeGreaterThanOrEqual(0)
      await expect(page.locator('.tile[data-waiting]')).toHaveCount(2)
      await lookAt(page, `both-${id}-${order}`)
      await voice.hold(false)
      await expect.poll(voice.spoken).toContain(`Yes! ${word}.`)
      expect(await chainMisses(page, id)).toBe(0)
    })

test('a letter that is not needed takes the waiting ending back with it, and the voice says why', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holding: true }))
  const words = Object.keys((JSON.parse(readFileSync('content/patterns/dbl.json', 'utf8')) as { twoMoves: { words: object } }).twoMoves.words)
  await openAfter(page, 'dbl', 1, undefined, [words.indexOf('jumping'), 0, 2, 3])
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make jumping.')
  await arrived(page)
  const tile = (name: string) => page.locator('.tray').getByRole('button', { name, exact: true })
  const drag = async (name: string) => {
    const [from, onto] = [(await tile(name).boundingBox())!, (await page.locator('[data-two-moves] .slot').boundingBox())!]
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(onto.x + onto.width / 2, onto.y + onto.height / 2, { steps: 5 })
    await page.mouse.up()
  }
  await drag('p')
  await drag('ing')
  await expect(page.locator('.tile[data-waiting]')).toHaveCount(2)
  await voice.hold(false)
  const why = "Two letters after the short vowel, so don't double."
  await expect.poll(voice.spoken).toContain(why)
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'jump')
  // Switched off, it takes no finger that drags it either.
  await expect(tile('p')).toBeDisabled()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('jumping')
  await drag('p')
  await page.waitForTimeout(200)
  expect((await voice.spoken()).filter((said) => said === why)).toHaveLength(1)
  await tile('ing').click()
  await expect.poll(voice.spoken).toContain('Yes! jumping.')
  expect(await chainMisses(page)).toBe(1)
})

test('only the last of two endings dropped while the voice is talking counts', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holding: true }))
  const words = Object.keys((JSON.parse(readFileSync('content/patterns/dbl.json', 'utf8')) as { twoMoves: { words: object } }).twoMoves.words)
  await openAfter(page, 'dbl', 1, undefined, [words.indexOf('jumping'), 0, 2, 3])
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make jumping.')
  await arrived(page)
  const tile = (name: string) => page.locator('.tray').getByRole('button', { name, exact: true })
  const home = (await tile('ed').boundingBox())!
  for (const name of ['ed', 'ing']) {
    const [from, onto] = [(await tile(name).boundingBox())!, (await page.locator('[data-two-moves] .slot').boundingBox())!]
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(onto.x + onto.width / 2, onto.y + onto.height / 2, { steps: 5 })
    await page.mouse.up()
    await expect(tile(name)).toHaveAttribute('data-waiting')
  }
  await expect(page.locator('.tile[data-waiting]')).toHaveCount(1)
  await expect.poll(async () => Math.round((await tile('ed').boundingBox())!.y - home.y)).toBe(0)
  await voice.hold(false)
  await expect.poll(voice.spoken).toContain('Yes! jumping.')
  expect(await chainMisses(page)).toBe(0)
})

test('where one word doubles and another loses its e, both can be tried on every word', async ({ page }) => {
  const voice = await openAtWords(page, 'er_who', ['runner', 'baker', 'teacher', 'winner'])
  const board = page.locator('[data-two-moves]')
  const tray = page.locator('.tray')
  const said = (line: string) => expect.poll(async () => (await voice.spoken()).at(-1)).toBe(line)
  await expect(board.getByRole('button')).toHaveText(['r', 'u', 'n'])
  await expect(tray.getByRole('button')).toHaveCount(3)
  await lookAt(page, 'run')
  // Taking a letter off is wrong here.
  await board.getByRole('button', { name: 'n', exact: true }).click()
  await said('First, double the last letter.')
  await tapTwice(tray.getByRole('button', { name: 'n', exact: true }))
  await expect(board).toHaveAttribute('aria-label', 'runn')
  await lookAt(page, 'runn')
  await tray.getByRole('button', { name: 'er', exact: true }).click()
  await said('Make baker.')
  await arrived(page)
  await expect(tray.getByRole('button')).toHaveCount(3)
  await lookAt(page, 'bake')
  // And putting one in is wrong here. The e is lit, not the letter that was tried.
  await tray.getByRole('button', { name: 'k', exact: true }).click()
  await said('First, take the magic e away.')
  await expect(page.locator('.tile[data-hinted]')).toHaveText('e')
  await board.getByRole('button', { name: 'e', exact: true }).click()
  await expect(board).toHaveAttribute('aria-label', 'bak')
  await tray.getByRole('button', { name: 'er', exact: true }).click()
  await said('Make teacher.')
  await arrived(page)
  await expect(tray.getByRole('button')).toHaveCount(3)
  await tray.getByRole('button', { name: 'h', exact: true }).click()
  await expect.poll(voice.spoken).toContain('There is no magic e at the end, and nothing to double, so nothing changes.')
  await tray.getByRole('button', { name: 'er', exact: true }).click()
  await said('Make winner.')
  expect(await chainMisses(page, 'er_who')).toBe(3)
})

for (const [id, words, changes] of [['er_who', ['drummer', 'swimmer', 'painter', 'teacher'], 'm'], ['er_who', ['painter', 'drummer', 'swimmer', 'teacher'], ''], ['y_to_i', ['donkeys', 'puppies', 'grayest', 'funnier'], ''], ['y_to_i', ['fluffier', 'donkeys', 'grayest', 'funnier'], 'i'], ['ness', ['brightness', 'sleepiness', 'kindness', 'happiness'], ''], ['ness', ['sleepiness', 'brightness', 'kindness', 'happiness'], 'i'], ['er_est', ['smallest', 'biggest', 'tallest', 'wetter'], ''], ['er_est', ['biggest', 'smallest', 'tallest', 'wetter'], 'g']] as const)
  test(`${words[0]} fits the screen from its first move to its last`, async ({ page }) => {
    const voice = await openAtWords(page, id, words)
    const fits = async (when: string) => {
      for (const size of SMALL_SCREENS) {
        await page.setViewportSize(size)
        for (const part of await page.locator('[data-two-moves], [data-two-moves] > *, [data-off], .tile:not([data-gone])').all()) {
          const box = (await part.boundingBox())!
          expect(box.x, `${when} at ${size.width}`).toBeGreaterThanOrEqual(0)
          expect(box.x + box.width, `${when} at ${size.width}`).toBeLessThanOrEqual(size.width)
          expect(Math.floor(box.y + box.height), `${when} at ${size.width} by ${size.height}`).toBeLessThanOrEqual(size.height)
        }
      }
    }
    await fits('before')
    const tray = page.locator('.tray')
    if (changes) {
      await tray.getByRole('button', { name: changes, exact: true }).click()
      await fits('changed')
    }
    // Held, so that the finished word stays.
    await voice.hold(true)
    await tray.getByRole('button', { name: /(ness|est|er|s)$/.exec(words[0])![0], exact: true }).click()
    await expect(page.locator('[data-two-moves]')).toHaveAttribute('data-made')
    await fits('made')
  })

test('the board and its tiles fit the screen in both moves', async ({ page }) => {
  const voice = await openTwoMoves(page)
  // On to *clapping*, the longest.
  for (const [letter, next] of [['p', 'jumping'], [null, 'clapping']] as const) {
    if (letter) await button(page, letter).click()
    await button(page, 'ing').click()
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${next}.`)
    await arrived(page)
  }
  for (const shows of ['clap', 'clapp']) {
    if (shows === 'clapp') await button(page, 'p').click()
    await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', shows)
    for (const size of SMALL_SCREENS) {
      await page.setViewportSize(size)
      for (const part of await page.locator('[data-two-moves], .tile:not([data-gone])').all()) {
        const box = (await part.boundingBox())!
        expect(box.x, `${shows} at ${size.width}`).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width, `${shows} at ${size.width}`).toBeLessThanOrEqual(size.width)
        expect(Math.floor(box.y + box.height), `${shows} at ${size.width} by ${size.height}`).toBeLessThanOrEqual(size.height)
      }
    }
  }
})
