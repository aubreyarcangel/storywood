/**
 * Every sound a spelling can make, in American English, with a word to hear it in. The names are for people writing
 * content. A child never sees them.
 */
export const SOUNDS = {
  a: 'cat',
  e: 'bed',
  i: 'pig',
  o: 'dog',
  u: 'sun',
  ay: 'cake',
  ee: 'see',
  igh: 'bike',
  oh: 'hope',
  you: 'cube',
  oo: 'moon',
  uu: 'book',
  ow: 'cloud',
  oy: 'coin',
  aw: 'saw',
  ar: 'car',
  or: 'corn',
  er: 'bird',
  air: 'chair',
  eer: 'deer',
  ul: 'little',
  b: 'bat',
  k: 'cat',
  d: 'dog',
  f: 'fan',
  g: 'goat',
  h: 'hat',
  j: 'jam',
  l: 'log',
  m: 'map',
  n: 'net',
  ng: 'ring',
  p: 'pig',
  r: 'red',
  s: 'sun',
  t: 'top',
  v: 'van',
  w: 'web',
  y: 'yes',
  z: 'zip',
  sh: 'ship',
  ch: 'chip',
  th: 'thin',
  dh: 'this',
  zh: 'treasure',
  ks: 'fox',
  kw: 'quick',
  uh: 'the',
  /** Two sounds for one letter: the o of *one*. */
  wu: 'one',
  /** Three sounds for one spelling, the end of *action*. */
  shun: 'action',
  cher: 'picture',
  zhun: 'vision',
  zher: 'treasure',
  /** Two sounds for one spelling, the end of *package*. */
  ij: 'package',
} as const

export type SoundId = keyof typeof SOUNDS

export const VOWEL_SOUNDS: ReadonlySet<SoundId> = new Set([
  'a', 'e', 'i', 'o', 'u', 'ay', 'ee', 'igh', 'oh', 'you', 'oo', 'uu', 'ow', 'oy', 'aw', 'ar', 'or', 'er', 'air', 'eer', 'ul', 'uh', 'wu', 'shun', 'cher', 'zhun', 'zher', 'ij',
])

/** The sound a spelling makes unless the word says otherwise. */
export const USUAL_SOUND: Readonly<Record<string, SoundId>> = {
  a: 'a', b: 'b', c: 'k', d: 'd', e: 'e', f: 'f', g: 'g', h: 'h', i: 'i', j: 'j', k: 'k', l: 'l', m: 'm', n: 'n',
  o: 'o', p: 'p', qu: 'kw', r: 'r', s: 's', t: 't', u: 'u', v: 'v', w: 'w', x: 'ks', y: 'y', z: 'z',
  ff: 'f', ll: 'l', ss: 's', zz: 'z', ck: 'k', sh: 'sh', ch: 'ch', th: 'th', wh: 'w', ng: 'ng',
  a_e: 'ay', e_e: 'ee', i_e: 'igh', o_e: 'oh', u_e: 'you',
  ai: 'ay', ay: 'ay', ee: 'ee', ea: 'ee', oa: 'oh', oe: 'oh', igh: 'igh', oi: 'oy', oy: 'oy', ou: 'ow', ow: 'ow',
  ar: 'ar', or: 'or', er: 'er', ir: 'er', ur: 'er', tion: 'shun', ssion: 'shun', ture: 'cher', sion: 'zhun', sure: 'zher', our: 'or', oor: 'or', age: 'ij',
}
