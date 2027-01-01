import { test, vi } from 'vitest'
import type { Answer, PatternId, RecordEvent } from '../../src/record'
import { addDays } from '../../src/record/day'

vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } })
vi.stubGlobal('addEventListener', () => {})
vi.stubGlobal('matchMedia', () => ({ matches: false }))
const { catalog } = await import('../../src/app/saving')
const { allStories } = await import('../../src/content/stories')
const { allChapterBooks, chaptersOf } = await import('../../src/content/chapter-books')
const toRead = [...allStories, ...allChapterBooks.flatMap(chaptersOf)]
const { addToRecord, emptyRecord, isPatternHard, letterLessonToRepeat, mixFor, nextLetterLesson, suggest, viewPattern } = await import('../../src/record')

interface Child {
  name: string
  /** How much of what they do not know yet one lesson teaches, from 0 to 1. */
  learns: number
  /** Days until half of it is forgotten, and how much longer that takes after each time it comes back. */
  forgetsIn: number
  lastsLonger: number
  /** Whether they tap something when they do not know, and are sometimes right. */
  guesses: boolean
  /** How long things take them. */
  slow: number
}

// Guesses, not measurements.
const children: Child[] = [
  { name: 'learns fast', learns: 0.98, forgetsIn: 20, lastsLonger: 2.5, guesses: true, slow: 0.8 },
  { name: 'typical', learns: 0.92, forgetsIn: 6, lastsLonger: 2.2, guesses: true, slow: 1 },
  { name: 'forgets fast', learns: 0.9, forgetsIn: 2, lastsLonger: 1.5, guesses: true, slow: 1 },
  { name: 'struggles', learns: 0.5, forgetsIn: 2, lastsLonger: 1.4, guesses: true, slow: 1.3 },
  { name: 'only guesses', learns: 0, forgetsIn: 1, lastsLonger: 1, guesses: true, slow: 0.8 },
  { name: 'misses everything', learns: 0, forgetsIn: 1, lastsLonger: 1, guesses: false, slow: 1 },
]
const RUNS = Number(process.env.RUNS ?? 3)
const DAYS = Number(process.env.DAYS ?? 365)
const MINUTES_A_DAY = 12
/** Minutes for each thing. */
const TAKES = { letters: 5, mix: 2, check: 2, lesson: 7, again: 5, sentence: 0.75, story: 4 }
/** How often a guess is right: one of two words, a tile, one of four pictures with a little help. */
const GUESS = { word: 0.5, tile: 0.1, picture: 0.33, mix: 0.4 }

function year(child: Child, seed: number) {
  let last = seed
  const chance = () => (last = (last * 16807) % 2147483647) / 2147483647
  const memory = new Map<PatternId, { strength: number; half: number; on: number }>()
  const knows = (id: PatternId, day: number) => {
    const kept = memory.get(id)
    return kept ? kept.strength * 0.5 ** ((day - kept.on) / kept.half) : 0
  }
  const practices = (id: PatternId, day: number) => {
    const kept = memory.get(id)
    const now = knows(id, day)
    memory.set(id, { strength: Math.min(0.99, now + (1 - now) * child.learns), half: !kept ? child.forgetsIn : day > kept.on ? kept.half * child.lastsLonger : kept.half, on: day })
  }
  const right = (known: number, guess: number): Answer => (chance() < known * 0.97 + (1 - known) * (child.guesses ? guess : 0) ? 'right' : 'missed')

  let record = emptyRecord()
  let date = '2027-01-01'
  const report = (event: RecordEvent) => { record = addToRecord(record, event, catalog, date) }
  const metAfter = (day: number) => ({ day, met: Object.keys(record.patterns).length })
  const minutes = { reading: 0, lessons: 0, checks: 0, letters: 0 }
  const result = { allMetOn: 0, allKnownOn: 0, met: [] as { day: number; met: number }[], known: 0, stories: 0, readAgain: 0, firstStoryOn: 0, longestWithoutStory: 0, checksMissed: 0, hardest: '', idleDays: 0 }
  const missesOf: Record<PatternId, number> = {}
  let lastStory = 0

  for (let day = 1; day <= DAYS; day++, date = addDays(date, 1)) {
    for (let played = 0; played < MINUTES_A_DAY; ) {
      const next = suggest(record, catalog, date)
      if (!next && played === 0) result.idleDays++
      if (!next) break
      let takes = 0
      const spend = (kind: keyof typeof minutes, time: number) => { takes = time * child.slow; minutes[kind] += takes }

      if (next.activity === 'letters') {
        spend('letters', TAKES.letters)
        const lessons = catalog.letters ?? []
        const lesson = letterLessonToRepeat(record, lessons, date) ?? nextLetterLesson(record, lessons) ?? lessons[0]!
        for (const letter of lesson.letters) report({ type: 'letter answered', letter, answer: right(child.learns, 0.33) })
        report({ type: 'letters finished', lesson: lesson.id })
      } else if (next.activity === 'mix') {
        spend('checks', TAKES.mix)
        report({ type: 'mix finished', answers: mixFor(record, catalog, date)!.flatMap((pattern) => [0, 1].map(() => ({ pattern, answer: right(knows(pattern, day), GUESS.mix) }))) })
      } else if (next.activity === 'pattern' && next.why === 'check') {
        spend('checks', TAKES.check)
        const answers = [GUESS.word, GUESS.word, GUESS.word, GUESS.word, GUESS.tile, GUESS.tile].map((guess) => right(knows(next.pattern, day), guess))
        if (answers.filter((answer) => answer === 'missed').length > 1) {
          result.checksMissed++
          missesOf[next.pattern] = (missesOf[next.pattern] ?? 0) + 1
        } else practices(next.pattern, day)
        report({ type: 'check finished', pattern: next.pattern, answers })
      } else if (next.activity === 'pattern') {
        spend('lessons', next.why === 'practice' ? TAKES.again : TAKES.lesson)
        report({ type: 'pattern taught', pattern: next.pattern })
        report({ type: 'pattern finished', pattern: next.pattern })
        practices(next.pattern, day)
      } else if (next.activity === 'sentence') {
        spend('reading', TAKES.sentence)
        const { id, home, asks } = catalog.sentences.find((one) => one.id === next.sentence)!
        report({ type: 'sentence answered', sentence: id, answer: right(Math.min(1, ...asks.map((pattern) => knows(pattern, day))), GUESS.picture), misread: [home] })
      } else {
        spend('reading', TAKES.story)
        if (next.why === 'read again') result.readAgain++
        else result.stories++
        const { patterns } = catalog.stories.find((one) => one.id === next.story)!
        const known = patterns.reduce((sum, pattern) => sum + knows(pattern, day), 0) / patterns.length
        report({ type: 'story finished', story: next.story, answers: toRead.find(({ id }) => id === next.story)!.questions.map(() => right(known, GUESS.picture)) })
        result.firstStoryOn ||= day
        result.longestWithoutStory = Math.max(result.longestWithoutStory, day - lastStory)
        lastStory = day
      }
      played += takes
    }
    const { met } = metAfter(day)
    if ([30, 60, 180, DAYS].includes(day)) result.met.push(metAfter(day))
    if (met === catalog.patterns.length) result.allMetOn ||= day
    result.known = catalog.patterns.filter(({ id }) => viewPattern(record, id, date).state === 'known').length
    if (result.known === catalog.patterns.length) result.allKnownOn ||= day
  }
  result.longestWithoutStory = Math.max(result.longestWithoutStory, DAYS - lastStory)
  result.hardest = Object.entries(missesOf).sort(([, a], [, b]) => b - a).slice(0, 3).map(([id, count]) => `${id} (${count})`).join(', ')
  const all = Object.values(minutes).reduce((sum, one) => sum + one, 0)
  return { ...result, share: (kind: keyof typeof minutes) => minutes[kind] / all, resting: catalog.patterns.filter(({ id }) => record.patterns[id] && isPatternHard(record.patterns[id])).length }
}

const middle = (numbers: number[]) => numbers.sort((a, b) => a - b)[numbers.length >> 1]!
const percent = (share: number) => `${Math.round(share * 100)}%`
const dayOr = (day: number) => (day ? `day ${day}` : 'not in this time')

test('a year of pretend children', () => {
  console.log(`${catalog.patterns.length} lessons, ${catalog.sentences.length} sentences, ${catalog.stories.length} stories and chapters. ${DAYS} days of ${MINUTES_A_DAY} minutes, the middle of ${RUNS} runs.\n`)
  for (const child of children) {
    const runs = Array.from({ length: RUNS }, (_, i) => year(child, (i + 1) * 7919))
    const of = (pick: (run: (typeof runs)[number]) => number) => middle(runs.map(pick))
    console.log([
      `A child who ${child.name === 'typical' ? 'is typical' : child.name}`,
      `  Lessons begun: ${runs[0]!.met.map(({ day }, i) => `${of((run) => run.met[i]!.met)} by day ${day}`).join(', ')}. All: ${dayOr(of((run) => run.allMetOn))}`,
      `  Known at the end: ${of((run) => run.known)}. All known: ${dayOr(of((run) => run.allKnownOn))}. Missed three checks in a row at the end: ${of((run) => run.resting)}`,
      `  Time: ${(['reading', 'lessons', 'checks', 'letters'] as const).map((kind) => `${kind} ${percent(of((run) => run.share(kind)))}`).join(', ')}`,
      `  Stories: ${of((run) => run.stories)} new, ${of((run) => run.readAgain)} read again. First: ${dayOr(of((run) => run.firstStoryOn))}. Longest wait: ${of((run) => run.longestWithoutStory)} days`,
      `  Checks missed: ${of((run) => run.checksMissed)}. Most on: ${runs[0]!.hardest || 'none'}. Days with nothing to do: ${of((run) => run.idleDays)}`,
      '',
    ].join('\n'))
  }
})
