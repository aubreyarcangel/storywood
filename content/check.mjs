// Checks the words and sentences. Run: node content/check.mjs
import { readFileSync, readdirSync } from 'node:fs';

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const words = load('words.json');
const tricky = new Set(load('tricky-words.json').words.map((t) => t.word.toLowerCase()));
const patterns = readdirSync(new URL('patterns/', import.meta.url))
  .filter((name) => name.endsWith('.json'))
  .map((name) => load(`patterns/${name}`))
  .sort((a, b) => a.order - b.order);

const problems = [];
const expect = (ok, message) => ok || problems.push(message);
const letters = (part) => part.split(':')[0];
const tokens = (text) => text.toLowerCase().replace(/[.,!?]/g, '').split(/\s+/);

function spell(parts) {
  let end = '';
  let out = '';
  for (const part of parts.map(letters)) {
    if (part.endsWith('_e')) {
      out += part[0];
      end = 'e';
    } else out += part;
  }
  return out + end;
}

for (const [word, parts] of Object.entries(words)) {
  expect(spell(parts.split(' ')) === word, `${word}: its parts spell ${spell(parts.split(' '))}`);
}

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

const taught = new Set('b c d f g h j k l m n p r s t v w x y z ll'.split(' '));
for (const p of patterns) {
  p.graphemes.forEach((g) => taught.add(g));
  const known = (word) => words[word]?.split(' ').every((part) => part === 'e:-' || part === 's:z' || taught.has(part) ||
    (['ch', 'th'].includes(part) && p.words.includes(word)));

  expect(new Set(p.words).size === p.words.length, `${p.id}: a word is listed twice`);
  for (const word of p.words) {
    expect(known(word), `${p.id}: ${word} needs a spelling that is not taught yet`);
    expect(words[word]?.split(' ').some((part) => p.graphemes.includes(part)), `${p.id}: ${word} does not use the pattern`);
  }
  for (const chain of p.chains) {
    chain.forEach((word) => expect(words[word], `${p.id}: chain word ${word} has no parts`));
    for (let i = 1; i < chain.length; i++) {
      expect(changes(chain[i - 1], chain[i]) === 1 || p.id === 'sh', `${p.id}: ${chain[i - 1]} to ${chain[i]} is not one letter`);
    }
  }
  for (const pair of p.pairs) pair.forEach((word) => expect(words[word], `${p.id}: pair word ${word} has no parts`));

  for (const s of p.sentences) {
    const right = tokens(s.text);
    expect(s.wrong.length === 3 && new Set([s.text, ...s.wrong]).size === 4, `${s.id}: needs three different wrong sentences`);
    expect(right.some((word) => p.words.includes(word)), `${s.id}: does not use the pattern`);
    for (const wrong of s.wrong) {
      const other = tokens(wrong);
      expect(other.length === right.length && other.filter((word, i) => word !== right[i]).length === 1,
        `${s.id}: "${wrong}" is not one word different`);
    }
    for (const word of [s.text, ...s.wrong].flatMap(tokens)) {
      expect(tricky.has(word) || known(word), `${s.id}: "${word}" cannot be read yet`);
    }
  }
  console.log(`${p.id}: ${p.words.length} words, ${p.chains.length} chains, ${p.sentences.length} sentences (${p.status})`);
}

problems.forEach((problem) => console.error(problem));
process.exit(problems.length ? 1 : 0);
