import written from '../../content/homepage.json'
import { patterns } from '.'
import { letterLessons } from './letters'
import { isShown } from './optional'
import { stories } from './stories'

type Words = Omit<typeof written, 'approval' | 'note'>

const counts: Readonly<Record<string, number>> = { lessons: patterns.length, stories: stories.length, letters: letterLessons.length }

/** Puts in how many there are, so that the page never promises more than the site has. */
export const withCounts = (line: string): string => line.replace(/\{(\w+)\}/g, (all, name: string) => String(counts[name] ?? all))

/** What the homepage says to a grown-up who was sent the link. The live site has it once the owner has approved it. */
export const homepage: Words | undefined = isShown('homepage.json') ? written : undefined
