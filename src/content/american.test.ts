import { expect, it } from 'vitest'
import { notAmerican, voiceNotAmerican } from '../../content/american.mjs'

it('takes the American sounds of a word', () => {
  for (const [word, parts] of [
    ['been', 'b ee:i n'], ['tube', 't u_e:oo b'], ['bath', 'b a th'], ['dog', 'd o g'], ['ball', 'b a:aw ll'],
    ['basket', 'b a s / k e t'], ['rabbit', 'r a b / b i t'], ['beanstalk', 'b ea n | s t al:aw k'],
    ['year', 'y ear:eer'], ['hear', 'h ear:eer'], ['chair', 'ch air:air'], ['table', 't a:ay / b le:ul'],
    ['rewrap', 'r e:ee / wr:r a p'], ['fluffiness', 'f l u f / f i:ee / +n +e +ss'], ['sleighs', 's l eigh:ay +s:z'], ["isn't", "i s:z n 't:t"],
  ] as const) expect(notAmerican(word, parts), word).toEqual([])
})

it('stops British sounds, and words nobody has looked up', () => {
  for (const [word, parts] of [['been', 'b ee n'], ['tube', 't y:y u_e:oo b'], ['bath', 'b ar th'], ['shone', 'sh o n']] as const) {
    expect(notAmerican(word, parts), word).toHaveLength(1)
  }
  expect(notAmerican('sleighs', 's l eigh:ay +s')).toHaveLength(1)
  expect(notAmerican('zibble', 'z i b')[0]).toContain('look it up')
  expect(notAmerican('rezib', 'r e:ee / z i b')[0]).toContain('look it up')
})

it('stops a wrong sound the voice is told to say, in a word or marked in a line', () => {
  const real = () => true
  expect(voiceNotAmerican({ words: { buzz: 'bˈʊz' }, lines: {} }, real)).toHaveLength(1)
  expect(voiceNotAmerican({ words: {}, lines: { 'Spell buzz.': 'Spell [buzz](/bˈʊz/).' } }, real)).toHaveLength(1)
  expect(voiceNotAmerican({ words: { buzz: 'bˈʌz', seat: 'sˈiːt' }, lines: {} }, real)).toEqual([])
  // *Owl* may have a short uh before its l, but no other vowel.
  const owl = (said: string) => ({ words: {}, lines: { 'Why did Owl tug the string?': `Why did [Owl](/${said}/) tug the string?` } })
  expect(voiceNotAmerican(owl('ˈWəl'), real)).toEqual([])
  for (const wrong of ['ˈIəl', 'ˈWil', 'ˈWɪl']) expect(voiceNotAmerican(owl(wrong), real), wrong).toHaveLength(1)
  // The beats of *lion* are not the words *li* and *on*, but *on* by itself still has to be said as *on*.
  const line = (said: string) => ({ words: {}, lines: { 'It has two beats: li, on.': said } })
  expect(voiceNotAmerican(line('It has two beats: [li](/lˈI/), [on](/ˈʌn/).'), (word) => word === 'on')).toEqual([])
  expect(voiceNotAmerican(line('Tap [on](/ˈʌn/).'), (word) => word === 'on')).toHaveLength(1)
})
