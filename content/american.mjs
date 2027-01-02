// Holds every word to an American dictionary: CMUdict, made at Carnegie Mellon for American English. check.mjs runs it.
// It settles which sounds a word has. It cannot settle how a recording sounds: tools/voice/README.md says how to check that.
import { dictionary } from 'cmu-pronouncing-dictionary';
import { SOUNDS, USUAL_SOUND } from '../src/content/sounds.ts';

const ARPABET = {
  a: 'AE', e: 'EH', i: 'IH', o: 'AA', u: 'AH', uh: 'AH', ay: 'EY', ee: 'IY', igh: 'AY', oh: 'OW', you: 'Y UW', oo: 'UW', uu: 'UH', ow: 'AW',
  oy: 'OY', aw: 'AO', ar: 'AA R', or: 'AO R', er: 'ER', air: 'EH R', eer: 'IH R', ul: 'AH L',
  b: 'B', k: 'K', d: 'D', f: 'F', g: 'G', h: 'HH', j: 'JH', l: 'L', m: 'M', n: 'N',
  ng: 'NG', p: 'P', r: 'R', s: 'S', t: 'T', v: 'V', w: 'W', y: 'Y', z: 'Z', sh: 'SH', ch: 'CH', th: 'TH', dh: 'DH', zh: 'ZH', ks: 'K S', kw: 'K W', wu: 'W AH', shun: 'SH AH N', cher: 'CH ER', zhun: 'ZH AH N', zher: 'ZH ER', ij: 'IH JH',
};
for (const sound of Object.keys(SOUNDS)) if (!ARPABET[sound]) throw new Error(`american.mjs does not know the sound "${sound}"`);

// The sounds of the voice's own spelling (misaki's), as pronounce.json writes them.
const VOICE = {
  A: 'EY', I: 'AY', O: 'OW', W: 'AW', Y: 'OY', i: 'IY', u: 'UW', ɑ: 'AA', ɔ: 'AO', o: 'AO', æ: 'AE', ɛ: 'EH', e: 'EH', ɪ: 'IH', ᵻ: 'IH', ʌ: 'AH',
  ə: 'AH', ᵊ: 'AH', ɐ: 'AH', ʊ: 'UH', ɡ: 'G', ŋ: 'NG', ʃ: 'SH', ʧ: 'CH', ʤ: 'JH', θ: 'TH', ð: 'DH', ʒ: 'ZH', j: 'Y', ɹ: 'R', h: 'HH', ɾ: 'T', T: 'T',
};

/** Words the dictionary lacks, or has another way, with what an American dictionary says. Look a word up before adding it. */
const LOOKED_UP = {
  macaroon: 'M AE2 K AH0 R UW1 N', ourselves: 'AW2 R S EH1 L V Z',
  correct: 'K AH0 R EH1 K T', incorrect: 'IH2 N K AH0 R EH1 K T', indirect: 'IH2 N D AH0 R EH1 K T', cyclist: 'S AY1 K L IH0 S T', misspell: 'M IH0 S P EH1 L', perfect: 'P ER1 F IH0 K T', huggable: 'HH AH1 G AH0 B AH0 L', 
  concrete: 'K AA1 N K R IY2 T', gymnast: 'JH IH1 M N AE2 S T', gymnasts: 'JH IH1 M N AE2 S T S', macaroni: 'M AE2 K AH0 R OW1 N IY0', parachute: 'P AE1 R AH0 SH UW2 T', parachutes: 'P AE1 R AH0 SH UW2 T S', parakeet: 'P AE1 R AH0 K IY2 T', tricycle: 'T R AY1 S IH0 K AH0 L', emoji: 'IY0 M OW1 JH IY0', millipede: 'M IH1 L AH0 P IY2 D', millipedes: 'M IH1 L AH0 P IY2 D Z',
  "donkey's": 'D AO1 NG K IY0 Z', // Merriam-Webster
  "crab's": 'K R AE1 B Z', // Merriam-Webster
  "cub's": 'K AH1 B Z', // Merriam-Webster
  "owl's": 'AW1 L Z', // Merriam-Webster
  "rabbit's": 'R AE1 B AH0 T S', // Merriam-Webster
  "caterpillar": 'K AE1 T ER0 P IH2 L ER0', // Merriam-Webster
  "live": 'L IH1 V', // Merriam-Webster

  squish: 'S K W IH1 SH', // Merriam-Webster
  oink: 'OY1 NG K', // Merriam-Webster
  woof: 'W UH1 F', // Merriam-Webster gives the sound of book first, for a dog
  giraffe: 'JH AH0 R AE1 F', // CMUdict runs its first two sounds into one
  garage: 'G AH0 R AA1 ZH', // and here
  around: 'AH0 R AW1 N D', // the same
  // Merriam-Webster has these sounds too. CMUdict lists another way first, or another word spelled the same.
  our: 'AW1 R',
  was: 'W AH1 Z',
  and: 'AE1 N D',
  wind: 'W IH1 N D',
  thirty: 'TH ER1 T IY0',
  sunnier: 'S AH1 N IY0 ER0', // Merriam-Webster, under sunny
  reuse: 'R IY0 Y UW1 Z', // Merriam-Webster, to do it. The noun ends in S
  sloth: 'S L AA1 TH', // Merriam-Webster gives the vowel of *cloth* first, and *both* last
  pretzel: 'P R EH1 T S AH0 L', // Merriam-Webster has only this one, and CMUdict only a z
  kangaroo: 'K AE2 NG G AH0 R UW1', // Merriam-Webster
  octopus: 'AA1 K T AH0 P AH0 S', // Merriam-Webster gives this one first
  wiggling: 'W IH1 G L IH0 NG', // Merriam-Webster has it with and without a soft vowel after the g
  "wasn't": 'W AH1 Z AH0 N T', // Merriam-Webster gives this one first
};
/** Said near the vowel of its word and not in it, because this voice then sounds right. Three listeners heard the first three as their words. */
const TUNED = new Set(['met', 'step', 'send', 'to']); // A quick *to* inside a line is *tuh*.

/** Merriam-Webster has these beside the first way: *owl* with a short uh before the l, and no other vowel there. The voice's first way is heard as *I'll*. */
const ALSO_SAID = { owl: 'AW AH L' };

const bare = (sounds) => sounds.replace(/\d/g, '').split(' ');
// Americans differ on the vowels of hot and dog, and many use one for both, so either counts.
const same = (a, b) => a === b || ('AA AO'.includes(a) && 'AA AO'.includes(b));
// A vowel with no stress goes soft, and dictionaries write it as uh or ih: the end of *basket*, the start of *behind*.
const SOFT = new Set(['AH', 'IH', 'EH', 'IY']);

function matches(ours, american) {
  const theirs = american.split(' ');
  if (ours.length !== theirs.length) return false;
  // The dictionary writes *year* with one vowel and *hear* with another. Before an r, Americans say them the same.
  const beforeR = (i) => theirs[i + 1] === 'R' && ours[i] === 'IH' && bare(theirs[i])[0] === 'IY';
  return theirs.every((sound, i) => beforeR(i) || same(ours[i], bare(sound)[0]) || (/^(AH|IH)0$/.test(sound) && SOFT.has(ours[i])));
}

// Parts added to a word the dictionary has: it lacks *rewrap* and *seedless*, and has *wrap* and *seed*.
const STARTS = { re: 'R IY0', un: 'AH0 N', pre: 'P R IY0', non: 'N AA0 N' };
const ENDS = { less: 'L AH0 S', ness: 'N AH0 S', ing: 'IH0 NG', able: 'AH0 B AH0 L' };
function known(word) {
  const found = LOOKED_UP[word] ?? dictionary[word];
  // The n of *isn't* has no vowel letter, so the lessons write none.
  if (found) return word.endsWith("n't") ? found.replace(/ AH0 N T$/, ' N T') : found;
  for (const [start, sounds] of Object.entries(STARTS)) {
    const rest = word.startsWith(start) && dictionary[word.slice(start.length)];
    if (rest) return `${sounds} ${rest}`;
  }
  for (const [end, sounds] of Object.entries(ENDS)) {
    const start = word.endsWith(end) && word.slice(0, -end.length);
    const rest = start && (dictionary[start] ?? dictionary[start.replace(/i$/, 'y')]);
    if (rest) return `${rest} ${sounds}`;
  }
  const one = word.endsWith('s') && dictionary[word.slice(0, -1)];
  if (one && !/(S|Z|SH|ZH|CH|JH)$/.test(one)) return `${one} ${/(P|T|K|F|TH)$/.test(one) ? 'S' : 'Z'}`;
}
const soundsOf = (parts) => parts.split(' ').filter((part) => part !== '/').flatMap((part) => {
  const [spelling, sound] = part.replace('+', '').split(':');
  return (ARPABET[sound ?? USUAL_SOUND[spelling]] ?? '?').split(' ');
});
// *rab bit* writes both b's, and the word is said with one.
const saidOnce = (parts, sounds) => (parts.includes('/') ? sounds.filter((sound, i) => sound !== sounds[i - 1]) : sounds);
const spell = (half) => {
  let quiet = '';
  return half.split(' ').filter((part) => part !== '/').map((part) => {
    const letters = part.split(':')[0].replace('+', '');
    const out = letters.includes('_') ? letters[0] : letters + quiet;
    quiet = letters.includes('_') ? letters.at(-1) : '';
    return out;
  }).join('');
};

/** What is not American in how a word is split into sounds. The two words in one that the dictionary lacks, such as *beanstalk*, are looked up apart. */
export function notAmerican(word, parts) {
  const halves = known(word.toLowerCase()) ? [parts.replace(' | ', ' ')] : parts.split(' | ');
  return halves.flatMap((half) => {
    const text = halves.length > 1 ? spell(half) : word.toLowerCase();
    const american = known(text);
    if (!american) return [`${text} is not in the American dictionary: look it up in Merriam-Webster, and add it to LOOKED_UP in american.mjs`];
    const ours = saidOnce(half, soundsOf(half));
    return matches(ours, american) ? [] : [`${word}: its parts say ${ours.join(' ')}, and American English says ${american}`];
  });
}

/** What is not American in a word's own entry in tools/voice/pronounce.json, such as "bˈʊz", which is *buzz* with the vowel of *book*. */
function saidWrong(word, phonemes) {
  const american = known(word);
  if (!american || TUNED.has(word)) return [];
  const sounds = [...phonemes.replace(/[ˈˌːʰ ]/g, '').replace('oʊ', 'O').replace('Oʊ', 'O').replace(/[ɜə]ɹ/g, 'R')]
    .map((one) => (one === 'R' ? 'ER' : (VOICE[one] ?? one.toUpperCase())));
  const ours = sounds.filter((sound, i) => sound !== sounds[i - 1]);
  return matches(ours, american) || ALSO_SAID[word] === ours.join(' ') ? [] : [`pronounce.json says ${word} as ${phonemes} (${ours.join(' ')}), and American English says ${american}`];
}

/** Beats of a long word that are spelled like a whole word: the end of *lion* is not *on*. Only this exact pair, said this way, is let through. */
const BEATS_LIKE_WORDS = ['[li](/lˈI/), [on](/ˈʌn/)', '[gi](/ʤˈI/), [ant](/ˈʌnt/)'];
const withoutBeats = (line) => BEATS_LIKE_WORDS.reduce((rest, pair) => rest.replaceAll(pair, ''), line);

/** Checks the voice's own entries: whole words, and words marked inside a line. `real` keeps out letters and lone sounds. */
export function voiceNotAmerican({ words, lines }, real) {
  const marked = Object.values(lines).flatMap((line) => [...withoutBeats(line).matchAll(/\[([a-z]{2,})\]\(\/([^)]*)\/\)/gi)].map(([, word, said]) => [word.toLowerCase(), said]));
  const wrong = [...Object.entries(words), ...marked].filter(([word]) => real(word)).flatMap(([word, said]) => saidWrong(word, said));
  return [...new Set(wrong)];
}
