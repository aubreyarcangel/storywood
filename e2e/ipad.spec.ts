import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { partwayThrough, storyFiles, type StoryFile } from './bookmarks'
import { addChild } from './children'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { fillWordBook, makeWords, madeEveryShortA } from './play'
import { expectReadable } from './readable'

/** What Safari leaves for a page on each device, from an iPad mini on its side to the smallest phone. */
const SCREENS = [
  { name: 'iPad mini, on its side', width: 1024, height: 672 },
  { name: 'iPad mini, upright', width: 768, height: 928 },
  { name: 'iPad beside another app', width: 507, height: 672 },
  { name: 'phone', width: 390, height: 664 },
  { name: 'phone, on its side', width: 750, height: 342 },
  { name: 'smallest phone', width: 320, height: 454 },
]

/**
 * What an iPad does to a button that keeps Safari's own look and has a background color: takes away its padding and puts one letter's
 * width on each side. Safari's engine on other machines leaves this out. Only `appearance: none` stops it (WebKit's RenderThemeIOS.mm).
 */
const padLikeAnIPad = (page: Page) =>
  page.evaluate(() => {
    for (const button of document.querySelectorAll('button')) {
      if (getComputedStyle(button).appearance !== 'none') button.style.setProperty('padding', '0 1em', 'important')
    }
  })

/**
 * What would trouble a child on an iPad: anything that sticks out sideways, is covered or cut off so that a finger could never reach it,
 * or is a button whose picture is squeezed small. It pads the page's buttons as an iPad does first.
 */
const layoutProblems = async (page: Page) => {
  await arrived(page)
  await padLikeAnIPad(page)
  return page.evaluate(() => {
    const problems: string[] = []
    if (document.documentElement.scrollWidth > innerWidth) problems.push('the page is wider than the screen')
    const start = scrollY
    for (const el of document.querySelectorAll<HTMLElement>('button:not(:disabled), [role=button], input:not([type=file])')) {
      if (getComputedStyle(el).visibility === 'hidden') continue
      const name = el.getAttribute('aria-label') ?? el.textContent ?? ''
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const box = el.getBoundingClientRect()
      const reached = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
      if (!reached || !(el.contains(reached) || reached.contains(el))) problems.push(`${name} cannot be tapped`)
      // The wood's drawings may lose a leaf at the edge. Their middles are checked above.
      if (!el.matches('.tap') && (box.left < 0 || box.right > innerWidth + 1)) problems.push(`${name} runs off the side`)
      // Words in a line of reading are as big as the text.
      if (!el.matches('.sounded-word') && Math.min(box.width, box.height) < 40) problems.push(`${name} is too small for a finger`)
      if (el.matches('button') && getComputedStyle(el).appearance !== 'none') problems.push(`${name} keeps Safari's own button look`)
      const picture = el.querySelector('img')?.getBoundingClientRect()
      if (picture && picture.width < box.width / 2) problems.push(`${name} has a picture too small to see`)
    }
    for (const word of document.querySelectorAll('.word-page .sounded-word')) {
      if (word.getBoundingClientRect().width > word.closest('li')!.getBoundingClientRect().width) problems.push(`${word.textContent} runs into the next word`)
    }
    scrollTo(0, start)
    return problems
  })
}

const PLACES = [
  '#/', '#/children', '#/grown-ups', '#/starting-check', '#/letter-check', '#/letters/d-u', '#/clearing/short-vowels', '#/clearing/gliding-vowels', '#/clearing/two-letters-one-sound', '#/clearing/magic-e',
  '#/clearing/long-vowels', '#/clearing/word-endings', '#/clearing/word-parts',
  '#/pattern/short-a', '#/pattern/a_e', '#/pattern/ing_end', '#/sentences/short-a', '#/treehouse', '#/story/the-cake', '#/story/the-loud-cave',
  '#/story/the-last-bed-on-the-train', '#/story/the-last-bed-on-the-train-2',
]

for (const { name, ...size } of SCREENS) {
  test(`everything can be reached on: ${name}`, async ({ page }, info) => {
    test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
    await giveVoice(page)
    await page.setViewportSize(size)
    await addChild(page, 'Ada')
    const look = async (place: string) => {
      if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name} ${size.width} ${place.replace(/\W+/g, '-')}.png` })
      expect.soft(await layoutProblems(page), place).toEqual([])
      await expectReadable(page, place)
    }
    for (const place of PLACES) {
      await page.goto(`/${place}`)
      await page.waitForTimeout(700)
      await look(place)
    }
    await page.goto('/#/story/the-cake')
    await page.getByRole('button', { name: 'Read by myself' }).click()
    for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Next', exact: true }).click()
    await look('a page of a story')
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next', exact: true }).click()
    await page.getByRole('button', { name: 'I read it!' }).click()
    await page.getByRole('button', { name: 'hen', exact: true }).click()
    await look('a story question')
    await page.getByRole('button', { name: 'Look back' }).click()
    await look('looking back')
    // Two of this sentence's tricky words were taught by the story.
    await page.goto('/#/sentences/short-a')
    const silly = page.getByRole('button', { name: 'Make a silly sentence' })
    const next = page.getByRole('button', { name: 'Next' })
    await expect(async () => {
      if (await next.isVisible()) await next.click()
      expect(await silly.isVisible()).toBe(true)
    }).toPass({ intervals: [50] })
    await silly.click()
    await page.waitForTimeout(600)
    await look('a silly sentence')
    await page.getByRole('button', { name: 'Back to reading' }).click()
    await page.getByRole('button', { name: 'I read it!' }).click()
    await page.waitForTimeout(600)
    await look('choosing a picture')
    // The longest letters that a child drags in a lesson, first beside the board and then on it.
    await page.goto('/#/pattern/ing_end')
    await makeWords(page, (name) => look(`${name}: jumping`))
    await fillWordBook(page)
    for (const place of ['#/words', '#/words/short-vowels', '#/words/ing_end', '#/treehouse']) {
      await page.goto(`/${place}`)
      await page.waitForTimeout(400)
      await look(`${place}, with words`)
    }
  })
}

test('the way to the next page is in sight on an iPad, under the longest page of every story', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own size, so once in each engine is enough')
  await giveVoice(page)
  await page.setViewportSize(SCREENS[0]!)
  const longest = ({ pages }: StoryFile) => pages.reduce((best, { text }, i) => (text.length > pages[best]!.text.length ? i : best), 0)
  await partwayThrough(page, storyFiles, (story) => ({ stage: 'pictures', page: longest(story) }))
  for (const { id } of storyFiles) {
    await page.goto(`/?${id}#/story/${id}`)
    await expect(page.locator('.shows-pictures')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const end = await page.getByRole('button', { name: 'Next', exact: true }).evaluate((next) => next.getBoundingClientRect().bottom + scrollY)
    expect.soft(end, id).toBeLessThanOrEqual(SCREENS[0]!.height)
  }
})

test('every lesson name fits its sign, and the longest fits the lesson', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  await giveVoice(page)
  await addChild(page, 'Ada')
  const clearings = new Set(readdirSync('content/patterns').map((file) => (JSON.parse(readFileSync(`content/patterns/${file}`, 'utf8')) as { clearing: string }).clearing))
  for (const { name, width, height } of SCREENS) {
    await page.setViewportSize({ width, height })
    for (const clearing of clearings) {
      await page.goto(`/#/clearing/${clearing}`)
      await expect(page.locator('.tile-label').first()).toBeVisible()
      const problems = () => page.evaluate(() => {
        const signs = [...document.querySelectorAll('.tile-label')].map((label) => ({
          name: label.textContent!,
          // A long name has two lines on one sign.
          on: label.parentElement!.parentElement!,
          words: label.getBoundingClientRect(),
          picture: label.parentElement!.querySelector('image')?.getBoundingClientRect(),
          sign: label.parentElement!.parentElement!.querySelector(':scope > .ring:has(+ g > .tile-label)')!.getBoundingClientRect(),
        }))
        return signs.flatMap(({ name, on, words, picture, sign }, i) => [
          ...(sign.left < 0 || sign.right > innerWidth ? [`${name} runs off the screen`] : []),
          ...(words.left < sign.left || words.right > sign.right ? [`${name} runs off its sign`] : []),
          ...(picture && (picture.left < sign.left || picture.right > words.left) ? [`${name} touches its picture`] : []),
          ...signs.slice(i + 1).filter((other) => other.on !== on && sign.left < other.sign.right && other.sign.left < sign.right && sign.top < other.sign.bottom && other.sign.top < sign.bottom).map((other) => `${name} touches ${other.name}`),
        ])
      })
      // The wood is drawn again after the screen changes size.
      await expect.poll(problems, { message: `${clearing} on: ${name}` }).toEqual([])
    }
  }
  await page.goto('/#/pattern/old')
  await makeWords(page)
  for (const { name, width, height } of SCREENS) {
    await page.setViewportSize({ width, height })
    const fits = await page.locator('.pattern-letters').evaluate((letters) => {
      const box = letters.getBoundingClientRect()
      const words = document.createRange()
      words.selectNodeContents(letters)
      const lines = [...words.getClientRects()]
      return box.left >= 0 && box.right <= innerWidth && lines.length === 1 && lines[0]!.left >= box.left && lines[0]!.right <= box.right
    })
    expect(fits, name).toBe(true)
  }
})

test('every word to tell apart by ear fits its card', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  await firstQuestion(page, await giveVoice(page))
  await expect(page.locator('.question .word-card')).toHaveCount(2)
  const pairs = readdirSync('content/patterns').flatMap((file) => (JSON.parse(readFileSync(`content/patterns/${file}`, 'utf8')) as { pairs?: { word: string; other: string }[] }).pairs ?? [])
  // The longest comes last, to be looked at.
  pairs.sort((a, b) => Math.max(a.word.length, a.other.length) - Math.max(b.word.length, b.other.length))
  expect(pairs.some(({ word, other }) => `${word} ${other}`.includes('underground'))).toBe(true)
  for (const { name, width, height } of [...SCREENS, { name: 'iPad, on its side', width: 1080, height: 810 }, { name: 'iPad, upright', width: 810, height: 1080 }]) {
    await page.setViewportSize({ width, height })
    const problems = await page.evaluate((pairs) => {
      const words = [...document.querySelectorAll('.question .word-card .letters')]
      const letter = words[0]!.firstElementChild!
      return pairs.flatMap(({ word, other }) => {
        ;[word, other].forEach((text, i) => words[i]!.replaceChildren(...[...text].map((one) => Object.assign(letter.cloneNode() as HTMLElement, { textContent: one }))))
        const question = document.querySelector('.question')!
        return [
          ...words.flatMap((on) => {
            const card = on.closest('.word-card')!.getBoundingClientRect()
            const [first, last] = [on.firstElementChild!.getBoundingClientRect(), on.lastElementChild!.getBoundingClientRect()]
            return first.left < card.left + 4 || last.right > card.right - 4 ? [`${on.textContent} runs out of its card`] : []
          }),
          ...(question.scrollHeight > question.clientHeight + 1 || document.documentElement.scrollHeight > innerHeight + 1 ? [`${word} and ${other} run off the screen`] : []),
        ]
      })
    }, pairs)
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name} ${width} long words.png` })
    expect.soft(problems, name).toEqual([])
  }
})

test('turning the iPad keeps the child where they are', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/#/pattern/short-a')
  await makeWords(page)
  await page.getByRole('button', { name: 'cat', exact: true }).click()
  await expect(page.locator('[data-tapped]')).toHaveCount(1)
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: height, height: width })
  await expect(page.locator('[data-tapped]')).toHaveCount(1)
  expect(await layoutProblems(page)).toEqual([])
  await addChild(page, 'Ada')
  await page.setViewportSize({ width, height })
  await expect.poll(() => layoutProblems(page)).toEqual([])
})

const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { value, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)

test('a question cut off by locking the iPad is asked again when the child comes back', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/short-a')
  await makeWords(page)
  for (const word of ['cat', 'map', 'bag']) {
    await page.getByRole('button', { name: word, exact: true }).click()
    await expect(page.locator('[data-tapped]').filter({ has: page.getByRole('button', { name: word, exact: true }) })).toBeVisible()
  }
  await setHidden(page, true)
  const before = (await voice.spoken()).length
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'true')
  expect(await voice.spoken()).toHaveLength(before)
  await setHidden(page, false)
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'false')
  expect((await voice.spoken()).at(-1)).toMatch(/^Tap \w+\.$/)
})

/** Goes past the lesson to the first question, "Tap" and a word, and waits until it has been asked. */
async function firstQuestion(page: Page, voice: { spoken: () => Promise<string[]> }): Promise<string> {
  await page.goto('/#/pattern/short-a')
  await makeWords(page)
  for (const word of ['cat', 'map', 'bag']) {
    await page.getByRole('button', { name: word, exact: true }).click()
    await expect(page.locator('[data-tapped]').filter({ has: page.getByRole('button', { name: word, exact: true }) })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.locator('.word-card').first()).toHaveAttribute('aria-disabled', 'false')
  return (await voice.spoken()).at(-1)!
}

test('a letter not yet dragged is asked for again after the iPad was locked', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/short-a')
  await expect(page.locator('.tile[data-hinted]')).toBeVisible()
  const before = (await voice.spoken()).length
  await setHidden(page, true)
  await setHidden(page, false)
  await expect.poll(async () => (await voice.spoken()).slice(before)).toEqual(['Make cat.', 'Drag the a into the gap.'])
})

test('a question heard to the end is asked again after the iPad was locked', async ({ page }) => {
  const voice = await giveVoice(page)
  const question = await firstQuestion(page, voice)
  const before = (await voice.spoken()).length
  await setHidden(page, true)
  await setHidden(page, false)
  await expect.poll(async () => (await voice.spoken()).slice(before)).toEqual([question])
})

test('it is asked again when the iPad fell asleep without a word', async ({ page }) => {
  await page.clock.install()
  const voice = await giveVoice(page)
  const question = await firstQuestion(page, voice)
  const before = (await voice.spoken()).length
  await page.clock.fastForward(60_000)
  await expect.poll(async () => (await voice.spoken()).slice(before)).toEqual([question])
})

test('with no sound on coming back, the first tap asks again and answers nothing', async ({ page }) => {
  const voice = await giveVoice(page)
  const question = await firstQuestion(page, voice)
  const before = (await voice.spoken()).length
  await setHidden(page, true)
  await voice.silence(true)
  await setHidden(page, false)
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await voice.silence(false)
  const right = page.getByRole('button', { name: question.replace(/^Tap |\.$/g, ''), exact: true })
  await right.click()
  await expect.poll(async () => (await voice.spoken()).slice(before)).toEqual([question])
  await expect(page.locator('.word-card[data-found]')).toHaveCount(0)
  await right.click()
  await expect.poll(async () => (await voice.spoken())[before + 1]).toMatch(/^Yes/)
})

test('while the iPad holds the sound back, a quick tap or a drag asks again and answers nothing', async ({ page }) => {
  const voice = await giveVoice(page)
  const question = await firstQuestion(page, voice)
  const right = page.getByRole('button', { name: question.replace(/^Tap |\.$/g, ''), exact: true })
  const box = (await right.boundingBox())!
  const drag = async () => {
    await page.mouse.move(box.x + 30, box.y + 30)
    await page.mouse.down()
    await page.mouse.move(box.x + 80, box.y + 60, { steps: 3 })
    await page.mouse.up()
  }
  for (const touch of [() => right.click(), drag]) {
    await setHidden(page, true)
    await voice.hang(true)
    await setHidden(page, false)
    const before = (await voice.spoken()).length
    await voice.hang(false)
    await touch()
    await expect.poll(async () => (await voice.spoken()).slice(before)).toEqual([question])
    expect(await voice.spoken()).not.toContainEqual(expect.stringMatching(/^Yes/))
  }
  await right.click()
  await expect.poll(voice.spoken).toContainEqual(expect.stringMatching(/^Yes/))
})

test('after coming back in silence, a letter tile can be dragged again after one try', async ({ page }) => {
  const voice = await giveVoice(page)
  await madeEveryShortA(page)
  await page.addInitScript(() => (Math.random = () => 0.999))
  await firstQuestion(page, voice)
  while (!(await page.locator('.tile').first().isVisible())) {
    await page.locator('.word-card[aria-disabled=false]:not([data-wrong])').first().click({ timeout: 500 }).catch(() => {})
  }
  const tile = page.getByRole('button', { name: 'h', exact: true })
  const middle = async (what: typeof tile) => {
    const box = (await what.boundingBox())!
    return [box.x + box.width / 2, box.y + box.height / 2] as const
  }
  const dragToBoard = async () => {
    await page.mouse.move(...(await middle(tile)))
    await page.mouse.down()
    await page.mouse.move(...(await middle(page.locator('.board'))), { steps: 5 })
    await page.mouse.up()
  }
  await expect.poll(async () => (await voice.spoken()).at(-1)).toMatch(/hat/)
  await arrived(page)
  await setHidden(page, true)
  await voice.hang(true)
  await setHidden(page, false)
  await dragToBoard()
  await expect(page.getByRole('img', { name: 'hat' })).toHaveCount(0)
  await voice.hang(false)
  await dragToBoard()
  await expect(page.getByRole('img', { name: 'hat' })).toBeVisible()
})

test('a story question is asked again too', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/story/the-cake')
  await page.getByRole('button', { name: 'Read by myself' }).click()
  const finished = page.getByRole('button', { name: 'I read it!' })
  while (!(await finished.isVisible())) await page.getByRole('button', { name: 'Next', exact: true }).click()
  await setHidden(page, true)
  await finished.click()
  const question = (await page.locator('.story-ask h1').textContent())!
  expect(await voice.spoken()).not.toContain(question)
  await setHidden(page, false)
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(question)

  // Answered while it is being asked again, it is not asked once more, and Next works at once.
  await setHidden(page, true)
  await setHidden(page, false)
  await expect.poll(async () => (await voice.spoken()).filter((said) => said === question)).toHaveLength(2)
  await page.getByRole('button', { name: 'pig', exact: true }).click()
  await voice.hang(true)
  await setHidden(page, true)
  await setHidden(page, false)
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.locator('.story-ask h1')).not.toHaveText(question)
})

test('a question about a sentence is asked again, and going back to reading is never held up', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/sentences/short-a')
  const readIt = page.getByRole('button', { name: 'I read it!' })
  await expect(async () => {
    if (!(await readIt.isVisible())) await page.getByRole('button', { name: 'Next' }).click({ timeout: 300 })
    expect(await readIt.isVisible()).toBe(true)
  }).toPass({ intervals: [50] })

  await page.getByRole('button', { name: 'Make a silly sentence' }).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toMatch(/^Who/)
  await voice.hang(true)
  await setHidden(page, true)
  await setHidden(page, false)
  await page.getByRole('button', { name: 'Back to reading' }).click()
  await voice.hang(false)

  await readIt.click()
  const asked = async () => (await voice.spoken()).filter((said) => said === 'Which picture is it?').length
  await expect.poll(asked).toBe(1)
  await setHidden(page, true)
  await setHidden(page, false)
  await expect.poll(asked).toBe(2)
})

test('the first tap plays the recorded sounds, one after another', async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit', 'It listens to how Safari plays, with no stand-in for the voice')
  await page.addInitScript(() => {
    const played: string[] = []
    Object.assign(window, { played })
    const play = HTMLMediaElement.prototype.play
    const heard = new WeakSet<HTMLMediaElement>()
    // A recording fetched ahead plays from a copy, whose address does not say which it is.
    const recordings = new Map<unknown, string>()
    const blob = Response.prototype.blob
    Response.prototype.blob = async function () {
      const copy = await blob.call(this)
      recordings.set(copy, this.url)
      return copy
    }
    const { createObjectURL } = URL
    URL.createObjectURL = (copy) => {
      const url = createObjectURL.call(URL, copy)
      recordings.set(url, recordings.get(copy) ?? url)
      return url
    }
    HTMLMediaElement.prototype.play = function () {
      if (!heard.has(this)) this.addEventListener('ended', () => played.push((recordings.get(this.currentSrc) ?? this.currentSrc).replace(/^.*\/voice\/|\..*$/g, '')))
      heard.add(this)
      return play.call(this)
    }
  })
  await page.goto('/#/pattern/short-a')
  await arrived(page)
  // Safari gives no sound before the first tap, so the button to hear it glows.
  await page.getByRole('button', { name: 'Hear it again' }).tap({ force: true })
  await makeWords(page)
  await page.getByRole('button', { name: 'cat', exact: true }).tap()
  await expect.poll(async () => (await page.evaluate(() => (window as unknown as { played: string[] }).played)).slice(-2)).toEqual(['smooth/k-a-t', 'word/cat'])
})

test('it can be added to the home screen as an app of its own', async ({ page, request }) => {
  await page.goto('/')
  const link = (rel: string) => page.locator(`link[rel="${rel}"]`).evaluate((el: HTMLLinkElement) => el.href)
  const manifest = await (await request.get(await link('manifest'))).json()
  expect(manifest).toMatchObject({ name: 'Storywood', display: 'standalone' })
  for (const icon of [await link('apple-touch-icon'), ...manifest.icons.map(({ src }: { src: string }) => new URL(src, page.url()).href)]) {
    expect((await request.get(icon)).headers()['content-type']).toBe('image/png')
  }
})
