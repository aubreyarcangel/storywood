// Prints the rows of words that nobody has read yet, for someone who did not choose the words to read aloud.
//   npm run rows                     rows that are new or changed
//   npm run rows -- --all            every row
//   npm run rows -- sh ck            every row of these lessons, read before or not
//   npm run rows -- --read           marks the unread rows as read, once you have read them and nothing is left to change
//   npm run rows -- --read sh ck     marks only the rows of these
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { allRows, markRowsRead, unreadRows } from '../content/rows.mjs'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const filesIn = (folder) => readdirSync(new URL(`../content/${folder}/`, import.meta.url)).filter((name) => name.endsWith('.json')).sort().map((name) => load(`../content/${folder}/${name}`))
const rows = allRows({
  letterLessons: filesIn('letters'),
  patterns: filesIn('patterns').sort((a, b) => a.order - b.order),
  readToSomeone: load('../content/read-to-someone.json').lessons,
  practice: load('../content/tricky-word-practice.json').words,
  sheetOrder: load('../content/reading-sheets.json').order,
  mixedSheets: load('../content/mixed-sheets.json').sheets,
})
const read = load('rows-read.json')

const asked = process.argv.slice(2)
const places = asked.filter((one) => !one.startsWith('--'))
const [all, mark] = [asked.includes('--all'), asked.includes('--read')]
const unknown = asked.filter((one) => (one.startsWith('--') ? !['--all', '--read'].includes(one) : !rows.some(({ id }) => id === one)))
if (unknown.length || (all && asked.length > 1)) {
  console.error(unknown.length ? `There is no option or lesson called ${unknown.join(', ')}` : '--all goes by itself')
  process.exit(1)
}

const inPlaces = places.length ? rows.filter(({ id }) => places.includes(id)) : rows
const shown = all || (places.length && !mark) ? inPlaces : unreadRows(inPlaces, read)
if (mark) {
  writeFileSync(new URL('rows-read.json', import.meta.url), `${JSON.stringify(markRowsRead(rows, read, shown), null, 2)}\n`)
  console.log(`Marked as read: ${shown.length} rows`)
} else {
  for (const id of new Set(shown.map((one) => one.id))) {
    console.log(id)
    for (const one of shown) if (one.id === id) console.log(`  ${one.row}`)
  }
  console.log(`${shown.length} of ${rows.length} rows.`)
  if (shown.length) console.log('Read each one aloud as one phrase. In "all its words", and wherever words are to choose from, any two can meet. Read "printed" down its columns too, four to a row.')
}
