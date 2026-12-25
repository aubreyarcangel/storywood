import { showsGarden } from '../content/garden'
import { letterCatalog } from '../content/letters'
import { inLetterGarden, type Child } from '../record'

/** Where a child begins and comes back to: the letter garden while they learn letters, and the wood for everyone else. */
export const homeOf = (child: Pick<Child, 'record'> | undefined): 'letter-garden' | 'wood' =>
  child && showsGarden && inLetterGarden(child.record, letterCatalog) ? 'letter-garden' : 'wood'
