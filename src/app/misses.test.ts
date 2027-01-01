import { allReadToMeChecks } from '../content/read-to-me'
import { allChapterBooks, chaptersOf } from '../content/chapter-books'
import { allStories } from '../content/stories'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import type { Answer, PatternId, ReadingRecord, RecordEvent } from '../record'
import { isSpelled, litTile, startSpelling, tryTile } from '../activities/questions/spelling'
import { everyScene, spellingOf } from '../activities/writing/pages'

vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } })
vi.stubGlobal('addEventListener', () => {})
vi.stubGlobal('matchMedia', () => ({ matches: false }))
const { catalog } = await import('./saving')
const { addToRecord, emptyRecord, isPatternHard, letterLessonToRepeat, mixFor, nextInStartingCheck, nextLetterLesson, suggest, trickyWordBack } = await import('../record')
const { nextInLetterCheck } = await import('../activities/letter-check/rules')
const { letterCheckQuestions } = await import('../content/letter-start')
const { wordsAreTooSoon } = await import('../activities/starting-check/tooSoon')

/*
 * A child who misses every question must have the misses kept, and be led to something easier. Pre-K once went live with neither: all 12
 * lessons could be finished that way, and nobody was told. So every folder in src/activities is here, and a new one fails until it is too.
 * It cannot see a new kind of question inside a folder that is here: add that by hand.
 */

const day = (n: number) => `2027-01-${String(n).padStart(2, '0')}`
const play = (record: ReadingRecord, n: number, ...events: RecordEvent[]) => events.reduce((now, event) => addToRecord(now, event, catalog, day(n)), record)
const missed = (count: number): Answer[] => Array<Answer>(count).fill('missed')
const next = (record: ReadingRecord, n: number) => suggest(record, catalog, day(n))
const [first, second, third] = catalog.patterns.map(({ id }) => id) as [PatternId, PatternId, PatternId]
const lesson = (pattern: PatternId): RecordEvent[] => [{ type: 'pattern taught', pattern }, { type: 'pattern finished', pattern }]

/** Every kind of event that carries what a child answered. A new kind does not pass the type check until an activity here sends it. */
type Answered = Extract<RecordEvent, { answer: Answer } | { answers: readonly unknown[] } | { missed?: readonly string[] } | { found: readonly unknown[] } | { type: 'letters found' }>['type']

interface Activity {
  /** What it reports about the answers. */
  sends: readonly Answered[]
  /** What happens instead, where the two things are not both so. */
  instead?: string
  /** Plays it, missing every question, and checks both things. */
  missesEverything(): void
}

const activities = {
  'letter-check': {
    sends: ['letters found'],
    instead: 'has no letter counted as known, so letters start from the first lesson',
    missesEverything() {
      const answers: 'missed'[] = []
      while (nextInLetterCheck(letterCheckQuestions, answers).ask) answers.push('missed')
      expect(answers.length).toBeLessThan(letterCheckQuestions.length)
      expect(nextInLetterCheck(letterCheckQuestions, answers)).toEqual({ found: [], readyForWords: false })
      // Nothing is counted as known, so the very first letter lesson comes next.
      expect(nextLetterLesson(play(emptyRecord(), 1, { type: 'letters found', letters: [] }), catalog.letters!)).toBe(catalog.letters![0])
    },
  },
  letters: {
    sends: ['letter answered', 'letter word answered'],
    missesEverything() {
      const lessons = catalog.letters!
      const record = [0, 1, 2].reduce((now, i) => {
        // Letters of the lesson before are asked for again.
        const asked = lessons.slice(0, i + 1).flatMap(({ letters }) => letters)
        return play(now, i + 1, ...asked.map((letter): RecordEvent => ({ type: 'letter answered', letter, answer: 'missed' })), { type: 'letter word answered', answer: 'missed' }, { type: 'letters finished', lesson: lessons[i]!.id })
      }, emptyRecord())
      expect(record.letters!.asked![lessons[0]!.letters[0]!]!.misses).toBe(3)
      expect(record.letters!.reading!.misses).toBe(3)
      // Back to the first letters, and not on to the fourth lesson.
      expect(letterLessonToRepeat(record, lessons, day(4))).toBe(lessons[0])
    },
  },
  'starting-check': {
    sends: ['starting check found', 'starting check finished'],
    missesEverything() {
      const answers: { pattern: PatternId; answer: Answer }[] = []
      for (let step = nextInStartingCheck(catalog, answers); !step.done; step = nextInStartingCheck(catalog, answers)) answers.push({ pattern: step.ask, answer: 'missed' })
      // A child whose grown-up was not sure goes to letters. For any other it ends soon, and the first lesson comes next.
      expect(wordsAreTooSoon(answers.slice(0, 2))).toBe(true)
      expect(answers.length).toBeLessThanOrEqual(5)
      const { found } = nextInStartingCheck(catalog, answers)
      expect(found).toEqual([])
      expect(next(play(emptyRecord(), 1, { type: 'starting check finished', found }), 1)).toEqual({ activity: 'pattern', pattern: first, why: 'learn' })
    },
  },
  pattern: {
    sends: ['pattern paused'],
    instead: 'has each miss kept, and is asked more in the lesson and checked the next day',
    missesEverything() {
      const misses: RecordEvent = { type: 'pattern paused', pattern: first, stepsDone: 1, misses: { pair: 1, chain: 1 }, missed: ['pair hat', 'chain had'] }
      const record = play(emptyRecord(), 1, { type: 'pattern taught', pattern: first }, misses, { type: 'pattern finished', pattern: first })
      expect(record.patterns[first]!.missedInLesson).toEqual(['pair hat', 'chain had'])
      // The lesson itself asks more after a miss (`stepAfter`). What it leads to is its check, the next day: see `check`.
      expect(next(record, 2)).toEqual({ activity: 'pattern', pattern: first, why: 'check' })
    },
  },
  check: {
    sends: ['check finished'],
    missesEverything() {
      let record = play(emptyRecord(), 1, ...lesson(first))
      for (const n of [2, 3, 4]) {
        record = play(record, n, { type: 'check finished', pattern: first, answers: missed(6) })
        if (n < 4) expect(next(record, n)).toEqual({ activity: 'pattern', pattern: first, why: 'practice' })
        record = play(record, n, ...lesson(first))
      }
      expect(isPatternHard(record.patterns[first]!)).toBe(true)
      expect(next(record, 5)).toEqual({ activity: 'letters', why: 'practice' })
    },
  },
  mix: {
    sends: ['mix finished'],
    missesEverything() {
      let record = play(emptyRecord(), 1, ...[first, second, third].flatMap(lesson))
      for (const n of [8, 16]) {
        const asked = mixFor(record, catalog, day(n))!
        record = play(record, n, { type: 'mix finished', answers: [...asked, ...asked].map((pattern) => ({ pattern, answer: 'missed' })) })
      }
      for (const id of [first, second, third]) expect(record.patterns[id]).toMatchObject({ misreadings: 2, wantsPractice: true })
      expect(next(record, 16)).toEqual({ activity: 'pattern', pattern: first, why: 'practice' })
    },
  },
  sentence: {
    sends: ['sentence answered'],
    missesEverything() {
      const own = catalog.sentences.filter(({ home }) => home === first).slice(0, 2)
      const record = play(emptyRecord(), 1, ...lesson(first), ...own.map(({ id }): RecordEvent => ({ type: 'sentence answered', sentence: id, answer: 'missed', misread: [first] })))
      expect(record.patterns[first]).toMatchObject({ misreadings: 2, wantsPractice: true })
      expect(next(record, 1)).toEqual({ activity: 'pattern', pattern: first, why: 'practice' })
    },
  },
  story: {
    sends: ['story finished'],
    missesEverything() {
      // Every story there is, because the late ones use dozens of patterns and must not bring them all back.
      for (const story of catalog.stories) {
        const before = play(emptyRecord(), 1, ...story.patterns.flatMap(lesson))
        const after = play(before, 2, { type: 'story finished', story: story.id, answers: missed([...allStories, ...allChapterBooks.flatMap(chaptersOf)].find(({ id }) => id === story.id)!.questions.length) })
        const back = story.patterns.filter((id) => after.patterns[id]!.wantsPractice)
        expect(back).toHaveLength(Math.min(2, story.patterns.length))
        // The last ones taught, so that a child who is far along is not sent back to *hat*.
        expect(back).toEqual(catalog.patterns.map(({ id }) => id).filter((id) => story.patterns.includes(id)).slice(-2))
        expect(next(after, 2)).toEqual({ activity: 'pattern', pattern: back[0], why: 'practice' })
      }
    },
  },
  // Shared by the others. The one thing it reports by itself is a tricky word that comes back.
  questions: {
    sends: ['tricky word asked'],
    missesEverything() {
      const record = play(emptyRecord(), 1, { type: 'tricky word taught', word: 'the' })
      expect(trickyWordBack(record, () => true, day(2))).toEqual({ word: 'the', how: 'build' })
      const after = play(record, 2, { type: 'tricky word asked', word: 'the', answer: 'missed' })
      expect(after.trickyWordChecks!.the!.wantsPractice).toBe(true)
      expect(trickyWordBack(after, () => true, day(3))).toEqual({ word: 'the', how: 'practice' })
    },
  },
  // The grown-up marks the hard words, so there is no answer of the child's in it.
  'read-to-me': {
    sends: [],
    instead: 'has two lessons at most brought back, however many words were hard',
    missesEverything() {
      for (const { id, patterns, lessonFor } of allReadToMeChecks) {
        const before = play(emptyRecord(), 1, ...patterns.flatMap(lesson))
        const after = play(before, 2, { type: 'read to me', check: id, heard: 'all', hard: [...lessonFor.keys()], patterns: [...lessonFor.values()] })
        const back = catalog.patterns.filter((one) => after.patterns[one.id]?.wantsPractice).map((one) => one.id)
        expect(back).toHaveLength(2)
        expect(next(after, 2)).toEqual({ activity: 'pattern', pattern: back[0], why: 'practice' })
      }
    },
  },
  // The owner chose that nothing in it is scored. So the help is all in the activity.
  writing: {
    sends: [],
    instead: 'is shown each right letter, and finishes the page with nothing counted against them',
    missesEverything() {
      const { who, relation, place } = everyScene[0]!
      for (const piece of [who, place]) {
        const { word, tiles } = spellingOf(piece)
        let spelling = startSpelling(word.text, tiles)
        const wrong = () => tiles.findIndex((letter, at) => letter !== word.text[spelling.landed.length] && !spelling.landed.includes(at))
        spelling = tryTile(tryTile(spelling, wrong()), wrong())
        while (!isSpelled(spelling)) spelling = tryTile(spelling, litTile(spelling)!)
      }
      const before = play(emptyRecord(), 1, ...lesson(first))
      const { pagesWritten, ...rest } = play(before, 1, { type: 'page written', page: { id: 'one', who: who.id, relation, place: place.id } })
      expect(pagesWritten).toHaveLength(1)
      expect(rest).toEqual(before)
    },
  },
  'word-book': 'asks nothing',
  pieces: 'asks nothing',
} as const satisfies Record<string, Activity | 'asks nothing'>

type Sent = Extract<(typeof activities)[keyof typeof activities], { sends: unknown }>['sends'][number]
/** Fails the type check when some kind of answer is sent by no activity above. */
const everyAnswerIsSent: [Exclude<Answered, Sent>] extends [never] ? true : Exclude<Answered, Sent> = true

const folder = new URL('../activities/', import.meta.url)
const codeOf = (name: string) => readdirSync(new URL(`${name}/`, folder)).filter((file) => /(?<!\.test)\.tsx?$/.test(file))
  .map((file) => readFileSync(new URL(`${name}/${file}`, folder), 'utf8')).join('\n')

describe('a child who misses every question', () => {
  it('is thought of in every activity', () => {
    expect(everyAnswerIsSent).toBe(true)
    const folders = readdirSync(folder, { withFileTypes: true }).filter((one) => one.isDirectory()).map(({ name }) => name)
    expect(Object.keys(activities).sort()).toEqual(folders.sort())
  })

  for (const [name, activity] of Object.entries(activities)) {
    if (activity === 'asks nothing') {
      it(`meets no question in ${name}`, () => {
        expect(codeOf(name)).not.toMatch(/\breport\(|\bonAnswer\b|from '\.\.\/questions\//)
      })
    } else {
      it(`${name}: ${'instead' in activity ? activity.instead : 'is noticed, and led to something easier'}`, activity.missesEverything)
      // Only that they send it. Whether the answers in it are the child's is for the browser tests.
      it(`${name}: has screens that send what it answered`, () => {
        for (const type of activity.sends) expect(codeOf(name)).toContain(`type: '${type}'`)
      })
    }
  }
})
