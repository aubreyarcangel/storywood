import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'

const load = (path: string) => JSON.parse(readFileSync(`content/${path}`, 'utf8'))
const files = (folder: string) => readdirSync(`content/${folder}`).filter((name) => name !== 'lines.json').map((name) => load(`${folder}/${name}`))
const day = '2026-01-01'
const each = (ids: readonly string[], one: (at: number) => unknown) => Object.fromEntries(ids.map((id, at) => [id, one(at)]))

/** A child who has done a little of everything: lessons known, missed and stopped partway, and a story closed in the middle. */
function busyRecord() {
  const patterns = files('patterns') as { id: string; sentences: { id: string }[] }[]
  const stories = files('stories') as { id: string }[]
  const tricky = (load('tricky-words.json').words as { word: string }[]).map(({ word }) => word)
  const kinds = [
    { steps: 3, passedCheck: true, knownOn: day, finishedOn: day, checks: 3, checkedOn: day },
    { steps: 1, passedCheck: true, finishedOn: day, wantsPractice: true, checkedOn: day, misreadings: 1 },
    { steps: 0, metBy: 'starting check', place: { on: day, stepsDone: 2, misses: { pair: 1, chain: 0 } } },
  ]
  const met = { metOn: day, metBy: 'lesson', steps: 0, gapFrom: day, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
  return {
    startingCheckOn: day,
    patterns: each(patterns.map(({ id }) => id), (at) => ({ ...met, ...kinds[at % kinds.length] })),
    sentences: each(patterns.flatMap(({ sentences }) => sentences.map(({ id }) => id)), (at) => ({ lastReadOn: day, ...(at % 2 && { rightOn: day }) })),
    stories: each(stories.map(({ id }) => id).filter((id) => id !== 'the-cake'), () => ({ finishedOn: day, lastReadOn: day })),
    // Left in a story before it was rewritten, and in one that is gone.
    bookmarks: { 'the-cake': { storyId: 'the-cake', shape: 'old', stage: 'reading', page: 2 }, 'a-story-that-is-gone': { page: 1 } },
    trickyWords: each(tricky, () => day),
    trickyWordChecks: each(tricky, (at) => ({ steps: at % 4, gapFrom: day, checkedOn: day, wantsPractice: at % 2 === 0 })),
    checksInARow: { on: day, count: 2 },
    // One is in a lesson, and one has left them all.
    wordsMade: { ship: day, zebra: day },
    pagesWritten: [{ id: 'a-page', who: 'fox', relation: 'in', place: 'tub', on: day }, { id: 'gone', who: 'yak', relation: 'under', place: 'igloo', on: day }],
  }
}

const PLACES = [
  '', 'children', 'grown-ups', 'treehouse', 'starting-check', 'letter-check', 'letter-garden', 'letters/s-t', 'sentences', 'sentences/sh', 'clearing/short-vowels',
  'pattern/short-a', 'pattern/short-vowels', 'pattern/sh', 'pattern/a_e', 'check/short-a', 'check/ck', 'mix', 'words', 'words/sh', 'sheets', 'sheets/sh', 'story/the-cake', 'story/the-note',
  'read-to-me/the-frog-song', 'my-book', 'write', 'page/a-page', 'page-to-print/a-page',
]

async function saveFor(page: Page, record: unknown) {
  await page.addInitScript(
    ([one, on]) => {
      const children = [{ id: 'x', name: 'Ada', addedOn: on, record: one }]
      localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
    },
    [record, day] as const,
  )
}

// In an older game a whole page stopped working, but only for a child who already had progress saved.
test('every screen opens for a child who has done a little of everything', async ({ context, browserName }) => {
  const errors: string[] = []
  const open = async (place: string) => {
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    await giveVoice(page)
    await saveFor(page, busyRecord())
    await page.goto(`/#/${place}`)
    return page
  }
  let page = await open(PLACES[0]!)
  for (const [at, place] of PLACES.entries()) {
    await test.step(place || 'the wood', async () => {
      if (at > 0 && browserName === 'webkit') {
        // By the address alone. Safari's engine on Linux now and then crashes in its network library as a page loads, whatever is on the
        // page, and a load for each screen gave it that many chances. (https://bugs.webkit.org/show_bug.cgi?id=276819 is a crash much like it.)
        // The app hears of the new address before this does, and has drawn its screen when the timer runs.
        await page.evaluate(
          (to) =>
            new Promise((drawn) => {
              addEventListener('hashchange', () => setTimeout(drawn), { once: true })
              location.hash = to
            }),
          `#/${place}`,
        )
      } else if (at > 0) {
        await page.close()
        page = await open(place)
      }
      await expect(page.getByRole('button').first(), place).toBeVisible()
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].name), place).toBe('Ada')
      expect(errors, place).toEqual([])
      expect(await page.evaluate(() => localStorage.getItem('storywood-damaged')), 'the made-up progress can be read').toBeNull()
    })
  }
})
