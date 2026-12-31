// Prints the rows of words that nobody has read yet, for someone who did not choose the words to read aloud.
//   npm run rows                     rows that are new or changed
//   npm run rows -- --all            every row
//   npm run rows -- sh ck            every row of these lessons, read before or not
//   npm run rows -- "tricky words"   a name with a space goes in quotes
//   npm run rows -- --read           marks the unread rows as read, once you have read them and nothing is left to change
//   npm run rows -- --read sh ck     marks only the rows of these
import { readFileSync, writeFileSync } from 'node:fs'
import { markRowsRead, rowsNow, unreadRows } from '../content/rows.mjs'

const rows = rowsNow()
const read = JSON.parse(readFileSync(new URL('rows-read.json', import.meta.url), 'utf8'))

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
  if (shown.length) console.log('Read each one aloud as one phrase. In "all its words", and wherever words are to choose from, any two can meet. Read "printed" down its columns too, where / starts a new row.')
}
