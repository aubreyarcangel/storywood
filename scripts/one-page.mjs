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
