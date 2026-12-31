import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapEverythingTwice } from './tapTwice'

const LESSONS = readdirSync('content/letters').map((file) => JSON.parse(readFileSync(`content/letters/${file}`, 'utf8')) as { id: string; letters: { letter: string; line: string }[]; read: { word: string }[] })
const WORDS: Record<string, string> = Object.fromEntries(LESSONS.map(({ id, read }) => [id, read[0]?.word ?? '']))

/** Plays the letter lesson that is open by listening, and misses each question first if told to. */
async function playLetters(page: Page, spoken: () => Promise<string[]>, { miss = false, until, look }: { miss?: boolean; until?: string; look?: (name: string) => Promise<void> } = {}) {
  const screen = page.locator('.question')
  const toRead = WORDS[page.url().split('/').at(-1)!]!
  const praised = async () => (await spoken()).filter((said) => said.startsWith('Yes!')).length
  let answered = 0
  for (let turn = 0; turn < 60; turn++) {
    if (await screen.locator('.done').isVisible()) return
    if (until && (await page.locator(until).isVisible())) return
    await arrived(page)
    // It may have come only now, and must not be played past.
    if (until && (await page.locator(until).isVisible())) return
    if (await screen.locator('.big-letter').isVisible()) {
      const seen = (await screen.locator('.letter-card').first().textContent())!
      await expect(button(page, 'Next')).toBeVisible()
      await look?.(`big ${(await screen.locator('.letter-card').allTextContents()).join(' ')}`)
      await button(page, 'Next').click()
      await expect(screen.locator('.big-letter', { hasText: seen })).toHaveCount(0)
    } else if (await screen.locator('.read-words').isVisible()) {
      const words = screen.locator('.read-word')
      for (let n = 0; n < (await words.count()); n++) {
        await expect(words.nth(n)).toHaveAttribute('data-ready')
        await look?.('read alone')
        await words.nth(n).click()
        await expect(words.nth(n)).toHaveAttribute('data-read')
      }
      await button(page, 'Next').click()
      await expect(screen.locator('.read-words')).toHaveCount(0)
    } else if (await screen.locator('.together').isVisible()) {
      await expect(button(page, 'Next')).toBeVisible()
      await look?.('say it together')
      await button(page, 'Next').click()
      await expect(screen.locator('.together')).toHaveCount(0)
    } else if (await screen.locator('.meet-letter').isVisible()) {
      const letter = (await screen.locator('.letter-card').textContent())!
      const inside = await screen.locator('.meet-letter img').evaluate((picture) => {
        const [one, card] = [picture.getBoundingClientRect(), picture.parentElement!.getBoundingClientRect()]
        return one.top >= card.top && one.bottom <= card.bottom && one.left >= card.left && one.right <= card.right
      })
      expect(inside, `the picture of ${letter} hangs out of its card`).toBe(true)
      // Where the ink of the letter is: its box is taller. The tail of a p once ran into the stitches along the edge.
      const [above, below] = await screen.locator('.letter-card').evaluate((card) => {
        const mark = card.appendChild(Object.assign(document.createElement('span'), { style: 'display: inline-block' }))
        const line = mark.getBoundingClientRect().bottom
        mark.remove()
        const pen = document.createElement('canvas').getContext('2d')!
        pen.font = getComputedStyle(card).font
        const ink = pen.measureText(card.textContent!)
        const box = card.getBoundingClientRect()
        return [line - ink.actualBoundingBoxAscent - box.top, box.bottom - line - ink.actualBoundingBoxDescent]
      })
      expect(Math.min(above!, below!), `${letter} touches the edge of its card`).toBeGreaterThan(5)
      await look?.(`meet ${letter}`)
      await button(page, 'Next').click()
      await expect(screen.locator('.letter-card').filter({ hasText: letter }).and(screen.locator('.meet-letter:not(.big-letter) > button'))).toHaveCount(0)
    } else if (await screen.locator('.board').isVisible()) {
      const hinted = screen.locator('.tile[data-hinted]')
      if (await hinted.isVisible()) {
        await look?.('put a letter in')
        await hinted.click()
      }
      await page.waitForTimeout(40)
    } else if (await page.locator('.question.naming').isVisible()) {
      await page.waitForTimeout(20)
    } else {
      // Waits for a question that has not been answered yet, and works out its answer from what was said.
      let right = ''
      const other = page.locator('.question.naming, .question :is(.done, .meet-letter, .board, .together, .read-words)').first()
      await expect
        .poll(async () => {
          // The screen may have changed while the lines above looked at it, so this may be no question at all.
          if (await other.isVisible()) return (right = 'not a question')
          const all = await spoken()
          const asks = all.flatMap((said, i) => {
            const word = /^What sound does (\w+) start with\? Tap the letter\.$/.exec(said)?.[1]
            if (word) return word[0]!
            if (said === 'Read the word. Then tap its picture.') return toRead
            return said === 'Tap the letter that says' && all[i + 1] ? all[i + 1]!.replaceAll('/', '') : []
          })
          right = asks.length > answered ? asks.at(-1)! : ''
          answered = right ? asks.length : answered
          return right
        })
        .not.toBe('')
      if (right === 'not a question') continue
      const cards = screen.locator('.word-card')
      // The sound of c is written as a k.
      if (right === 'k' && (await cards.filter({ hasText: 'k' }).count()) === 0) right = 'c'
      await expect(cards.first()).toHaveAttribute('aria-disabled', 'false')
      const kind = (await screen.locator('.picture-card').count()) > 0 ? 'read' : (await screen.locator('.word-picture').count()) > 0 ? 'first letter' : 'find'
      await look?.(kind)
      if (miss) {
        const wrong = (await cards.evaluateAll((all) => all.map((one) => one.getAttribute('aria-label') ?? one.textContent))).find((one) => one !== right)!
        await button(page, wrong).click()
        await expect(screen.locator('[data-hinted]')).toHaveCount(1)
        await look?.(`${kind} missed`)
      }
      const before = await praised()
      await button(page, right).click()
      await expect.poll(praised).toBeGreaterThan(before)
    }
  }
  throw new Error('The lesson never ended')
}

test('a child plays the lesson on s and t to the end', async ({ page }, info) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, {
    look: async (name) => {
      if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
      const [wide, high] = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])
      expect(wide, `${name} is wider than the screen`).toBeLessThanOrEqual(0)
      expect(high, `${name} has to be scrolled`).toBeLessThanOrEqual(0)
      await expectReadable(page, name)
    },
  })
  await arrived(page)
  await expectReadable(page)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-end.png` })
  expect(problems).toEqual([])
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.letters)
  expect(Object.keys(saved.finished)).toEqual(['s-t'])
  await button(page, 'Play again').click()
  await expect(page.getByRole('img', { name: '0 of 10 steps done' })).toBeVisible()
})

/** Letters that stand out past the sides of their cards. */
function outOfTheirCards(page: Page) {
  return page.locator('.letter-card').evaluateAll((cards) =>
    cards.filter((card) => {
      const text = document.createRange()
      text.selectNodeContents(card.firstChild!)
      const [letter, around] = [text.getBoundingClientRect(), card.getBoundingClientRect()]
      return letter.left < around.left || letter.right > around.right
    }).map((card) => card.textContent),
  )
}

for (const { id, letters } of LESSONS.filter((one) => one.id !== 's-t')) {
  test(`the lesson on ${letters.map(({ letter }) => letter).join(' and ')} fits, and plays to the end`, async ({ page }, info) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    const voice = await giveVoice(page)
    await page.goto(`/#/letters/${id}`)
    await playLetters(page, voice.spoken, {
      look: async (name) => {
        if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${id}-${name}.png` })
        const over = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])
        expect(Math.max(...over), `${name} does not fit`).toBeLessThanOrEqual(0)
        const out = await outOfTheirCards(page)
        // Both are the same size, so their lines of text end together only when the letters stand on one line.
        const feet = await page.locator('.big-letter .letter-card').evaluateAll((cards) =>
          cards.map((card) => {
            const text = document.createRange()
            text.selectNodeContents(card)
            return Math.round(text.getBoundingClientRect().bottom)
          }),
        )
        expect(new Set(feet).size, `${name} do not stand on one line`).toBeLessThanOrEqual(1)
        expect(out, `${name} has a letter that stands out of its card`).toEqual([])
      },
    })
    expect(problems).toEqual([])
    expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('storywood')!).children[0].record.letters.finished))).toEqual([id])
  })
}

test('a letter that is missed is shown, said, and asked once more', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, {
    miss: true,
    look: async (name) => {
      if (process.env.LOOK && name.endsWith('missed')) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
    },
  })
  const said = await voice.spoken()
  expect(said.join(' ')).toContain('That one says /a/ Listen. /m/')
  expect(said).toContain('That one is map. Listen.')
  // Every picture has its name before there is a word to read.
  expect(said.join(' ')).toContain('map mat hat Read the word.')
  // Two, four and five questions, and each twice.
  expect(said.filter((one) => one === 'Tap the letter that says')).toHaveLength(12)
  expect(said.filter((one) => one.startsWith('What sound'))).toHaveLength(10)
  // The word to read is one question by itself, so it would come back right after its answer.
  expect(said.filter((one) => one === 'Read the word. Then tap its picture.')).toHaveLength(1)
})

test('a right first letter says its sound and then the word', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/a-m')
  await playLetters(page, voice.spoken, { until: '.board' })
  expect((await voice.spoken()).join(' ')).toContain('What sound does moon start with? Tap the letter. Yes! /m/ moon')
})

test('the answers are kept, and a lesson asks for two letters from further back', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/letters/p-i')
  await playLetters(page, voice.spoken, { miss: true })
  const said = (await voice.spoken()).join(' ')
  for (const sound of ['a', 'm']) expect(said).toContain(`Tap the letter that says /${sound}/`)
  const { asked, reading } = await page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record.letters)
  expect(Object.keys(asked).sort()).toEqual(['a', 'i', 'm', 'p', 's', 't'])
  expect(asked.p.misses).toBe(1)
  expect(reading.misses).toBe(1)
})

test('a child is asked to say things out loud, and the first lesson has nothing to read alone', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken)
  const said = (await voice.spoken()).join(' ')
  for (const { letter: sound, line } of LESSONS.find(({ id }) => id === 's-t')!.letters) {
    expect(said).toContain(`${line} Your turn! Say /${sound}/`)
    expect(said).toContain(`Here is the small one. Here is the big one. They both say /${sound}/`)
  }
  expect(said).toContain('Say it with me. /s-a-t/ sat /s-a-t/ sat Your turn! Read each word out loud. Then tap it.')
  expect(said).toContain('/a-m/ am /a-t/ at')
  await page.goto('/#/letters/a-m')
  await expect(page.getByRole('img', { name: '0 of 7 steps done' })).toBeVisible()
  await playLetters(page, voice.spoken)
  const next = (await voice.spoken()).join(' ').slice(said.length)
  expect(next).toContain('Say it with me. /a-m/ am /a-m/ am')
  expect(next).not.toContain('Read each word')
})

/**
 * Opens a new letter and asks to hear it again while the outline is going around it, with a voice that does not finish. The page itself taps,
 * because the outline is there for two seconds, and on a busy machine a tap from here can come after that. The voice is held first, because
 * a button that has just appeared takes no taps, and it can still be waiting when the outline comes.
 */
async function askAgainInTheirTurn(page: Page, voice: Awaited<ReturnType<typeof giveVoice>>) {
  await page.goto('/')
  await voice.hold(true)
  await page.goto('/#/letters/a-m')
  await expect(page.locator('.hear-button:not([data-arriving])')).toBeVisible()
  await page.evaluate(async () => {
    const { fakeVoice } = window as unknown as { fakeVoice: { holding: boolean } }
    fakeVoice.holding = false
    while (!document.querySelector('.read-outline')) await new Promise((next) => requestAnimationFrame(next))
    fakeVoice.holding = true
    document.querySelector<HTMLElement>('.hear-button')!.click()
  })
  await expect(page.locator('.read-outline')).toHaveCount(0)
}

test('the child has time to say a new sound before the way on shows', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, { until: '.meet-letter' })
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['Your turn! Say', '/s/'])
  await expect(page.locator('.meet-letter .read-outline')).toBeVisible()
  expect(await button(page, 'Next').count()).toBe(0)
  // Asking again starts the turn over, once the child has heard it all again.
  await askAgainInTheirTurn(page, voice)
  await page.waitForTimeout(2200)
  expect(await button(page, 'Next').count()).toBe(0)
  await voice.hold(false)
  await expect(page.locator('.read-outline')).toBeVisible()
  await expect(button(page, 'Next')).toBeVisible()
  await expect(page.locator('.read-outline')).toHaveCount(0)
})

test('a child who taps the letter while it is said again still gets the way on', async ({ page }) => {
  const voice = await giveVoice(page)
  await askAgainInTheirTurn(page, voice)
  // The tap cuts the voice short, so nothing here is ever heard to its end.
  expect(await button(page, 'Next').count()).toBe(0)
  await page.locator('.letter-card').click()
  await expect(button(page, 'Next')).toBeVisible()
})

test('the voice leaves time to say a word with it', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, { until: '.together' })
  await expect(button(page, 'Next')).toBeVisible()
  const [spoken, at] = [await voice.spoken(), await voice.startedAt()]
  const start = spoken.lastIndexOf('Say it with me.')
  expect(spoken.slice(start)).toEqual(['Say it with me.', '/s-a-t/', 'sat', '/s-a-t/', 'sat'])
  expect(at[start + 1]! - at[start]!, 'before the word').toBeGreaterThan(600)
  expect(at[start + 3]! - at[start + 2]!, 'before it comes again').toBeGreaterThan(1100)
})

test('with no sound a child can still go on from what they say out loud, and it is not skipped once the sound is back', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, { until: '.board' })
  await voice.silence('/line/say-it-with-me')
  await playLetters(page, voice.spoken, { until: '.together' })
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await expect(button(page, 'Next')).toBeVisible()
  await voice.silence(false)
  await button(page, 'Hear it again').click()
  await expect(button(page, 'Next')).toHaveCount(0)
  await expect(page.locator('.hear-button[data-unheard]')).toHaveCount(0)
  await expect(button(page, 'Next')).toBeVisible()
  await arrived(page)
  await voice.silence(true)
  await button(page, 'Next').click()
  await expect(page.locator('.read-words')).toBeVisible()
  await expect(button(page, 'Next')).toBeVisible()
})

for (const [width, height] of [[1080, 810], [390, 844], [375, 553], [844, 390]] as const) {
  test(`every letter stands on the same line, and nothing moves when the way on shows, at ${width} by ${height}`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('phone'), 'The size is set here, so once in each engine is enough')
    await page.setViewportSize({ width, height })
    const voice = await giveVoice(page)
    await page.goto('/#/letters/a-m')
    const feet: number[] = []
    for (const letter of ['a', 'm']) {
      await playLetters(page, voice.spoken, { until: `.meet-letter:not(.big-letter):has(.letter-card:text-is("${letter}"))` })
      await arrived(page)
      const card = page.locator('.meet-letter .letter-card')
      const before = (await card.boundingBox())!
      feet.push(await card.evaluate((one) => {
        // A copy, because React looks after the card itself.
        const copy = one.cloneNode(false) as HTMLElement
        const [text, line] = [document.createElement('span'), document.createElement('span')]
        line.style.display = 'inline-block'
        text.append(one.firstChild!.textContent!, line)
        copy.append(text)
        one.after(copy)
        one.remove()
        const from = copy.getBoundingClientRect().bottom - line.getBoundingClientRect().bottom
        copy.replaceWith(one)
        return from
      }))
      await expect(button(page, 'Next')).toBeVisible()
      expect((await card.boundingBox())!.y).toBeCloseTo(before.y, 0)
    }
    expect(Math.abs(feet[0]! - feet[1]!), `a is ${feet[0]} and m is ${feet[1]} above the bottom of the card`).toBeLessThan(height / 100)
  })
}

test('the gold behind a word said together stays on its card, and goes out when something else is said', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, { until: '.together' })
  await voice.stopAt(5000)
  await expect(page.locator('.together [data-sounding]')).not.toHaveCount(0)
  const card = (await page.locator('.together').boundingBox())!
  for (const lit of await page.locator('.together [data-sounding]').all()) {
    const box = (await lit.boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(card.y)
    expect(box.y + box.height).toBeLessThanOrEqual(card.y + card.height)
  }
  await voice.stopAt(null)
  await playLetters(page, voice.spoken, { until: '.read-words' })
  const word = page.locator('.read-word').first()
  await expect(word).toHaveAttribute('data-ready')
  await voice.stopAt(5000)
  await word.click()
  await expect(page.locator('[data-sounding]')).not.toHaveCount(0)
  await button(page, 'Hear it again').click()
  await expect(page.locator('[data-sounding]')).toHaveCount(0)
})

test('the right letter lights up only when its own sound comes', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await expect(page.locator('.letter-card').first()).toHaveAttribute('aria-disabled', 'false')
  await arrived(page)
  await voice.hold(true)
  await button(page, 'a').click()
  await expect(page.locator('[data-wrong]')).toHaveCount(1)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('That one says')
  await expect(page.locator('[data-hinted]')).toHaveCount(0)
  await voice.hold(false)
  await expect(page.locator('[data-hinted]')).toHaveText('m')
})

test('every picture is named, even if the iPad is locked partway', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => {
    let hidden = false
    Object.defineProperty(document, 'hidden', { get: () => hidden })
    Object.assign(window, { lock: (on: boolean) => { hidden = on; document.dispatchEvent(new Event('visibilitychange')) } })
  })
  const lock = (on: boolean) => page.evaluate((on) => (window as unknown as { lock(on: boolean): void }).lock(on), on)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holdOn: 'mat' }))
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, { until: '.naming' })
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('mat')
  await lock(true)
  await page.waitForTimeout(100)
  await expect(page.locator('.naming')).toBeVisible()
  await voice.holdOn('')
  await lock(false)
  await expect.poll(async () => (await voice.spoken()).join(' ')).toContain('mat mat hat Read the word.')
})

for (const [name, size] of [['a phone on its side', { width: 844, height: 390 }], ['a small phone', { width: 375, height: 553 }]] as const) test(`the lesson fits ${name}`, async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('phone'), 'The size is set here, so once in each engine is enough')
  await page.setViewportSize(size)
  const voice = await giveVoice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken, {
    look: async (name) => {
      if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${size.width}-${name}.png` })
      const high = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      expect(high, `${name} has to be scrolled`).toBeLessThanOrEqual(0)
      expect(await outOfTheirCards(page), name).toEqual([])
    },
  })
  await arrived(page)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${size.width}-end.png` })
  await expect(button(page, 'Play again')).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'the end has to be scrolled').toBeLessThanOrEqual(0)
})

test('a child who taps everything twice gets through the lesson on s and t', async ({ page }) => {
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await page.goto('/#/letters/s-t')
  await playLetters(page, voice.spoken)
  await twice.hitNothingNew()
})

test('the widest letter stays on its card on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 })
  const voice = await giveVoice(page)
  await page.goto('/#/letters/j-w')
  await playLetters(page, voice.spoken, { look: async (name) => expect(await outOfTheirCards(page), name).toEqual([]) })
})

test('no letter can be chosen until the child has heard which one', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: true }))
  await page.goto('/#/letters/s-t')
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await arrived(page)
  await page.locator('.word-card').first().click({ force: true })
  await expect(page.locator('[data-found], [data-wrong]')).toHaveCount(0)
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await voice.silence(false)
  await page.locator('.word-card').first().click({ force: true })
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'false')
  await expect(page.locator('[data-found], [data-wrong]')).toHaveCount(0)
})

for (const { what, line, touch } of [
  { what: 'picture', line: '/line/read-the-word-then-tap-its-picture', touch: 'button.picture-card' },
  { what: 'word to read', line: '/line/your-turn-read-each-word-out-loud', touch: '.read-word' },
]) {
  test(`a tap on a ${what} asks again when the child could not hear what to do`, async ({ page }) => {
    const voice = await giveVoice(page)
    await page.goto('/#/letters/s-t')
    await voice.silence(line)
    const unheard = page.locator(`.question:has(${touch}) .hear-button[data-unheard]`)
    await playLetters(page, voice.spoken, { until: `.question:has(${touch}):has([data-unheard])` })
    await expect(unheard).toBeVisible()
    await arrived(page)
    await voice.silence(false)
    const before = (await voice.spoken()).length
    await page.locator(touch).first().click({ force: true })
    await expect(unheard).toHaveCount(0)
    await expect.poll(async () => (await voice.spoken()).length).toBe(before + 1)
    await expect(page.locator('[data-found], [data-wrong], [data-read]')).toHaveCount(0)
  })
}
