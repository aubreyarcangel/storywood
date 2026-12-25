import { letterCatalog, showsLetters } from '../content/letters'
import { inLetterGarden, type Child } from '../record'

/** Where a child begins and comes back to: the letter garden while they learn letters, and the wood for everyone else. */
export const homeOf = (child: Pick<Child, 'record'> | undefined): 'letter-garden' | 'wood' =>
  child && showsLetters && inLetterGarden(child.record, letterCatalog) ? 'letter-garden' : 'wood'
