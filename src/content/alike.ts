import type { PatternId } from './types'

/**
 * Patterns that are easy to mix up: the same sound spelled two ways (*cake, rain*), or letters that look alike (*snow, cow*),
 * or the same step with another letter (*sh, ch*, or the short vowels).
 * A mix asks about them side by side. Add a new pattern here when it is like one that is already taught.
 */
export const LOOK_ALIKES: readonly (readonly PatternId[])[] = [
  ['short-a', 'short-i', 'short-o', 'short-u', 'short-e', 'short-vowels'],
  ['a_e', 'ai'],
  ['o_e', 'oa', 'ow'],
  ['ee', 'ea'],
  ['ou', 'ow'],
  ['ck', 'c_or_k'],
  ['sh', 'ch', 'th', 'wh'],
  ['ng', 'nk'],
  ['s_end', 'es_end'],
  ['a_e', 'o_e', 'i_e', 'u_e'],
]

/** Every pattern in a set with this one. */
export const alikeTo = (id: PatternId): PatternId[] => [
  ...new Set(LOOK_ALIKES.filter((set) => set.includes(id)).flatMap((set) => set.filter((other) => other !== id))),
]
