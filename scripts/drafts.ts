/**
 * What the owner has not approved yet, and what that means for the live site.
 *
 *   npm run drafts
 *
 * A draft pattern, story or picture piece is left out of the live site. Buttons and spoken lines cannot be left out,
 * because the screens need them. So while any of those is a draft, or no pattern is approved, the live site will not
 * build, and Vercel keeps showing the version before it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface ContentFile {
  /** Its path inside `content/`. */
  file: string
  approval: string
}

const isPattern = (file: string) => file.startsWith('patterns/')
/** What `src/content/` hides when it is a draft. */
const canBeLeftOut = (file: string) => isPattern(file) || file === 'pieces.json' || (file.startsWith('stories/') && file !== 'stories/lines.json')

export function liveSite(files: readonly ContentFile[]): { leftOut: string[]; stops: string[] } {
  const drafts = files.filter(({ approval }) => approval !== 'approved').map(({ file }) => file)
  const stops = drafts.filter((file) => !canBeLeftOut(file)).map((file) => `${file} is a draft`)
  if (!files.some(({ file, approval }) => isPattern(file) && approval === 'approved')) stops.push('no pattern is approved')
  return { leftOut: drafts.filter(canBeLeftOut), stops }
}

function contentFiles(): ContentFile[] {
  const folder = join(import.meta.dirname, '../content')
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.json'))
    .sort()
    .flatMap((file) => {
      const { approval } = JSON.parse(readFileSync(join(folder, file), 'utf8')) as { approval?: unknown }
      return typeof approval === 'string' ? [{ file: file.replaceAll('\\', '/'), approval }] : []
    })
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
