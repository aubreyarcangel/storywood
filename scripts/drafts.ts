/**
 * What the owner has not approved yet, and what that means for the live site.
 *
 *   npm run drafts
 *
 * The live site stops before the first pattern that is a draft or waits for something, and a story waits until every pattern it uses is live.
 * It has everything for learning letters or none of it. A draft pattern, sentence, story, picture piece, or `teaching`, `splitting`, `twoMoves` or `squeezing` part of a pattern is left out of the live site, and so are
 * building sentences, tricky words coming back, the mix, the reading sheets to print, those that mix lessons, the cheers after a right answer, the word book, writing, the
 * words whose meaning is explained, and the lines that only those parts use, `lesson-lines.json`, `splitting-lines.json` and `spelling-by-beats.json`. Other buttons and spoken lines cannot be left out,
 * because the screens need them. So while any of those is a draft, no pattern is ready, a live pattern has no
 * approved sentence, or it is in a clearing whose name is a draft, the live site will not build, and Vercel keeps showing the version
 * before it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { canGoLive, isForLetters, OPTIONAL, withoutGaps } from '../src/content/ready.ts'

export interface ContentFile {
  /** Its path inside `content/`, and which part of it, if not all. */
  file: string
  approval: string
  /** A pattern's sentences. */
  sentences?: readonly WrittenSentence[]
  /** What an approved pattern is still missing. It is left out of the live site until then. */
  waitsFor?: string
  /** The patterns a story uses. It is left out of the live site until they are all in it. */
  patterns?: readonly string[]
  /** A pattern's place in the order they are taught. The live site stops before the first that is not ready. */
  order?: number
  /** The clearing a pattern is in. */
  clearing?: string
  /** The clearings that this file names. */
  names?: readonly string[]
}

interface WrittenSentence {
  id: string
  approval?: string
}

const isPattern = (file: string) => file.startsWith('patterns/')
/** What the live site can go without: the optional files, letter lessons, and the names of clearings, which `stops` looks at by themselves. */
const canBeLeftOut = (file: string) => isPattern(file) || isForLetters(file) || file === 'new-clearing-names.json' || OPTIONAL.some((one) => file.startsWith(one)) || ((file.startsWith('stories/') || file.startsWith('chapter-books/')) && !file.endsWith('/lines.json'))

export function liveSite(files: readonly ContentFile[]): { leftOut: string[]; stops: string[] } {
  const waiting = files.filter(({ file, approval, waitsFor }) => approval === 'approved' && waitsFor && canBeLeftOut(file)).map(({ file, waitsFor }) => `${file} (waits for ${waitsFor})`)
  const drafts = files.filter(({ approval }) => approval !== 'approved').map(({ file }) => file)
  const inOrder = files.filter(({ file, order }) => isPattern(file) && order !== undefined).sort((a, b) => a.order! - b.order!)
  const reached = withoutGaps(inOrder)
  const forLetters = files.filter(({ file }) => isForLetters(file))
  const late = [...inOrder.filter((file) => !reached.includes(file)), ...(forLetters.every(canGoLive) ? [] : forLetters)].filter(canGoLive).map(({ file }) => file)
  const live = new Set(files.filter(canGoLive).map(({ file }) => file).filter((file) => !late.includes(file)))
  const early = files.flatMap(({ file, patterns = [] }) => {
    const missing = patterns.filter((id) => !live.has(`patterns/${id}.json`))
    return live.has(file) && missing.length > 0 ? [`${file} (waits for ${missing.join(', ')})`] : []
  })
  const stops = files.filter((file) => !canGoLive(file) && !canBeLeftOut(file.file)).map(({ file, approval, waitsFor }) => (approval === 'approved' ? `${file} waits for ${waitsFor}` : `${file} is a draft`))
  if (!files.some(({ file }) => isPattern(file) && live.has(file))) stops.push('no pattern is ready')
  for (const { file, sentences } of files) {
    if (live.has(file) && sentences && !sentences.some((sentence) => sentence.approval === 'approved')) stops.push(`${file} has no approved sentence`)
  }
  const unnamed = files.filter(({ approval }) => approval !== 'approved').flatMap(({ names = [] }) => names)
  for (const { file, clearing } of files) {
    if (live.has(file) && clearing && unnamed.includes(clearing)) stops.push(`${file} is in a clearing whose name is a draft`)
  }
  return { leftOut: [...drafts.filter(canBeLeftOut), ...waiting, ...late.map((file) => `${file} (waits for ${isPattern(file) ? 'the patterns before it' : 'the rest of the letters'})`), ...early], stops }
}

export interface Written {
  approval?: string
  waitsFor?: string
  sentences?: WrittenSentence[]
  patterns?: string[]
  order?: number
  closeWords?: { approval: string }
  teaching?: { approval: string }
  splitting?: { approval: string }
  twoMoves?: { approval: string }
  squeezing?: { approval: string }
  /** The mixed reading sheets. */
  sheets?: WrittenSentence[]
  clearing?: string
  names?: Record<string, string>
}

/** What an approved pattern goes live without, or the file of mixed sheets. A draft takes all of its own with it. */
export function draftParts(file: string, { approval, sentences = [], sheets = [], closeWords, teaching, splitting, twoMoves, squeezing }: Written): ContentFile[] {
  if (approval !== 'approved') return []
  const drafts = [...sentences, ...sheets].filter((part) => part.approval !== 'approved').map(({ id }) => id)
  if (closeWords && closeWords.approval !== 'approved') drafts.push('close words')
  if (teaching && teaching.approval !== 'approved') drafts.push('teaching')
  if (splitting && splitting.approval !== 'approved') drafts.push('splitting')
  if (twoMoves && twoMoves.approval !== 'approved') drafts.push('two moves')
  if (squeezing && squeezing.approval !== 'approved') drafts.push('squeezing')
  return drafts.map((part) => ({ file: `${file} (${part})`, approval: 'draft' }))
}

/** What the report knows of one file in `content/`: nothing, when the file does not say whether it is approved. */
export function readFile(file: string, written: Written): ContentFile[] {
  const { approval, waitsFor, sentences, patterns, order, clearing, names } = written
  return approval === undefined ? [] : [{ file, approval, waitsFor, sentences, patterns, order, clearing, names: names && Object.keys(names) }, ...draftParts(file, written)]
}

export function contentFiles(): ContentFile[] {
  const folder = join(import.meta.dirname, '../content')
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.json'))
    .sort()
    .flatMap((file) => readFile(file.replaceAll('\\', '/'), JSON.parse(readFileSync(join(folder, file), 'utf8')) as Written))
}

export function stopIfNotReady(): void {
  const { stops } = liveSite(contentFiles())
  if (stops.length > 0) throw new Error(`The live site waits for the owner's yes: ${stops.join(', ')}. See docs/hosting.md.`)
}

if (import.meta.main) {
  const { leftOut, stops } = liveSite(contentFiles())
  console.log(`Left out of the live site: ${leftOut.join(', ') || 'nothing'}`)
  console.log(stops.length > 0 ? `The live site cannot be built yet: ${stops.join(', ')}` : 'The live site can be built.')
}
