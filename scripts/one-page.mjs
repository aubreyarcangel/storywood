// Puts the built script, styles and small pictures inside index.html, for hosts that only serve a page and its plain files.
// The large pictures stay beside it in assets/, because such hosts limit how big one file can be.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const folder = process.argv[2]
const page = join(folder, 'index.html')
const read = (path) => readFileSync(join(folder, path), 'utf8')

const html = readFileSync(page, 'utf8')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, path) => `<style>${read(path).replace(/url\((?:\.\/)?(?=[\w-]+\.\w+\))/g, 'url(./assets/')}</style>`)
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
    (_, path) => `<script type="module">${read(path).replaceAll('</script', '<\\/script')}</script>`,
  )
  // The privacy policy is a page of the live site only, so its links go there.
  .replace(/(["'`])\/privacy\1/g, '"https://storywood-nine.vercel.app/privacy"')
  // The script, like the styles above, looked for pictures next to itself, in assets/.
  .replace(/new URL\((["'`])(?=[\w-]+\.\w+\1, ?import\.meta\.url)/g, '$&assets/')
if (/(src|href)="\.\/assets/.test(html)) throw new Error('Something in assets/ is still outside the page')
writeFileSync(page, html)

// The privacy policy is a page of the live site only.
rmSync(join(folder, 'privacy.html'), { force: true })
for (const name of readdirSync(join(folder, 'assets'))) if (/\.(js|css)$/.test(name)) rmSync(join(folder, 'assets', name))

// Some of those hosts take only a few hundred files, so the recordings go in a few big ones. The app starts once it has them.
const voice = join(folder, 'voice')
const recordings = readdirSync(voice, { recursive: true }).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.mp3'))
const LARGEST = 24_000_000
const parts = [[]]
let size = 0
for (const name of recordings) {
  const row = JSON.stringify([name, readFileSync(join(voice, name), 'base64')])
  if (size + row.length > LARGEST) {
    parts.push([])
    size = 0
  }
  parts.at(-1).push(row)
  size += row.length
}
const files = parts.map((rows, index) => {
  writeFileSync(join(folder, `voice-${index + 1}.json`), `[\n${rows.join(',\n')}\n]\n`)
  return `./voice-${index + 1}.json`
})
rmSync(voice, { recursive: true })

const unpack = `
document.getElementById('root').textContent = 'Loading…'
const recordings = new Map()
try {
  const parts = await Promise.all(${JSON.stringify(files)}.map(async (file) => (await fetch(file)).json()))
  for (const [name, sound] of parts.flat()) {
    recordings.set('./voice/' + name, URL.createObjectURL(new Blob([Uint8Array.from(atob(sound), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })))
  }
} catch (error) {
  console.error('The recordings did not load', error)
}
const source = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src')
Object.defineProperty(HTMLMediaElement.prototype, 'src', { ...source, set(url) { source.set.call(this, recordings.get(url) ?? url) } })
`
const start = '<script type="module">'
const packed = readFileSync(page, 'utf8')
if (packed.split(start).length !== 2) throw new Error('Expected one script to start the app')
writeFileSync(page, packed.replace(start, () => start + unpack))
