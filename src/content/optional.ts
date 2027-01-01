import building from '../../content/build-sentences.json'
import cheers from '../../content/cheers.json'
import gardenLines from '../../content/garden-lines.json'
import helping from '../../content/helping.json'
import homepage from '../../content/homepage.json'
import lessonLines from '../../content/lesson-lines.json'
import letterAloud from '../../content/letter-aloud.json'
import letterLines from '../../content/letter-lines.json'
import letterStart from '../../content/letter-start-lines.json'
import mixLines from '../../content/mix-lines.json'
import mixedSheets from '../../content/mixed-sheets.json'
import pieces from '../../content/pieces.json'
import readToMe from '../../content/read-to-me.json'
import readTo from '../../content/read-to-someone.json'
import sheets from '../../content/reading-sheets.json'
import byBeats from '../../content/spelling-by-beats.json'
import skipLines from '../../content/skip-lines.json'
import splittingLines from '../../content/splitting-lines.json'
import practice from '../../content/tricky-word-practice.json'
import wordBook from '../../content/word-book-lines.json'
import meanings from '../../content/word-meanings.json'
import writing from '../../content/writing.json'
import { canGoLive, type OptionalFile } from './ready'

const files: Readonly<Record<OptionalFile, { approval: string; waitsFor?: string }>> = {
  'pieces.json': pieces,
  'cheers.json': cheers,
  'build-sentences.json': building,
  'tricky-word-practice.json': practice,
  'lesson-lines.json': lessonLines,
  'splitting-lines.json': splittingLines,
  'spelling-by-beats.json': byBeats,
  'mix-lines.json': mixLines,
  'reading-sheets.json': sheets,
  'mixed-sheets.json': mixedSheets,
  'word-book-lines.json': wordBook,
  'word-meanings.json': meanings,
  'letter-lines.json': letterLines,
  'letter-start-lines.json': letterStart,
  'garden-lines.json': gardenLines,
  'read-to-someone.json': readTo,
  'helping.json': helping,
  'letter-aloud.json': letterAloud,
  'homepage.json': homepage,
  'writing.json': writing,
  'read-to-me.json': readToMe,
  'skip-lines.json': skipLines,
}

/** Whether the live site has what is in this file. */
export const isLive = (file: OptionalFile): boolean => canGoLive(files[file])

/** Whether a child can see here what is in this file. Everything that uses one of these files asks this first. */
export const isShown = (file: OptionalFile): boolean => __SHOW_DRAFTS__ || isLive(file)
