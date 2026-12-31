// The words that show together on a lesson's screens. check.mjs stops a pair on its list of words that read badly side by side, but a list
// only knows the pairs already found. So someone who did not choose the words also reads every new or changed row: `npm run rows`.

const text = (word) => word.word ?? word;

/**
 * Every set of words a child sees together in one pattern, as `{ where, words, inOrder }`. `inOrder` is true for a row that always shows in this
 * order, so only neighbors meet. In the others any two can.
 */
export function rowsOf(p) {
  const rows = [
    ['shown in the lesson', p.lesson.words.map(text)],
    // Made in the lesson, one after the other.
    ['made in the lesson', (p.teaching?.makes ?? []).map(text)],
    ['rule breakers', Object.keys(p.teaching?.breakers?.words ?? {})],
    ['other sound', (p.otherSound?.words ?? []).map(text)],
    // After a chain, the child reads all its words.
    ...p.chains.map(({ start, steps }) => ['chain', [start, ...steps.map(text)]]),
  ];
  const mixed = [
    ['made in two moves', Object.keys(p.twoMoves?.words ?? {})],
    ...p.pairs.map(({ word, other }) => ['pair', [word, other]]),
    ...(p.closeWords?.sets ?? []).map(({ word, others }) => ['close words', [word, ...others]]),
    // The starting check asks about four words from two pairs, the last pair with the first. A word with close words has those instead. The same rule is in
    // `src/activities/starting-check/questions.ts`: change both.
    ...p.pairs.flatMap(({ word, other }, i) => (p.closeWords?.sets.some((set) => [word, other].includes(set.word)) ? []
      : [['starting check', [word, other, ...Object.values(p.pairs[(i + 1) % p.pairs.length])]]])),
  ];
  return [...rows.map(([where, words]) => ({ where, words, inOrder: true })), ...mixed.map(([where, words]) => ({ where, words, inOrder: false }))]
    .filter(({ words }) => words.length > 1);
}

/** The words a child hears in a letter lesson, from the first question to the pictures at the end. */
const heardIn = ({ firsts, makes, read }) => [...firsts.map(text), ...makes.map(text), ...read.flatMap(({ word, pictures }) => [word, ...pictures])];

/**
 * Every row there is to read, as `{ id, row }`: those of the letter lessons and the others, all the words of each one, which meet in the word book and on its printed
 * sheet, the words to read to someone, those a tricky word is found beside, and the printed sheets whose order somebody wrote. The same row
 * in one place is there once.
 */
export function allRows({ letterLessons, patterns, readToSomeone, practice, sheetOrder, mixedSheets }) {
  const line = (where, words) => `${where}: ${words.join(' ')}`;
  const rows = [
    ...letterLessons.map((one) => ({ id: one.id, row: line('heard in the lesson', heardIn(one)) })),
    ...patterns.flatMap((p) => [...rowsOf(p).map(({ where, words }) => ({ id: p.id, row: line(where, words) })), { id: p.id, row: line('all its words', p.words) }]),
    ...Object.entries(readToSomeone).map(([id, words]) => ({ id, row: line('read to someone', words) })),
    ...practice.map(({ word, others }) => ({ id: 'tricky words', row: line('found beside', [word, ...others]) })),
    ...Object.entries(sheetOrder).map(([id, words]) => ({ id, row: line('printed', words.split(' ')) })),
    ...mixedSheets.map(({ id, words }) => ({ id: `mixed sheet ${id}`, row: line('printed', words.split(' ')) })),
  ];
  return [...new Map(rows.map((one) => [`${one.id} ${one.row}`, one])).values()];
}

/** Whether somebody has read a row. `read` is scripts/rows-read.json: the rows read in each place, word for word. */
export const isRowRead = (read, { id, row }) => Boolean(read[id]?.includes(row));

export const unreadRows = (rows, read) => rows.filter((one) => !isRowRead(read, one));

/** The record once `marked` are read too. It holds only rows that are there now, so one that was changed is read again if it comes back. */
export function markRowsRead(rows, read, marked) {
  const now = {};
  for (const one of rows) if (isRowRead(read, one) || marked.includes(one)) (now[one.id] ??= []).push(one.row);
  return now;
}
