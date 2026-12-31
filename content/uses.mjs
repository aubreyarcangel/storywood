// Which words have a pattern's spelling, from how they are written in `words.json`. The app works out the same in src/content/uses.ts,
// and then looks at the sound as well.
// They are written twice on purpose, so that a mistake in one is caught by the other: src/content/uses.test.ts compares them.

// Which pattern a slash belongs to: *rabbit* has a consonant on both sides, *tiger* and *camel* on one. A soft first beat, as in *away*, has its own.
function splitLike(written) {
  const parts = written.split(' ');
  const at = parts.lastIndexOf('/');
  if (at < 0 || parts[at - 1].endsWith(':uh')) return undefined;
  const isVowel = (part) => /^\+?[aeiou]/.test(part) || part.startsWith('y:');
  return isVowel(parts[at - 1]) || isVowel(parts[at + 1]) ? 'tiger' : 'rabbit';
}

// Whether a word has one of a pattern's spellings, where the pattern wants it. A spelling such as `f r` is a run of two.
export function writtenUses(p, written) {
  if (p.joinsWords) return written.includes('|');
  // Three beats or more, as in *banana*, and two vowels in two beats, as in *lion*.
  if (p.splitsWords === 'banana') return written.split(/ [/|] /).length > 2;
  if (p.splitsWords === 'lion') return /(^| )[aeiou](:\w+)? \/ [aeiou](_e)?(:\w+)?( |$)/.test(written);
  if (p.splitsWords) return splitLike(written) === p.splitsWords;
  return written.split(' | ').some((half) => halfUses(p, half));
}

function halfUses(p, half) {
  const parts = half.split(' ').filter((part) => part !== '/').map((part) => part.split(':')[0]);
  const added = parts.findIndex((part) => part.startsWith('+'));
  return p.graphemes.some((grapheme) => {
    const run = grapheme.split(' ');
    const end = added < 0 || run[0].startsWith('+') ? parts.length : added;
    return parts.some((_, i) => run.every((part, j) => parts[i + j] === part)
      && (p.where !== 'start' || i === 0) && (p.where !== 'end' || i + run.length === end));
  });
}
