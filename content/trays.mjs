// The trays of spelling tiles, and what they can build. check.mjs stops a tray that builds a word on its list, but a list always misses
// some. So someone who did not choose the letters also reads what a new or changed tray can build: `npm run trays`.

/** The tiles a word does not need. */
export function spareTiles(word, tiles) {
  const left = [...tiles];
  [...word].forEach((letter) => left.splice(left.indexOf(letter), left.includes(letter) ? 1 : 0));
  return left;
}

/** Every tray in the lessons and the tricky words, as `{ word, spare, letters }`. The same word with the same spare letter is there once. */
export function allTrays(patterns, practice) {
  const trays = new Map();
  for (const { word, tiles } of [...patterns.flatMap((p) => p.spelling), ...practice.filter((one) => one.tiles)]) {
    const spare = spareTiles(word, tiles).join('');
    trays.set(`${word} ${spare}`, { word, spare, letters: tiles.filter((tile) => tile !== "'") });
  }
  return [...trays.values()];
}

/** Whether somebody has read what a tray can build. `read` is scripts/trays-read.json: the spare letters read for each word. */
export const isRead = (read, { word, spare }) => Boolean(read[word]?.includes(spare));

export const unreadTrays = (trays, read) => trays.filter((tray) => !isRead(read, tray));

/** The trays to show or mark: the ones asked for by name, or else the ones nobody has read. */
export const chosenTrays = (trays, read, names) => (names.length ? trays.filter(({ word }) => names.includes(word)) : unreadTrays(trays, read));

/** The record once `marked` are read too. It holds only trays that are there now, so a letter that was changed is read again if it comes back. */
export function markRead(trays, read, marked) {
  const now = {};
  for (const tray of [...trays].sort((a, b) => a.word.localeCompare(b.word) || a.spare.localeCompare(b.spare))) {
    if (isRead(read, tray) || marked.includes(tray)) now[tray.word] = (now[tray.word] ?? '') + tray.spare;
  }
  return now;
}

/** How many tiles are left over when they build a word, in any order, or undefined when they cannot. */
export function leftOver(word, letters) {
  const left = [...letters];
  return [...word].every((letter) => left.includes(letter) && left.splice(left.indexOf(letter), 1)) ? left.length : undefined;
}

/**
 * What there is to read for each tray, with the easiest words to find first. A word that `known` trays build just as easily has been read
 * already, so it is left out.
 */
export function toRead(trays, known, dictionary) {
  const easiest = new Map();
  for (const { letters } of known) {
    for (const word of dictionary) {
      const left = leftOver(word, letters);
      if (left !== undefined && left < (easiest.get(word) ?? Infinity)) easiest.set(word, left);
    }
  }
  return trays.map((tray) => ({
    ...tray,
    words: dictionary
      .map((word) => ({ word, left: leftOver(word, tray.letters) }))
      .filter(({ word, left }) => left !== undefined && word !== tray.word && left < (easiest.get(word) ?? Infinity))
      .sort((a, b) => a.left - b.left || a.word.localeCompare(b.word))
      .map(({ word }) => word),
  }));
}
