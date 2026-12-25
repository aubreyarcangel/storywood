// Prints the dictionary words that new or changed spelling tiles can build, for someone who did not choose the letters to read.
//   npm run trays                      trays nobody has read yet, without the words that trays read before build just as easily
//   npm run trays -- --all             every tray, with every word
//   npm run trays -- ship stop         every word for these, read before or not
//   npm run trays -- --read            marks the unread trays as read, once you have read them and nothing is left to change
//   npm run trays -- --read ship stop  marks only these
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dictionary } from 'cmu-pronouncing-dictionary'
import { allTrays, isRead, markRead, toRead, unreadTrays } from '../content/trays.mjs'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const patterns = readdirSync(new URL('../content/patterns/', import.meta.url)).filter((name) => name.endsWith('.json'))
  .map((name) => load(`../content/patterns/${name}`)).sort((a, b) => a.order - b.order)
const trays = allTrays(patterns, load('../content/tricky-word-practice.json').words)
const read = load('trays-read.json')

const asked = process.argv.slice(2)
const names = asked.filter((one) => !one.startsWith('--'))
const [all, mark] = [asked.includes('--all'), asked.includes('--read')]
const unknown = asked.filter((one) => (one.startsWith('--') ? !['--all', '--read'].includes(one) : !trays.some(({ word }) => word === one)))
if (unknown.length || (all && asked.length > 1)) {
  console.error(unknown.length ? `There is no option or tray called ${unknown.join(', ')}` : '--all goes by itself')
  process.exit(1)
}

const unread = unreadTrays(trays, read)
const shown = all ? trays : names.length ? trays.filter(({ word }) => names.includes(word)) : unread
if (mark) {
  const marked = shown.filter((tray) => unread.includes(tray))
  writeFileSync(new URL('trays-read.json', import.meta.url), `${JSON.stringify(markRead(trays, read, marked), null, 2)}\n`)
  console.log(`Marked as read: ${marked.map(({ word, spare }) => `${word} + ${spare}`).join(', ') || 'nothing new'}`)
} else {
  const words = Object.keys(dictionary).filter((word) => /^[a-z]{3,}$/.test(word))
  const known = all || names.length || !shown.length ? [] : trays.filter((tray) => isRead(read, tray))
  for (const { word, spare, words: built } of toRead(shown, known, words)) console.log(`${word} + ${spare}: ${built.join(' ') || 'nothing new'}`)
  console.log(`${shown.length} of ${trays.length} trays.${known.length ? ' Words that a tray read before builds just as easily are left out: name a word to see them all.' : ''}`)
  if (shown.length) console.log('Not here: words of two letters, slang the dictionary lacks, and spellings that only sound rude. So look at the letters too.')
}
