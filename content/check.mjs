// Checks everything in this folder. Run: node content/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { notAmerican, voiceNotAmerican } from './american.mjs';
import { NEVER_BETWEEN, NEVER_SPELLED, badInTiles, builtInBeat, builtWithSpare, plainlyBuilt, chainTry, keptStarts, spellingTries, wrongStart, wrongWith, wrongWithLine, wrongWithTry } from './kind-words.mjs';
import { rowsNow, rowsOf, unreadRows } from './rows.mjs';
import { allTrays, spareTiles, unreadTrays } from './trays.mjs';
import { writtenUses } from './uses.mjs';

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const words = load('words.json');
const trickyWords = load('tricky-words.json').words;
const tricky = new Set(trickyWords.map((t) => t.word.toLowerCase()));
const unread = new Set(trickyWords.filter((t) => t.approval === 'draft').map((t) => t.word));
const practice = load('tricky-word-practice.json').words;
const pieces = load('pieces.json');
const patterns = readdirSync(new URL('patterns/', import.meta.url))
  .filter((name) => name.endsWith('.json'))
  .map((name) => load(`patterns/${name}`))
  .sort((a, b) => a.order - b.order);

const problems = [];
// A word's spellings, without the slashes between its beats. The bar between two whole words stays.
const partsOf = (word) => words[word]?.split(' ').filter((part) => part !== '/');
// *Is* is taught by itself, and *isn't* is built on it.
const hasParts = (word) => Boolean(words[word]) || trickyWords.some((one) => one.word === word);
const expect = (ok, message) => ok || problems.push(message);
const letters = (part) => part.split(':')[0].replace('+', '');
const tokens = (text) => text.toLowerCase().replace(/[.,!?]/g, '').split(/\s+/);

function spell(parts) {
  let quiet = '';
  let out = '';
  for (const part of parts.filter((one) => one !== '|' && one !== '/').map(letters)) {
    out += part.endsWith('_e') ? part[0] : part + quiet;
    quiet = part.endsWith('_e') ? 'e' : '';
  }
  return out;
}

for (const [word, parts] of [...Object.entries(words), ...trickyWords.map((t) => [t.word, t.parts])]) {
  expect(spell(parts.split(' ')) === word, `${word}: its parts spell ${spell(parts.split(' '))}`);
}

// Where a word comes apart: at its bar, or else at its slashes.
const halvesOf = (word) => (words[word] ?? '').split(words[word]?.includes('|') ? ' | ' : ' / ').map((half) => spell(half.split(' ')));
// Every beat, for a lesson on words like *banana*.
const beatsOf = (word) => (words[word] ?? '').split(/ [/|] /).map((beat) => spell(beat.split(' ')));

// Whether two words share their first word, as *snow, snowman, snowball* do, so that one move puts the second word on.
const joinedTo = (before, word) => {
  const [first, second] = words[word]?.split(' | ') ?? [];
  return second && (words[before]?.split(' | ')[0] === first || words[before] === first);
};

const uses = (p, word) => word in words && writtenUses(p, words[word]);

// Letters added, removed or swapped between two words. A chain step or a pair must be one.
function changes(a, b) {
  const row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let corner = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(above + 1, row[j - 1] + 1, corner + (a[i - 1] === b[j - 1] ? 0 : 1));
      corner = above;
    }
  }
  return row[b.length];
}

// Letters a child may fairly pick for the same sound. "noze" is right by ear, so *nose* must not offer a z.
const soundsLike = { age: ['i', 'e', 'j', 'd'], tion: ['s', 'c'], ssion: ['t', 'c'], le: ['e', 'a', 'o', 'u', 'i'], air: ['e', 'y'], are: ['i', 'y'], ear: ['i', 'y'], eer: ['a', 'i', 'y'], kn: ['g'], gn: ['k'], wr: ['h'], igh: ['y', 'e'], y: ['i', 'e'], oo: ['u', 'e'], or: ['e', 'a', 'u'], ore: ['a', 'u'], oar: ['e', 'u'], er: ['i', 'u', 'o'], ir: ['e', 'u', 'o'], ur: ['e', 'i', 'o'], c: ['k'], k: ['c'], s: ['z'], z: ['s'], zz: ['s'], ss: ['c', 'z'], qu: ['w', 'c', 'k'], ee: ['a'], ea: ['e'], ai: ['y', 'e'], ay: ['i', 'e'], oa: ['w', 'e'], oe: ['w', 'a'], a: ['o'] };
// One more letter that makes another word with the same sound. *Red* must not offer an a, because *read* is right by ear.
const addedLetter = {
  be: 'e', born: 'e', boy: 'u', by: 'eu', cord: 'h', for: 'eu', him: 'n', hole: 'w', in: 'n', jam: 'b', led: 'a', new: 'k', night: 'k', not: 'k',
  or: 'e', our: 'h', plum: 'b', rap: 'w', red: 'a', rest: 'w', right: 'w', ring: 'w', to: 'o', we: 'e', wet: 'h', which: 't', win: 'n', wine: 'h', wit: 'h',
};
// After an s, p, t and k are said like b, d and g: *spell* sounds like "sbell".
const afterS = { p: 'b', t: 'd', k: 'g', c: 'g', ck: 'g' };
// And between two vowels, where Americans say t and d alike.
const between = { t: 'd', tt: 'd', d: 't', dd: 't' };
// In *c or k* the spare is always the other letter, so this one cannot change.
// The owner chose the l for *ready*.
const mayBuild = { cub: 'buck', ready: 'lard' };
const endings = ['es', 'ed', 'ing', 'er', 'est', 'le', 'ful', 'less', 'ly', 'ness', 'ion', 'al', 'ture', 'ure', 'ive', 'age', 'fly', 'ain', 'ian', 'ves', "n't", "'m", "'s", "'re", "'ll"];
// Parts that go on the front as one move.
const beginnings = ['un', 'dis', 're', 'an', 'di', 'tele'];
// Letters that say something else in just a few words, so they have no pattern of their own. Only these words may use them.
const rareParts = {
  'au:a': ['laugh', 'laughs', 'laughing'], 'ou:u': ['rough', 'tough', 'enough'], 'ou:oo': ["you'll"], 'ou:uu': ["you're"], 'ar:air': ['character'],
  'a:u': ["wasn't"], 'oe:u': ["doesn't"], 'oul:uu': ["couldn't", "wouldn't"], 'are:ar': ["aren't"], 'ey:e': ["they're"], 'ey:ay': ["they'll"],
  'irr:er': ['squirrel'], 'i:ee': ['lollipop'], 'rr:r': ['strawberry', 'blueberry'], 'u:oo': ['duet'], 'z:s': ['pretzel', 'pizza'],
  'o:u': ['colorful', 'stomach'], 'u:uu': ['full'], 's:sh': ['sugar'], 'o:uu': ['wolf', 'wolves'], 'z:t': ['pizza'], 'i_e:ee': ['machine', 'machines'], 'y_e:igh': ['rhyme', 'rhymes'], 'u_e:oo': ['parachute','parachutes'], 'I:igh': ["I'm", "I'll"], 've:v': ["haven't", 'sleeveless'],
};
const isRare = (word, part) => Boolean(rareParts[part]?.includes(word));
// *Aren't* is built on *are*, which a child already knows how to spell.
const onTrickyWord = (word) => trickyWords.some((one) => endings.some((end) => word.toLowerCase() === one.word.toLowerCase() + end));
/** Whether a word is the one before it with an ending, and the change that ending brings: *hop, hopping*, *ride, riding* and *puppy, puppies*. */
const withEnding = (before, word) => endings.some((end) => word === before + end || word === before + before.at(-1) + end
  || (before.endsWith('f') && word === `${before.slice(0, -1)}ves`)
  || (before.endsWith('e') && word === before.slice(0, -1) + end) || (before.endsWith('y') && word === `${before.slice(0, -1)}i${end}`));
function alsoRight(word) {
  return (partsOf(word) ?? []).flatMap((part, i, parts) => {
    const [, sound] = part.split(':');
    const spelling = letters(part);
    if (i && letters(parts[i - 1]) === 's' && afterS[spelling]) return [afterS[spelling], ...(soundsLike[spelling] ?? [])];
    // Between two vowels an American t is a quick d: *eating*, *little*, *party*, *brighter*. A double letter may be two parts.
    // The t of *kitten* is not said that way.
    // The e of a split vowel is silent, as in *gate*.
    if (between[spelling] && !(i && letters(parts[i - 1]).includes('_'))) {
      // The e of a split vowel comes after the next part, and the line between two beats is no letter.
      const at = parts.slice(0, i).reduce((sum, one, n) => sum + (one === '|' ? 0 : letters(one).includes('_') ? (n < i - 1 ? 2 : 1) : letters(one).length), 0);
      const before = word.slice(0, at).replace(/(t|d)$/, spelling.length === 1 && word[at - 1] === spelling ? '' : '$1');
      const after = word.slice(at + spelling.length).replace(/^(t|d)/, spelling.length === 1 && word[at + 1] === spelling ? '' : '$1');
      if (/([aeiouywr]|gh)$/.test(before) && /^([aeiouy]|le)/.test(after) && after !== 'en') return [between[spelling], ...(soundsLike[spelling] ?? [])];
    }
    // *Tape* with an i is *taip*, and *note* with an a is *noat*. Both sound right.
    if (spelling === 'a_e' || (spelling === 'a' && sound === 'ay')) return ['i', 'y'];
    if (spelling === 'au' && sound !== 'a') return ['w'];
    if (spelling === 'aw') return ['u'];
    if (spelling === 'o_e') return ['a'];
    // The a of *alike* is a quick uh, which a child may write with a u.
    if (spelling === 'a' && sound === 'uh') return ['u'];
    // Many people say *hall* with the o of *doll*.
    if (spelling === 'a' && sound !== 'aw') return [];
    if (spelling === 'ow' && sound === 'oh') return ['e', 'a', 'u'];
    if (spelling === 'ou') return ['w'];
    if (spelling === 'ow') return ['u'];
    if (spelling === 's' && sound !== 'z') return [];
    if (spelling === 'n' && sound === 'ng') return ['g'];
    return soundsLike[spelling] ?? [];
  });
}

/** A letter still to come in the word that sounds right too soon, after an s: the d of *stood*, which a child may put in for the t. */
function ownAfterS(word) {
  return [...word].map((letter, i) => (word[i - 1] === 's' ? afterS[letter] : undefined)).find((close, i) => close && word.includes(close, i + 1));
}

/** Every order that a few tiles can lie in. */
const anyOrder = (tiles) => (tiles.length < 2 ? [tiles] : tiles.flatMap((one) => anyOrder(tiles.filter((other) => other !== one)).map((rest) => [one, ...rest])));

const taught = new Set('b c d f g h j k l m n p r s t v w x y z ll'.split(' '));
for (const p of patterns) {
  // A pattern may teach a spelling's other sound too, such as the th of *this* (`th:dh`).
  if (p.joinsWords) taught.add('|');
  // In a long word a vowel can say its name before the split, and go soft in the other beat.
  if (p.splitsWords) ['a:ay', 'e:ee', 'i:igh', 'o:oh', 'u:you', 'a:uh', 'e:uh', 'i:uh', 'o:uh'].forEach((part) => taught.add(part));
  for (const g of p.graphemes.flatMap((grapheme) => grapheme.split(' '))) [g, ...p.sounds.map((sound) => `${g}:${sound}`)].forEach((part) => taught.add(part));
  const known = (word) => partsOf(word)?.every((part) => ['se:s', 'e:uh', 'i:uh', 'a:i', 'ffe:f'].includes(part) || isRare(word, part) || part === 's:z' || taught.has(part));

  expect(new Set(p.words).size === p.words.length, `${p.id}: a word is listed twice`);
  for (const word of p.words) {
    expect(known(word), `${p.id}: ${word} needs a spelling that is not taught yet`);
    expect(uses(p, word), `${p.id}: ${word} does not use the pattern`);
  }
  for (const { start, steps } of p.chains) {
    [start, ...steps.map((step) => step.word)].forEach((word, i, chain) => {
      expect(hasParts(word), `${p.id}: chain word ${word} has no parts`);
      const isEnding = (i && (withEnding(chain[i - 1], word) || withEnding(word, chain[i - 1])))
        || beginnings.some((part) => word === part + chain[i - 1])
        || ((p.joinsWords || p.splitsWords) && Boolean(joinedTo(chain[i - 1], word)));
      if (i) expect(isEnding || changes(chain[i - 1], word) === 1, `${p.id}: ${chain[i - 1]} to ${word} is not one letter`);
    });
    steps.forEach(({ word, decoy }, i) => {
      const before = i ? steps[i - 1].word : start;
      const put = [...word].find((letter, at) => letter !== before[at]);
      expect(p.choosesSpelling || !((soundsLike[put]?.includes(decoy) || afterS[put] === decoy || between[put] === decoy) && alsoRight(word).includes(decoy)), `${p.id}: ${decoy} could be right by ear in ${word}`);
    });
  }
  for (const { word, others } of p.closeWords?.sets ?? []) {
    const all = [word, ...others];
    expect(others.length === 2 || others.length === 3, `${p.id}: ${word} needs two or three close words`);
    expect(new Set(all).size === all.length, `${p.id}: a close word for ${word} is there twice`);
    for (const one of all) expect(hasParts(one), `${p.id}: close word ${one} has no parts`);
  }
  for (const { word, other } of p.pairs) {
    expect(hasParts(word) && hasParts(other), `${p.id}: ${word} or ${other} has no parts`);
  }
  for (const { word, tiles } of p.spelling) {
    const left = spareTiles(word, tiles);
    expect(p.words.includes(word) && left.length === 1 && tiles.length === word.length + 1,
      `${p.id}: the tiles for ${word} are not its letters and one more`);
    // Choosing between two letters for one sound is what such a pattern teaches, so there the other letter is a fair wrong tile.
    const either = p.choosesSpelling ? undefined : left.find((tile) => alsoRight(word).includes(tile));
    expect(!either, `${p.id}: ${either} could be right by ear in ${word}`);
    const own = ownAfterS(word);
    expect(!own, `${p.id}: the ${own} in ${word} could be right by ear after the s, so read it but do not spell it`);
    expect(!left.some((tile) => addedLetter[word]?.includes(tile)), `${p.id}: with its spare letter, ${word} makes another word with the same sound`);
    expect(!tiles.join('').startsWith(word), `${p.id}: the tiles for ${word} already spell it`);
    const odd = onTrickyWord(word) ? undefined : partsOf(word)?.find((part) => isRare(word, part) && !taught.has(part));
    expect(!odd, `${p.id}: ${word} is spelled, but nobody has taught its ${odd?.split(':')[0]}`);
  }

  // The step shows the pattern's own example first.
  if (p.splitting) expect(p.splitting.groups.some((group) => group.words.includes(p.example)), `${p.id}: its example ${p.example} is not among the words that come apart`);
  for (const { hint, words: apart } of p.splitting?.groups ?? []) {
    expect(hint?.trim(), `${p.id}: ${apart.join(', ')} come apart with no hint for a wrong tap`);
    for (const word of apart) {
      expect(p.words.includes(word), `${p.id}: ${word} comes apart, but is not one of its words`);
      const halves = p.splitsWords === 'banana' ? beatsOf(word) : halvesOf(word);
      expect(p.splitsWords === 'banana' ? halves.length > 2 : halves.length === 2, `${p.id}: ${word} does not come apart in ${p.splitsWords === 'banana' ? 'two places or more' : 'one place'}`);
      // A child sees each half by itself for a moment.
      for (const half of halves) {
        const wrong = wrongWithTry(half, (made) => made in words);
        expect(!wrong, `${p.id}: ${word} comes apart into ${half} (${wrong})`);
      }
    }
  }

  // The word changes, and then its ending goes on: hop, hopp, hopping. Some words do not change: jump, jumping.
  const twoMoveWords = Object.entries(p.twoMoves?.words ?? {});
  const stays = ({ from, between = from }) => from === between;
  const putsOneIn = ({ from, between = from }) => from !== between && between.length >= from.length;
  // Where a letter goes in for some words, a tile that is there only when it is right gives the answer away.
  const needsSpare = twoMoveWords.some(([, one]) => putsOneIn(one));
  if (p.twoMoves) {
    const { shown, makes = p.teaching?.makes ?? [] } = p.twoMoves;
    const stay = twoMoveWords.filter(([, one]) => stays(one)).length;
    expect(stay >= 2 && twoMoveWords.length - stay >= 2, `${p.id}: words made in two moves need two that change and two that do not, or the change is always right`);
    // Endings offered only with words that change would tell which words change.
    const sets = Map.groupBy(twoMoveWords, ([, { endings = p.twoMoves.endings }]) => endings.join(' or '));
    for (const [offered, those] of sets) expect(new Set(those.map(([, one]) => stays(one))).size === 2, `${p.id}: ${offered} is offered only with words that ${stays(those[0][1]) ? 'stay the same' : 'change'}, which gives the answer away`);
    expect(shown && p.twoMoves.words[shown.word]?.from === shown.from && shown.put?.trim() && !shown.away, `${p.id}: the lesson needs to show one more of its words, with a line`);
    const inLesson = [...makes, ...(shown ? [shown] : [])].flatMap(({ word, from }) => (p.twoMoves.words[word] && p.twoMoves.words[word].from === from ? [p.twoMoves.words[word]] : []));
    expect(inLesson.some(stays) && inLesson.some((one) => !stays(one)), `${p.id}: the lesson needs to make a word that changes and one that does not`);
  }
  // The word book and the rows of words go by the lesson's own list.
  const makes = p.twoMoves?.makes;
  expect(!makes || (makes.map(({ word }) => word).join() === p.teaching?.makes.map(({ word }) => word).join()
    && makes.every(({ word, from, put }) => put?.trim() && p.twoMoves.words[word]?.from === from)), `${p.id}: the lesson makes other words in two moves than in one`);
  for (const [word, one] of twoMoveWords) {
    const { takes } = p.twoMoves;
    const { from, between = from, spare, first = p.twoMoves.first, endings = p.twoMoves.endings } = one;
    const letter = spare ?? [...between].find((one, at) => one !== from[at]);
    expect(hasParts(word) && hasParts(from), `${p.id}: ${word} or ${from} has no parts`);
    expect(known(word), `${p.id}: ${word} needs a spelling that is not taught yet`);
    if (between === from) {
      expect(p.twoMoves.stays?.trim(), `${p.id}: ${word} does not change, so it needs a line that says why`);
    }
    else {
      expect(first?.trim(), `${p.id}: no line says what to do first for ${word}`);
      expect(changes(from, between) === 1 && (between.length >= from.length || takes), `${p.id}: ${from} to ${between} is not one letter put in or swapped, or taken off where the lesson takes`);
    }
    expect(Boolean(spare) === (needsSpare && !putsOneIn(one)), `${p.id}: ${word} needs a letter it could do without where other words take one in, and none anywhere else`);
    expect(word.startsWith(between) && endings.includes(word.slice(between.length)), `${p.id}: ${between} and an ending on offer do not make ${word}`);
    expect(!(endings.includes('s') && endings.includes('es')) || p.twoMoves.whyEnding?.[word.slice(between.length)]?.trim(), `${p.id}: ${word} can end in s or es, which sound the same, so a line has to say why`);
    expect(endings.length > 1 && !endings.includes(letter), `${p.id}: ${word} needs a wrong ending, and no ending that is its letter`);
    // By ear too: what is left of *hike* reads as a name to call someone.
    const onTheWay = (NEVER_BETWEEN.includes(between) ? 'about a religion' : undefined) ?? wrongWith(between) ?? wrongWithTry(between, (one) => one in words);
    expect(!onTheWay, `${p.id}: ${word} shows ${between} on the way (${onTheWay})`);
    // The tiles lie in any order. What stands in the finished word is there anyway, as the "gin" of *hugging*.
    const read = anyOrder([...(letter ? [letter] : []), ...endings]).map((row) => badInTiles('', '', row)).find((made) => made && !word.includes(made));
    expect(!read, `${p.id}: the tiles for ${word} can be read as ${read}`);
  }

  if (p.squeezing) {
    const { asks, lesson, words: squeezed } = p.squeezing;
    const seconds = new Set(Object.values(squeezed).map((from) => from.split(' ')[1]));
    expect(Object.keys(asks).every((second) => seconds.has(second)), `${p.id}: a word nobody squeezes has a line that asks for its letters`);
    for (const word of lesson) expect(squeezed[word], `${p.id}: ${word} is squeezed in the lesson, but the two words behind it are missing`);
    for (const [word, from] of Object.entries(squeezed)) {
      expect(p.words.includes(word), `${p.id}: ${word} is squeezed, but is not one of its words`);
      expect(from.split(' ').length === 2 && from.split(' ').every(hasParts), `${p.id}: ${word} needs two words that have parts, not "${from}"`);
      const [first, second = ''] = from.split(' ');
      // While a finger holds a letter of the second word away, a child sees what is left, and may read past the space.
      // Letters that come out together share a tile, as in src/activities/questions/SqueezeBoard.tsx. Those are read past the space too:
      // *he will* would show a rude word. The owner has read I'll, whose letters without the mark are *ill*.
      const at = word.indexOf("'") - first.length;
      const past = at + from.length - word.length;
      for (let i = 0; i < second.length; i++) {
        if (i > at && i < past) continue;
        const left = second.slice(0, i) + second.slice(i === at ? past : i + 1);
        for (const seen of i === at && word === "I'll" ? [left] : [left, first + left]) {
          const wrong = wrongWithTry(seen, (made) => made in words);
          expect(!wrong, `${p.id}: ${from} shows ${seen} while a letter is held away (${wrong})`);
        }
      }
    }
  }

  if (p.teaching) {
    const { makes, why, breakers } = p.teaching;
    for (const { word, from } of makes) expect(words[word] && uses(p, word) && (!from || hasParts(from)), `${p.id}: ${from ?? 'the gap'} to ${word} does not make the pattern`);
    const inPairs = p.pairs.flatMap(({ word, other }) => [word, other]);
    expect(inPairs.every((word) => why[word]) && Object.keys(why).every((word) => inPairs.includes(word)), `${p.id}: "why" does not have exactly the words of the pairs`);
    const shown = [...Object.keys(breakers?.words ?? {}), ...(p.otherSound?.words ?? [])];
    expect((p.ruleBreakers ?? []).every((word) => shown.includes(word)), `${p.id}: a rule breaker is never shown`);
  }

  for (const s of p.sentences) {
    const right = tokens(s.text);
    expect(s.patternWords.every((word) => uses(p, word)), `${s.id}: a pattern word does not use the pattern`);
    expect(s.patternWords.length > 0, `${s.id}: does not use the pattern`);
    expect(right.every((word) => tricky.has(word) || known(word)), `${s.id}: has a word that cannot be read yet`);
    if (p.approval === 'approved' && s.approval === 'approved') expect(!right.some((word) => unread.has(word)), `${s.id}: is approved, but has a tricky word that is a draft`);
    // Up to lesson 90, such words come from before their letters are taught in hundreds of places. A child only sees their pictures, or reads them with the voice.
    if (p.order > 90) for (const w of s.wrong) expect(tricky.has(w.to) || known(w.to), `${s.id}: wrong word ${w.to} cannot be read yet`);
    if (p.order > 90) for (const x of [...p.pairs.map((q) => q.other), ...(p.closeWords?.sets ?? []).flatMap((q) => q.others), ...p.chains.map((c) => c.start)]) expect(known(x), `${p.id}: ${x} beside it cannot be read yet`);
    expect(s.wrong.length === 3, `${s.id}: needs three wrong pictures`);
    expect(s.wrong.some((w) => s.patternWords.includes(w.from)), `${s.id}: no wrong picture changes a pattern word`);
    expect(new Set(s.wrong.map((w) => w.from)).size > 1, `${s.id}: every wrong picture changes the same word`);
    s.wrong.forEach((w) => expect(right.filter((word) => word === w.from).length === 1, `${s.id}: ${w.from} must be there once`));
    const pictures = [s.picture, ...s.wrong.map((w) => w.picture)];
    expect(new Set(pictures.map((picture) => JSON.stringify(picture))).size === 4, `${s.id}: two pictures are the same`);
    for (const picture of pictures) {
      if (picture.kind !== 'scene') continue;
      if (picture.relation === 'has') {
        for (const name of [picture.who, picture.place]) {
          expect([...pieces.who, ...pieces.places].some((x) => name === x.id || name.endsWith(`-${x.id}`)), `${s.id}: no piece for ${name}`);
        }
        continue;
      }
      const who = pieces.who.find((w) => w.id === picture.who || picture.who.endsWith(`-${w.id}`));
      const place = pieces.places.find((x) => picture.place === x.id || picture.place.endsWith(`-${x.id}`));
      expect(who && place?.[picture.relation].includes(who.kind),
        `${s.id}: ${picture.who} may not be ${picture.relation} the ${picture.place}`);
    }
  }
  console.log(`${p.id}: ${p.words.length} words, ${p.chains.length} chains, ${p.sentences.length} sentences (${p.approval})`);
}

// Slang for drugs that is fine alone: a cooking pot, a puff of wind. Two of these heard in one lesson are not.
const drugTogether = ['pot', 'puff', 'sniff', 'weed', 'joint', 'pusher'];
for (const p of patterns) {
  const heard = new Set([...p.words, ...p.pairs.flatMap(({ word, other }) => [word, other]), ...(p.closeWords?.sets ?? []).flatMap(({ others }) => others), ...p.chains.flatMap(({ start, steps }) => [start, ...steps.map(({ word }) => word)])]);
  const both = drugTogether.filter((word) => heard.has(word));
  expect(both.length < 2, `${p.id}: ${both.join(' and ')} in one lesson together suggest drugs`);
}

// Words that read badly side by side do not meet on a lesson's screens either. The printed sheets and the word book keep the same pairs apart by themselves.
// The last ones are words that no lesson has both of among its own, so they can only meet where a lesson borrows one.
const readBadly = [...load('reading-sheets.json').notBeside, ...load('word-book-lines.json').apart, ...[
  ['thick', 'chick'], ['candy', 'cane'], ['we', 'wet'], ['limb', 'lamb'], ['lamb', 'jam'], ['cat', 'cuts'], ['bite', 'but'], ['ride', 'rod'], ['rod', 'rode'], ['white', 'write'], ['chop', 'shop'], ['cute', 'chick'], ['wet', 'chick'], ['brown', 'chick'],
  ['push', 'puff'], ['puff', 'pot'],
]];
const badlyIn = (together) => readBadly.filter((pair) => pair.every((word) => together.includes(word)));
const neighborsIn = (row) => row.slice(1).flatMap((word, i) => badlyIn([row[i], word]));
// These rows were live before this check. Take one out when it is changed, or when the owner says it may stay.
const liveBefore = new Set([
  'zip and lip, in short-i: sat sit sip lip zip',
  'lick and pick, in ck: back pack pick lick',
  'more and wore, in ore: wore more core score',
  'tool and stool, in oo: pool cool tool stool',
  'want and wand, in wa: wand want',
]);
const found = new Set();
for (const p of patterns) {
  for (const { words, inOrder } of rowsOf(p)) {
    for (const pair of inOrder ? neighborsIn(words) : badlyIn(words)) found.add(`${pair.join(' and ')}, in ${p.id}: ${words.join(' ')}`);
  }
}
for (const one of found) expect(liveBefore.has(one), `read badly side by side: ${one}`);
for (const one of liveBefore) expect(found.has(one), `check.mjs: no longer there, so take it out of liveBefore: ${one}`);

// Words to read to someone at the end of a lesson are the lesson's own, and not the one the end already shows.
for (const [id, three] of Object.entries(load('read-to-someone.json').lessons)) {
  const p = patterns.find((one) => one.id === id);
  expect(p, `read-to-someone.json: there is no lesson ${id}`);
  expect(three.length === 3 && new Set(three).size === 3, `read-to-someone.json: ${id} needs three different words`);
  for (const word of three) expect(p?.words.includes(word) && word !== p.example, `read-to-someone.json: ${word} is not a word of ${id}, or already shows at its end`);
  const badly = badlyIn(three);
  expect(badly.length === 0, `read-to-someone.json: ${badly.map((pair) => pair.join(' and ')).join(', ')} read badly side by side`);
  // A child could guess the second of two rhymes from the first.
  const rhyme = (word) => words[word]?.split(' ').slice(-2).join(' ');
  expect(new Set(three.map(rhyme)).size === three.length, `read-to-someone.json: two of the words for ${id} rhyme`);
}

// A word that a child reads to a grown-up is nowhere else in the app, or it says nothing about reading a new one.
const readToMe = load('read-to-me.json');
const everyText = readdirSync(new URL('.', import.meta.url), { recursive: true }).filter((name) => name.endsWith('.json') && name !== 'read-to-me.json')
  .map((name) => ` ${readFileSync(new URL(name, import.meta.url), 'utf8').toLowerCase().replace(/"note": ".*"/g, '').replace(/[^a-z']+/g, ' ')} `);
for (const { id, words: six, page, spellings, hard } of readToMe.checks) {
  const where = `read-to-me.json, ${id}`;
  const onPage = [...new Set(tokens(page.text))];
  const all = [...six, ...onPage];
  expect(six.length === 6 && new Set(all).size === all.length, `${where}: needs six words, and none of them on its page too`);
  expect(badlyIn(six).length === 0, `${where}: ${badlyIn(six).join(', ')} read badly side by side`);
  for (const word of six) expect(spellings[word], `${where}: ${word} has to be new, so it needs its spelling there`);
  for (const [word, parts] of Object.entries(spellings)) {
    expect(all.includes(word), `${where}: ${word} has a spelling and is not read`);
    expect(spell(parts.split(' ')) === word, `${where}: the parts of ${word} spell ${spell(parts.split(' '))}`);
    expect(!everyText.some((text) => text.includes(` ${word} `)), `${where}: ${word} is somewhere else in content/ now, so a child may have seen it. Choose another word here`);
    problems.push(...notAmerican(word, parts));
    // Sounding it out, a child says each beat by itself: the second one of a word for a caterpillar's bed is a slur.
    for (const beat of parts.split(/ [/|] /).map((one) => spell(one.split(' ')))) {
      const wrong = wrongWithTry(beat, () => false);
      expect(!wrong, `${where}: ${word} has the beat ${beat} (${wrong})`);
    }
  }
  for (const word of all) {
    const parts = spellings[word] ?? words[word];
    const lesson = patterns.find((p) => p.id === hard[word]);
    expect(tricky.has(word) ? !hard[word] : lesson && parts, `${where}: ${word} needs its spelling and the lesson that comes back, or none if it is a tricky word`);
    if (lesson && parts) expect(writtenUses(lesson, parts), `${where}: ${word} does not use ${lesson.id}`);
  }
  expect(Object.keys(hard).every((word) => all.includes(word)), `${where}: "hard" has a word that is not read`);
}

// Nothing a child sees or hears is negative or rude. Notes and sources are for whoever works on the content.
const forUs = new Set(['note', 'source', 'approval']);
// The homepage is for a grown-up, so it may say "your child" and "Privacy policy". Everything else on it is read like the rest.
const spokenOf = (file, line) => (file === 'homepage.json' ? line.replace(/\b(child|children)\b|^Privacy policy$/g, '') : line);
function readThrough(file, value, key) {
  if (forUs.has(key)) return;
  if (typeof value === 'string') wrongWithLine(spokenOf(file, value)).forEach((wrong) => problems.push(`${file}: "${value}" has ${wrong}`));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([name, inside]) => readThrough(file, inside, name));
}
for (const file of readdirSync(new URL('.', import.meta.url), { recursive: true }).filter((name) => name.endsWith('.json'))) readThrough(file, load(file));
readThrough('words.json', Object.keys(words));
// Nor is a sentence with a wrong answer put in, which a child reads against its picture.
for (const s of patterns.flatMap(({ sentences }) => sentences)) {
  for (const { from, to } of s.wrong) {
    const read = s.text.replace(new RegExp(`\\b${from}\\b`, 'i'), to);
    wrongWithLine(read).forEach((wrong) => problems.push(`${s.id}: with its wrong answer, "${read}" has ${wrong}`));
  }
}

// Nor is a word that a wrong tile makes, or seems to make.
const real = (word) => word in words || tricky.has(word);
for (const p of patterns) {
  const tryOut = (made, where) => {
    const wrong = wrongWithTry(made, real);
    expect(!wrong, `${p.id}: ${where} makes ${made} (${wrong})`);
  };
  for (const { start, steps } of p.chains) {
    steps.forEach(({ word, decoy }, i) => decoy && tryOut(chainTry(i ? steps[i - 1].word : start, word, decoy), `${decoy} for ${word}`));
  }
  for (const { word, tiles } of p.spelling) {
    const [spare] = spareTiles(word, tiles);
    // *c or k* offers the other letter on purpose, so there it only stands in for its partner.
    const partner = p.choosesSpelling ? { c: 'k', k: 'c' }[spare] : undefined;
    if (spare) spellingTries(word, spare, partner).forEach((made) => tryOut(made, `the spare ${spare} for ${word}`));
    const read = spare && badInTiles(word, spare, tiles);
    expect(!read, `${p.id}: the tiles for ${word} can be read as a bad word`);
    expect(!NEVER_SPELLED.includes(word), `${p.id}: ${word} is for reading and not for spelling`);
    const built = spare && plainlyBuilt(spare, tiles);
    expect(!built || built === mayBuild[word], `${p.id}: the tiles for ${word} can be put in order as a bad word, with the spare ${spare}`);
  }
}

// Nor is what stands on the board while a word is half spelled.
const spelled = [...patterns.flatMap((p) => p.spelling.map(({ word }) => word)), ...trickyWords.map(({ word }) => word.toLowerCase())];
for (const word of new Set(spelled)) {
  const start = wrongStart(word);
  expect(start === keptStarts[word], start ? `spelling ${word} shows ${start} on the way` : `${word} no longer needs its place in keptStarts`);
}
// A word spelled one beat at a time has a gap between its beats, so the second is read by itself while it grows.
const byBeats = load('spelling-by-beats.json');
for (const word of byBeats.whole) expect(patterns.some((p) => byBeats.lessons.includes(p.id) && p.spelling.some((one) => one.word === word)), `spelling-by-beats.json: nobody spells ${word}`);
for (const id of byBeats.lessons) {
  const p = patterns.find((one) => one.id === id);
  expect(p?.splitting, `spelling-by-beats.json: ${id} has no words that come apart`);
  const apart = p?.splitting?.groups.flatMap((group) => group.words) ?? [];
  for (const { word, tiles } of p?.spelling ?? []) {
    if (!apart.includes(word) || byBeats.whole.includes(word)) continue;
    const halves = halvesOf(word);
    // *Hive* shows the name of an illness before its e goes in.
    const start = wrongStart(halves[1]) ?? (halves[1].startsWith('hiv') ? 'hiv' : undefined);
    expect(!start, `${id}: spelling ${word} by its beats shows ${start} after the gap`);
    // A beat is asked for alone, so a wrong tile is tried in it alone: a g for the h of *hook*.
    for (const spare of spareTiles(word, tiles)) {
      const made = halves.flatMap((half) => spellingTries(half, spare)).find((one) => wrongWithTry(one, () => false));
      expect(!made, `${id}: spelling ${word} by its beats, the spare ${spare} makes ${made}`);
      const built = halves.map((half) => builtInBeat(spare, half)).find(Boolean);
      expect(!built, `${id}: spelling ${word} by its beats, the spare ${spare} and one beat can be put in order as ${built}`);
    }
  }
}
for (const word of Object.keys(keptStarts)) expect(spelled.includes(word), `${word} is in keptStarts, but nobody spells it`);

// A tricky word that comes back. Its odd letters are the point, so the letter that would spell one by ear is not a fair wrong tile.
const earLetters = { uh: 'u', u: 'u', z: 'z', v: 'v', e: 'e', oo: 'u', igh: 'iy', oh: 'o', you: 'uw', ar: 'r', ow: 'w' };
// The words beside it must be ones the child can read by the first sentence or story that teaches it.
const stories = readdirSync(new URL('stories/', import.meta.url)).filter((name) => name !== 'lines.json').map((name) => load(`stories/${name}`));
const orderOf = new Map(patterns.map((p) => [p.id, p.order]));
const lastNeeded = (ids) => Math.max(...ids.map((id) => orderOf.get(id)));
const firstUse = (word) => Math.min(
  ...patterns.flatMap((p) => p.sentences.filter((s) => s.trickyWords.includes(word)).map((s) => lastNeeded(s.needs))),
  ...stories.filter((s) => s.trickyWords.includes(word)).map((s) => lastNeeded(s.patterns)),
);
const isVowel = (part) => /^[aeiou]/.test(part);
function readableBy(word, order) {
  const parts = words[word]?.split(' ') ?? [];
  const early = patterns.filter((p) => p.order <= order);
  const spellings = new Set(['b c d f g h j k l m n p r s t v w x y z', ...early.flatMap((p) => p.graphemes)].join(' ').split(' '));
  const blend = parts.some((part, i) => i > 0 && !isVowel(part) && !isVowel(parts[i - 1]));
  // Blends come at both ends of words, so they wait until both kinds are taught.
  // A run with a vowel in it, such as the ost of *most*, is no blend.
  const blends = patterns.filter((p) => p.graphemes.some((grapheme) => grapheme.includes(' ') && !grapheme.split(' ').some(isVowel)));
  return parts.length > 0 && parts.every((part) => spellings.has(part)) && (!blend || blends.every((p) => p.order <= order));
}
const sameSound = [['to', 'two'], ['for', 'four'], ['no', 'know'], ['our', 'are'], ['in', 'inn'], ['there', 'their'], ['there', "they're"], ['their', "they're"], ['one', 'won'], ['would', 'wood'], ['where', 'wear'], ['your', "you're"], ['do', 'due'], ['do', 'dew']];
for (const { word, parts } of trickyWords) {
  const [entry, again] = practice.filter((one) => one.word === word);
  expect(word.length === 1 ? !entry : entry && !again, `${word}: needs one entry in tricky-word-practice.json, or none if it is one letter`);
  if (!entry) continue;
  const { others, tiles } = entry;
  expect(others.length === 3 && new Set([word, ...others]).size === 4, `${word}: needs three other words to find it beside`);
  for (const other of others) {
    expect(readableBy(other, firstUse(word)), `${word}: ${other} cannot be read yet when ${word} is first taught`);
    expect(!sameSound.some((pair) => pair.includes(word) && pair.includes(other)), `${word}: ${other} sounds the same`);
  }
  if (!tiles) continue;
  const left = spareTiles(word, tiles);
  expect(left.length === 1 && tiles.length === word.length + 1 && !tiles.join('').startsWith(word), `${word}: the tiles are not its letters and one more, mixed up`);
  const [spare] = left;
  if (!spare) continue;
  const byEar = parts.split(' ').some((part) => earLetters[part.split(':')[1] ?? letters(part)]?.includes(spare));
  expect(!byEar && !alsoRight(word).includes(spare), `${word}: ${spare} could be right by ear`);
  for (const made of spellingTries(word, spare)) {
    const wrong = wrongWithTry(made, real);
    expect(!wrong, `${word}: the spare ${spare} makes ${made} (${wrong})`);
  }
  expect(!badInTiles(word, spare, tiles), `${word}: the tiles can be read as a bad word`);
  const built = builtWithSpare(spare, tiles) ?? plainlyBuilt(spare, tiles);
  expect(!built || mayBuild[word] === built, `${word}: with the spare ${spare}, the tiles can build ${built}`);
}
for (const { word } of practice) expect(tricky.has(word.toLowerCase()), `${word}: is in tricky-word-practice.json but is not a tricky word`);

// Somebody who did not choose the letters has read every word each tray can build. The lists above always miss some.
const notRead = unreadTrays(allTrays(patterns, practice), load('../scripts/trays-read.json')).map(({ word, spare }) => `${word} + ${spare}`);
expect(notRead.length === 0, `Nobody has read what these new or changed spelling tiles can build: ${notRead.join(', ')}. See npm run trays, and docs/content-review.md.`);

// Somebody who did not choose the words has read every row of them. The list of pairs above only knows the ones already found.
const rowsNotRead = unreadRows(rowsNow(), load('../scripts/rows-read.json')).map(({ id, row }) => `${id}, ${row}`);
expect(rowsNotRead.length === 0, `Nobody has read these new or changed rows of words:\n  ${rowsNotRead.join('\n  ')}\nSee npm run rows, and docs/content-review.md.`);

// Every word has the sounds an American dictionary gives it, as the lesson says it and as the voice is told to say it.
for (const [word, parts] of [...Object.entries(words), ...trickyWords.map((t) => [t.word, t.parts])]) problems.push(...notAmerican(word, parts));
problems.push(...voiceNotAmerican(load('../tools/voice/pronounce.json'), real));

problems.forEach((problem) => console.error(problem));
process.exit(problems.length ? 1 : 0);
