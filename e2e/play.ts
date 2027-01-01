import { readFileSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

/** Makes the lesson's words: puts the letters in, and takes them off when asked. */
export async function makeWords(page: Page, look: (name: string) => Promise<void> = async () => {}) {
  const board = page.locator('.board[data-does]')
  await expect(board).toBeVisible()
  while (await board.isVisible()) {
    const tile = page.locator('.question:has([data-does]) .tile[data-hinted]')
    if (await tile.isVisible()) {
      await look((await board.getAttribute('data-does')) === 'take' ? 'taking the letters off' : 'making a word')
      await tile.click({ timeout: 1000 }).catch(() => {})
    }
    await page.waitForTimeout(20)
  }
  await expect(page.locator('.pattern-letters')).toBeVisible()
}

/** Squeezes the lesson's words: takes out the letter that is lit. */
async function squeezeWords(page: Page, look: (name: string) => Promise<void>) {
  while (await page.locator('[data-teaches] .squeezes').isVisible()) {
    const letter = page.locator('.squeezes .tile[data-hinted]')
    if (await letter.isVisible()) {
      await look('squeezing two words')
      await letter.click({ timeout: 1000 }).catch(() => {})
      await look('two words squeezed')
    }
    await page.waitForTimeout(20)
  }
  await expect(page.locator('.pattern-letters')).toBeVisible()
}

const soundAlikes = (JSON.parse(readFileSync('content/patterns/same.json', 'utf8')) as { soundAlikes: { pairs: { word: string; sentence: string }[][] } }).soundAlikes.pairs.flat()

/** Listens for the sentence with a gap that is asked now, and taps the word that is missing from it. */
export async function fillGap(page: Page, spoken: () => Promise<string[]>, look: (name: string) => Promise<void>) {
  const cards = page.locator('.question .word-card')
  await expect(cards.first()).toHaveAttribute('aria-disabled', 'false')
  // Both words are on the cards, and only the sentence tells which one is asked.
  const names = await cards.evaluateAll((all) => all.map((card) => card.getAttribute('aria-label')!))
  const last = (await spoken()).reverse().find((said) => soundAlikes.some(({ word, sentence }) => names.includes(word) && sentence === said))
  const asked = soundAlikes.find(({ sentence }) => sentence === last)!
  await look('a gap')
  const yeses = async () => (await spoken()).filter((said) => said === `Yes! ${asked.word}.`).length
  const before = await yeses()
  await button(page, asked.word).click()
  // The gap fills as the voice says yes, and has then gone or is empty again.
  await expect.poll(yeses).toBe(before + 1)
  await expect(page.locator('.gap[data-filled]')).toHaveCount(0)
}

/** Answers whatever is on screen, by listening like a child would, until the end. */
export async function playToTheEnd(page: Page, spoken: () => Promise<string[]>, look: (name: string) => Promise<void>) {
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
        const asks = (await spoken()).filter((said) => /^(Tap|Make|Spell) [\w']+\.$/.test(said))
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
    if (await screen.locator('.board[data-does]').isVisible()) {
      await makeWords(page, lookOnce)
    } else if (await page.locator('[data-teaches] .squeezes').isVisible()) {
      await squeezeWords(page, lookOnce)
    } else if (await screen.locator('.comes-apart').isVisible()) {
      await expect.poll(async () => (await spoken()).at(-1)).toBe('Tap where it comes apart.')
      const long = (await screen.locator('.comes-apart').getAttribute('aria-label'))!
      const right = screen.locator('.split-place[data-hinted]')
      await lookOnce('a long word')
      // The first word shows where. After that a tap on the wrong place does, once for each place, and *banana* has two.
      // After its last place the word is done, and in a quick test the next question can be up before the test looks again.
      const unfinished = screen.locator(`.comes-apart[aria-label="${long}"]:not([data-made])`)
      const open = unfinished.locator('.board-letter[data-second]')
      while (await unfinished.isVisible()) {
        const opened = await open.count()
        const found = async () => !(await unfinished.isVisible()) || (await open.count()) > opened
        if (!(await right.isVisible())) {
          await screen.locator('.split-place').first().click()
          // That was a right place, by luck, or the right one is lit now.
          if (await found()) continue
          await expect(right).toBeVisible()
          await lookOnce('a long word missed')
        }
        await right.click()
        await expect.poll(found).toBe(true)
      }
      await expect.poll(spoken).toContain(`Yes! ${long}.`)
      await expect(screen.locator('.comes-apart[data-made]')).toHaveCount(0)
    } else if (await screen.locator('.lesson-words').isVisible()) {
      const isBreakers = await screen.locator('.rule-breakers').isVisible()
      await lookOnce(isBreakers ? 'rule breakers' : (await screen.locator('.pattern-letters').isVisible()) ? 'lesson' : 'other sound')
      const words = screen.locator('.sounded-word')
      for (let i = 0; i < (await words.count()); i++) {
        await words.nth(i).click()
        await expect(screen.locator('[data-tapped]')).toHaveCount(i + 1)
      }
      await button(page, 'Next').click()
    } else if (await screen.locator('.sound-alikes').isVisible()) {
      const cards = screen.locator('.word-card')
      for (let i = 0; i < (await cards.count()); i++) {
        await cards.nth(i).click()
        await expect(cards.nth(i)).toHaveAttribute('data-found')
      }
      await lookOnce('two words that sound the same')
      await button(page, 'Next').click()
    } else if (await screen.locator('.with-gap').isVisible()) {
      await fillGap(page, spoken, lookOnce)
    } else if (await screen.locator('.pair').isVisible()) {
      const word = await nextAsk(/^Tap ([\w']+)\.$/)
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
    } else if (await screen.locator('.board:not([data-two-moves]) .slot[data-next]').isVisible()) {
      const word = await nextAsk(/^Spell ([\w']+)\.$/)
      for (const [i, letter] of [...word].entries()) {
        if (i === 1) await lookOnce('spelling')
        await screen.locator('.tile:not([data-gone])', { hasText: letter }).first().click()
      }
    } else if (await screen.locator('.board').isVisible()) {
      const word = await nextAsk(/^Make ([\w']+)\.$/)
      const board = screen.locator('.board')
      const twoMoves = board.and(page.locator('[data-two-moves]'))
      if (await twoMoves.isVisible()) {
        await lookOnce('two moves')
        const from = (await board.getAttribute('aria-label'))!
        // *Hopping* has a letter more than *hop* and its ending. In *puppies* an i takes the place of the y. *Jumping* does not change.
        // *Hoping* has lost the e of *hope*, which comes off the board.
        const stem = from.slice(0, -1)
        // Letters on the board can be loose too, so only the tiles under it.
        const underneath = (letters: string) => screen.locator('.tray').getByRole('button', { name: letters, exact: true })
        const swaps = from.endsWith('y') && word.startsWith(`${stem}i`)
        // *Baker* begins with all of *bake*, but its e is the one of the ending.
        const takes = from.endsWith('e')
        const doubles = word[from.length] === from.at(-1)
        const between = swaps ? `${stem}i` : takes ? stem : doubles ? from + from.at(-1) : from
        if (takes) await board.locator('.tile').last().click()
        else if (between !== from) await underneath(between.at(-1)!).click()
        if (between !== from) {
          await expect(twoMoves).toHaveAttribute('aria-label', between)
          await lookOnce('the second move')
        }
        await underneath(word.slice(between.length)).click()
      } else if (await screen.locator('.squeezes').isVisible()) {
        await lookOnce('two words to squeeze')
        // The letter whose place the little mark takes.
        await board.locator('.tile').nth(word.indexOf("'") - (await board.locator('.board-letter').count())).click()
      } else if (await board.locator('button').first().isVisible()) {
        await lookOnce('taking a letter away')
        const from = (await board.getAttribute('aria-label'))!
        const without = (place: number) => from.slice(0, place) + from.slice(place + 1)
        const place = [...from].findIndex((_, i) => without(i) === word)
        // Where no single letter does it, a whole ending comes off, and it comes last.
        await (place < 0 ? board.locator('button').last() : board.locator('button').nth(place)).click()
      } else {
        await lookOnce('chain')
        const [before, after] = await board.evaluate((el) => {
          const letters = [...el.children]
          const slot = letters.findIndex((letter) => letter.classList.contains('slot'))
          const text = (part: Element[]) => part.map((letter) => letter.textContent).join('')
          return [text(letters.slice(0, slot)), text(letters.slice(slot + 1))]
        })
        const letters = word.slice(before!.length, word.length - after!.length)
        await screen.getByRole('button', { name: letters, exact: true }).click()
      }
      await expect.poll(async () => (await spoken()).at(-1)).not.toBe(`Make ${word}.`)
    }
    await page.waitForTimeout(40)
  }
  throw new Error('The lesson never ended')
}

/** A child who has made every short a word, so none is new and Math.random alone decides which chains a lesson has. */
export async function madeEveryShortA(page: Page) {
  const { chains, spelling, teaching } = JSON.parse(readFileSync('content/patterns/short-a.json', 'utf8')) as {
    chains: { steps: { word: string }[] }[]
    spelling: { word: string }[]
    teaching: { makes: { word: string }[] }
  }
  const words = [...teaching.makes, ...chains.flatMap(({ steps }) => steps), ...spelling].map(({ word }) => [word, '2026-01-01'])
  const record = { patterns: {}, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {}, wordsMade: Object.fromEntries(words) }
  const file = { app: 'storywood', version: 1, current: 'a', children: [{ id: 'a', name: 'Ada', addedOn: '2026-01-01', record }] }
  await page.addInitScript((text) => localStorage.getItem('storywood') ?? localStorage.setItem('storywood', text), JSON.stringify(file))
}

/** Gives the child who is playing every word of three patterns. Among them are the most words and the longest. */
export async function fillWordBook(page: Page) {
  const words = ['short-a', 'short-vowels', 'ing_end'].map((id) => {
    const { chains, spelling } = JSON.parse(readFileSync(`content/patterns/${id}.json`, 'utf8')) as { chains: { steps: { word: string }[] }[]; spelling: { word: string }[] }
    return { id, made: [...chains.flatMap(({ steps }) => steps), ...spelling].map(({ word }) => word) }
  })
  await page.evaluate((all) => {
    const file = JSON.parse(localStorage.getItem('storywood')!)
    const { record } = file.children[0]
    record.wordsMade = Object.fromEntries(all.flatMap(({ made }) => made.map((word) => [word, '2026-01-01'])))
    for (const { id } of all) record.patterns[id] ??= { metOn: '2026-01-01', metBy: 'lesson', steps: 0, gapFrom: '2026-01-01', passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
    localStorage.setItem('storywood', JSON.stringify(file))
  }, words)
  await page.reload()
}
