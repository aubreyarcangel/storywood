import { letterCatalog, showsLetters } from '../content/letters'
import { areLettersOn, inLetterGarden, type Child } from '../record'

/** Whether a grown-up turned every grade off and left the letters on, so that the letter garden shows by itself and there is no wood to go to. */
export const seesOnlyLetters = ({ record, grades }: Pick<Child, 'record' | 'grades'>): boolean =>
  showsLetters && areLettersOn(record) && grades?.length === 0

/** Where a child begins and comes back to: the letter garden while they learn letters or see nothing else, and the wood for everyone else. */
export const homeOf = (child: Pick<Child, 'record' | 'grades'> | undefined): 'letter-garden' | 'wood' =>
  child && showsLetters && (seesOnlyLetters(child) || inLetterGarden(child.record, letterCatalog)) ? 'letter-garden' : 'wood'
