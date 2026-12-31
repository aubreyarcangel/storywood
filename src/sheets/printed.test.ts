import { expect, it } from 'vitest'
import { allPatterns } from '../content/patterns'
import { mixedSheets } from './mixed'
import { sheetFor, type ReadingSheet } from './sheet'

/** The rows of words on every sheet as it prints, for `npm run rows`, so that somebody reads each one again when its order changes. After a change: `npm test -- -u`. */
it('writes down every printed sheet', async () => {
  const printed = ({ rows }: ReadingSheet) => rows.map((row) => row.join(' ')).join(' / ')
  const sheets = Object.fromEntries([...allPatterns.map((one) => [one.id, printed(sheetFor(one))]), ...mixedSheets.map(({ id, sheet }) => [`mixed sheet ${id}`, printed(sheet)])])
  await expect(`${JSON.stringify(sheets, null, 2)}\n`).toMatchFileSnapshot('../../scripts/printed-sheets.json')
})
