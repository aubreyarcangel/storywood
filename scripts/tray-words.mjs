// Prints every dictionary word that new or changed spelling tiles can build, for someone who did not choose the letters to read.
//   npm run trays                  trays nobody has read yet, without the words that trays read before build just as easily
//   npm run trays -- --all         every tray, with every word
//   npm run trays -- ship stop     every word for these, read before or not
//   npm run trays -- --read        marks the unread trays as read, once you have read them and nothing is left to change
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dictionary } from 'cmu-pronouncing-dictionary'
import { allTrays, isRead, toRead } from '../content/trays.mjs'

const content = new URL('../content/', import.meta.url)
const load = (path) => JSON.parse(readFileSync(new URL(path, content), 'utf8'))
const patterns = readdirSync(new URL('patterns/', content)).filter((name) => name.endsWith('.json')).map((name) => load(`patterns/${name}`)).sort((a, b) => a.order - b.order)
const trays = allTrays(patterns, load('tricky-word-practice.json').words)
const read = load('trays-read.json')
const isNew = (tray) => !isRead(read, tray)

const asked = process.argv.slice(2)
const names = asked.filter((one) => !one.startsWith('--'))
const unknown = asked.filter((one) => one.startsWith('--') && !['--all', '--read'].includes(one)).concat(names.filter((name) => !trays.some(({ word }) => word === name)))
if (unknown.length) throw new Error(`There is no option or tray called ${unknown.join(', ')}`)

if (asked.includes('--read')) {
  // Only the trays there are now, so that a letter that was changed has to be read again if it comes back.
  const now = {}
  for (const { word, spare } of trays.toSorted((a, b) => a.word.localeCompare(b.word))) now[word] = (now[word] ?? '') + spare
  writeFileSync(new URL('trays-read.json', content), `${JSON.stringify(now, null, 2)}\n`)
  console.log(`Marked ${trays.filter(isNew).length} trays as read.`)
} else {
  const all = asked.includes('--all') || names.length > 0
  const shown = trays.filter((tray) => (names.length ? names.includes(tray.word) : all || isNew(tray)))
  const words = Object.keys(dictionary).filter((word) => /^[a-z]{3,}$/.test(word))
  for (const { word, spare, words: built } of toRead(shown, all ? [] : trays.filter((tray) => !isNew(tray)), words)) console.log(`${word} + ${spare}: ${built.join(' ') || 'nothing new'}`)
  console.log(`${shown.length} of ${trays.length} trays. Slang and very new words may be missing from the dictionary, so look at the letters too.`)
}
