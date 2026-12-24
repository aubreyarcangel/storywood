// Puts the built script and styles inside index.html, for hosts that only serve a page and its plain files.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const folder = process.argv[2]
const page = join(folder, 'index.html')
const read = (path) => readFileSync(join(folder, path), 'utf8')

const html = readFileSync(page, 'utf8')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, path) => `<style>${read(path)}</style>`)
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
    (_, path) => `<script type="module">${read(path).replaceAll('</script', '<\\/script')}</script>`,
  )
if (/(src|href)="\.\/assets/.test(html)) throw new Error('Something in assets/ is still outside the page')
writeFileSync(page, html)

const left = readdirSync(join(folder, 'assets')).filter((name) => !/\.(js|css)$/.test(name))
if (left.length === 0) rmSync(join(folder, 'assets'), { recursive: true })

// Some of those hosts take only a few hundred files, so the recordings go in one. The app starts once it has them.
const voice = join(folder, 'voice')
const recordings = readdirSync(voice, { recursive: true }).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.mp3'))
writeFileSync(
  join(folder, 'voice.json'),
  `[\n${recordings.map((name) => JSON.stringify([name, readFileSync(join(voice, name), 'base64')])).join(',\n')}\n]\n`,
)
rmSync(voice, { recursive: true })

const unpack = `
document.getElementById('root').textContent = 'Loading…'
const recordings = new Map()
try {
  for (const [name, sound] of await (await fetch('./voice.json')).json()) {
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
