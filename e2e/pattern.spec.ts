import { expect, test, type Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

/** Answers whatever is on screen, by listening like a child would, until the end. */
async function playToTheEnd(page: Page, spoken: () => Promise<string[]>, look: (name: string) => Promise<void>) {
  const seen = new Set<string>()
  const lookOnce = async (name: string) => {
    if (!seen.has(name)) await look(name)
    seen.add(name)
  }
  let answered = 0
  const nextAsk = async (kind: RegExp) => {
    let word = ''
    await expect
      .poll(async () => {
        const asks = (await spoken()).filter((said) => /^(Tap|Make|Spell) \w+\.$/.test(said))
        const last = asks.length > answered ? asks.at(-1)! : ''
        word = kind.exec(last)?.[1] ?? ''
        if (word) answered = asks.length
        return word
      })
      .not.toBe('')
    return word
  }

  for (let turn = 0; turn < 80; turn++) {
    const screen = page.locator('.question')
    if (await screen.locator('.done').isVisible()) return
    if (await screen.locator('.lesson-words').isVisible()) {
      await lookOnce('lesson')
      const words = screen.locator('.sounded-word')
      for (let i = 0; i < (await words.count()); i++) {
        await words.nth(i).click()
        await expect(screen.locator('[data-tapped]')).toHaveCount(i + 1)
      }
      await button(page, 'Next').click()
    } else if (await screen.locator('.pair').isVisible()) {
      const word = await nextAsk(/^Tap (\w+)\.$/)
      await lookOnce('pair')
      await button(page, word).click()
      await expect.poll(async () => (await spoken()).at(-1)).not.toBe(`Tap ${word}.`)
    } else if (await screen.locator('.read-words').isVisible()) {
      await expect(screen.locator('[data-ready]')).toBeVisible({ timeout: 4000 })
      await lookOnce('read')
      const words = screen.locator('.read-word')
      // A word must first be there to try, and only later be ready to check.
      await screen.locator('.read-words').evaluate((list) => {
        const tried = new Set([list.querySelector('[data-ready]')])
        new MutationObserver(() => {
          const now = list.querySelector('[aria-current]')
          if (now?.hasAttribute('data-ready') && !tried.has(now)) list.setAttribute('data-too-soon', now.textContent!)
          tried.add(now)
        }).observe(list, { attributes: true, subtree: true, attributeFilter: ['aria-current', 'data-ready'] })
      })
      for (let i = 0; i < (await words.count()); i++) {
        await expect(words.nth(i)).toHaveAttribute('data-ready', 'true', { timeout: 4000 })
        await words.nth(i).click()
        await expect(words.nth(i)).toHaveAttribute('data-read', 'true')
      }
      await expect(screen.locator('[data-too-soon]')).toHaveCount(0)
      await button(page, 'Next').click()
    } else if (await screen.locator('.tricky-word').isVisible()) {
      await lookOnce('tricky')
      await button(page, 'Next').click()
    } else if (await screen.locator('.sentence').isVisible()) {
      await button(page, 'I read it').click()
      await expect(button(page, 'Next')).toBeVisible()
      await lookOnce('sentence')
      await button(page, 'Next').click()
    } else if (await screen.locator('.board .slot[data-next]').isVisible()) {
      const word = await nextAsk(/^Spell (\w+)\.$/)
      for (const [i, letter] of [...word].entries()) {
        if (i === 1) await lookOnce('spelling')
        await screen.locator('.tile:not([data-gone])', { hasText: letter }).first().click()
      }
    } else if (await screen.locator('.board').isVisible()) {
      const word = await nextAsk(/^Make (\w+)\.$/)
      await lookOnce('chain')
      const board = screen.locator('.board')
      const [before, after] = await board.evaluate((el) => {
        const letters = [...el.children]
        const slot = letters.findIndex((letter) => letter.classList.contains('slot'))
        const text = (part: Element[]) => part.map((letter) => letter.textContent).join('')
        return [text(letters.slice(0, slot)), text(letters.slice(slot + 1))]
      })
      const letters = word.slice(before!.length, word.length - after!.length)
      await screen.getByRole('button', { name: letters, exact: true }).click()
    }
    await page.waitForTimeout(40)
  }
  throw new Error('The lesson never ended')
}

test('a child plays short a from the lesson to the sentence', async ({ page }, info) => {
  test.setTimeout(90_000)
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/short-a')
  await playToTheEnd(page, voice.spoken, async (name) => {
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(wide, `${name} is wider than the screen`).toBeLessThanOrEqual(0)
    await expectReadable(page, name)
  })
  await expect(page.getByRole('heading', { name: 'You did it!' })).toBeVisible()
  await expectReadable(page)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-end.png` })
  expect(problems).toEqual([])

  // The record remembers: a second sitting no longer teaches the same tricky words.
  await page.reload()
  await expect(page.getByRole('img', { name: '0 of 8 steps done' })).toBeVisible()
})

test('nothing can be answered until the child has heard the question', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: true }))
  await page.goto('/#/pattern/short-a')
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await voice.silence(false)
  for (const word of ['cat', 'map', 'bag']) {
    await button(page, word).click()
    await expect(page.locator('[data-tapped]').filter({ has: button(page, word) })).toBeVisible()
  }
  await voice.silence(true)
  await button(page, 'Next').click()
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  // Forced, because Playwright will not tap a card marked as disabled, and a child will.
  await page.locator('.word-card').first().click({ force: true })
  await expect(page.locator('[data-found], [data-wrong]')).toHaveCount(0)

  await voice.silence(false)
  // It pulses until it is tapped, and Playwright waits for things to hold still.
  await button(page, 'Hear it again').click({ force: true })
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'false')
  // The wrong card, because a right one moves straight on.
  const asked = /^Tap (\w+)\.$/.exec((await voice.spoken()).at(-1)!)![1]!
  await page.locator('.word-card').filter({ hasNotText: new RegExp(`^${asked}$`) }).click()
  await expect(page.locator('[data-wrong]')).toBeVisible()
})

test('a child who stops partway goes on from there the same day', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/#/pattern/short-a')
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

test('a word that does not work with the usual sound is tried with its other one', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => {
    const on = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`
    const ou = {
      metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false,
      readings: [], misreadings: 0, place: { on, stepsDone: 6 },
    }
    const record = { patterns: { ou }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    const children = [{ id: 'x', name: 'Ada', addedOn: on, record }]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  })
  await page.goto('/#/pattern/ou')
  await expect.poll(voice.spoken).toContain('Tap each word to hear it.')
  await button(page, 'snow').click()
  await expect(page.locator('[data-tapped]')).toHaveCount(1)
  expect((await voice.spoken()).slice(-8)).toEqual([
    '/s/', '/n/', '/ow/', 'ow did not make a word. Try its other sound: oh.', '/s/', '/n/', '/oh/', 'snow',
  ])
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${test.info().project.name}-other.png` })
})

test('a wrong tile never lands, and the right one can be dragged', async ({ page }) => {
  await giveVoice(page)
  // Always the first choice, so the same chain and tiles come up.
  await page.addInitScript(() => (Math.random = () => 0.999))
  await page.goto('/#/pattern/short-a')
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
  await page.mouse.move(...(await middle(right)))
  await page.mouse.down()
  await page.mouse.move(...(await middle(board)), { steps: 5 })
  await page.mouse.up()
  await expect(page.getByRole('img', { name: 'hat' })).toBeVisible()
})

/** Opens a pattern at the step where the child reads words, as if they had stopped there earlier today. */
async function openAtReading(page: Page) {
  await page.addInitScript(() => {
    const now = new Date()
    const on = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const pattern = {
      metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false,
      readings: [], misreadings: 0, place: { on, stepsDone: 4 },
    }
    const record = { patterns: { 'u_e': pattern }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    const children = [{ id: 'x', name: 'Ada', addedOn: on, record }]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  })
  await page.goto('/#/pattern/u_e')
}

test('a golden outline goes around a word, and then it can be tapped', async ({ page }) => {
  await giveVoice(page)
  await openAtReading(page)
  const word = page.locator('.read-word').first()
  const outline = word.locator('.read-outline')
  await expect(outline).toBeVisible()
  await expect(page.locator('.read-outline')).toHaveCount(1)
  const left = () => outline.locator('rect').evaluate((rect) => parseFloat(getComputedStyle(rect).strokeDashoffset))
  const early = await left()
  expect(early).toBeGreaterThan(0)

  // Too soon: the letters wobble, nothing is checked, and the outline goes on from where it was.
  await word.click()
  await expect(word.locator('[data-early]')).toBeVisible()
  await expect(word).not.toHaveAttribute('data-read')
  expect(await left()).toBeLessThan(early)

  await expect(word).toHaveAttribute('data-ready', 'true')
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
