import { readdirSync, readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

export interface StoryFile {
  id: string
  title: string
  pages: { text: string }[]
  trickyWords: string[]
  questions: { answer: string; wrong: string[] }[]
  why?: { ask: string; answer: string; wrong: string[]; clue: { line: string; wrong: string[] } }
  meaning?: { ask: string; line: string; answer: string; wrong: string[]; because: string }
}

export const storyFiles = readdirSync('content/stories')
  .filter((file) => file !== 'lines.json')
  .map((file) => JSON.parse(readFileSync(`content/stories/${file}`, 'utf8')) as StoryFile)

/** A child who is partway through each of these stories, at the place `where` says. Opening one goes straight there. */
export async function partwayThrough(page: Page, stories: StoryFile[], where: (story: StoryFile) => object) {
  const bookmarks = Object.fromEntries(stories.map((story) => {
    // As `shapeOf` in src/activities/story/session.ts writes it. With any other, the story starts again.
    const shape = JSON.stringify([story.pages.map(({ text }) => text), story.trickyWords, story.questions, ...(story.why ? [story.why] : []), ...(story.meaning ? [story.meaning] : [])])
    const session = { storyId: story.id, shape, stage: 'reading', page: 0, readingTo: 'nobody', toTeach: [], helped: [], choices: [], question: 0, misses: [], answers: [], settled: false, heard: false, lookingBack: false, mark: null }
    return [story.id, { ...session, ...where(story) }]
  }))
  const record = { patterns: {}, sentences: {}, stories: {}, bookmarks, trickyWords: {}, wordsMade: {} }
  const file = { app: 'storywood', version: 1, current: 'a', children: [{ id: 'a', name: 'Ada', addedOn: '2026-01-01', record }] }
  await page.addInitScript((text) => localStorage.setItem('storywood', text), JSON.stringify(file))
}
