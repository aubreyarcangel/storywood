import { expect, it } from 'vitest'
import { spelled } from '../content/spellings'
import type { Word } from '../content/types'
import { sayWord, saySmooth, saySound } from '../voice/speech'
import { soundsOf } from './useSoundOut'

it('sounds a word out in one stretch', () => {
  const hope = spelled('hope')
  expect(soundsOf(hope)).toEqual([saySmooth(['h', 'oh', 'p']), sayWord(hope)])
})

it('says one sound at a time when the word has no stretch recorded', () => {
  const unrecorded: Word = { text: 'zz', parts: [{ sound: 'z', at: [0] }, { sound: 'z', at: [1] }] }
  expect(soundsOf(unrecorded)).toEqual([saySound('z'), saySound('z'), sayWord(unrecorded)])
})
